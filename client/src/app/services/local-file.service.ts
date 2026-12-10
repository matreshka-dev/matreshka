import { isType } from '@matreshka/client-bff-protocol/messages/message';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';
import {
  HttpClient,
  HttpErrorResponse,
  HttpEventType,
} from '@angular/common/http';
import { type AnyBffToClientMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-message';
import { type LocalFileDestroyMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/local-file-destroy-message';
import { type LocalFileUploadAbortMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/local-file-upload-abort-message';
import { type LocalFileUploadMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/local-file-upload-message';
import { type LocalFileUploadProgressMessage, createLocalFileUploadProgressMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/local-file-upload-progress-message';
import { type LocalFileUploadSuccessMessage, createLocalFileUploadSuccessMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/local-file-upload-success-message';
import { Subscription } from 'rxjs';
import {
  completeTargetedAction,
  failTargetedAction,
} from '../utils/targeted-action';
import { PostmanService } from './postman.service';

type LocalFileEntry = {
  data: Blob;
  objectUrl: string;
  name: string;
};

/**
 * Реестр клиентских blob/File и загрузки по команде BFF.
 */
export class LocalFileService {
  private readonly files = new Map<string, LocalFileEntry>();
  private readonly uploads = new Map<string, Subscription>();

  constructor(
    private readonly postman: PostmanService,
    private readonly http: HttpClient,
  ) {}

  handle(message: AnyBffToClientMessage): boolean {
    if (isType(BffToClientType.LocalFileUpload)(message)) {
      this.upload(message);
      return true;
    }
    if (isType(BffToClientType.LocalFileUploadAbort)(message)) {
      this.abortUpload(message.target);
      return true;
    }
    if (isType(BffToClientType.LocalFileDestroy)(message)) {
      void this.destroy(message);
      return true;
    }
    return false;
  }

  /** Регистрирует файл (picker или recording.stop). */
  register(fileId: string, data: Blob, objectUrl: string, name: string): void {
    if (this.files.has(fileId)) {
      throw new Error(`LocalFile ${fileId} already exists`);
    }
    this.files.set(fileId, { data, objectUrl, name });
  }

  get(fileId: string): LocalFileEntry | undefined {
    return this.files.get(fileId);
  }

  private upload(message: LocalFileUploadMessage): void {
    const { fileId, url, fieldName, headers, fields } = message.payload;
    const entry = this.files.get(fileId);
    if (!entry) {
      failTargetedAction(
        this.postman,
        message.target,
        new Error(`LocalFile ${fileId} not found`),
      );
      return;
    }

    const data = new FormData();
    if (fields) {
      for (const [key, value] of Object.entries(fields)) {
        data.append(key, value);
      }
    }
    data.append(fieldName ?? 'file', entry.data, entry.name);

    let progress = 0;
    const subscription = this.http
      .post(url, data, {
        headers,
        observe: 'events',
        reportUploadProgress: true,
        responseType: 'text',
      })
      .subscribe({
        next: (event) => {
          if (event.type === HttpEventType.UploadProgress) {
            if (event.total == null || event.total === 0) {
              return;
            }
            const nextProgress = Math.floor((event.loaded / event.total) * 100);
            if (nextProgress > progress) {
              progress = nextProgress;
              this.postman.outcomingMessage$.next(
                createLocalFileUploadProgressMessage(message.target, {
                  progress,
                }),
              );
            }
            return;
          }
          if (event.type !== HttpEventType.Response) {
            return;
          }
          this.uploads.delete(message.target);
          let response: unknown = event.body;
          try {
            response = event.body ? JSON.parse(event.body) : null;
          } catch {
            // оставляем текст ответа
          }
          this.postman.outcomingMessage$.next(
            createLocalFileUploadSuccessMessage(message.target, { response }),
          );
          completeTargetedAction(this.postman, message.target);
        },
        error: (error: unknown) => {
          this.uploads.delete(message.target);
          const status = error instanceof HttpErrorResponse ? error.status : 0;
          failTargetedAction(
            this.postman,
            message.target,
            new Error(
              status
                ? `Upload failed (${status})`
                : 'Upload failed (network error)',
            ),
          );
        },
      });

    this.uploads.set(message.target, subscription);
  }

  private abortUpload(target: string): void {
    const subscription = this.uploads.get(target);
    if (subscription) {
      subscription.unsubscribe();
      this.uploads.delete(target);
    }
  }

  private async destroy(message: LocalFileDestroyMessage): Promise<void> {
    try {
      const entry = this.files.get(message.payload.fileId);
      if (entry) {
        URL.revokeObjectURL(entry.objectUrl);
        this.files.delete(message.payload.fileId);
      }
      completeTargetedAction(this.postman, message.target);
    } catch (error) {
      failTargetedAction(this.postman, message.target, error);
    }
  }
}
