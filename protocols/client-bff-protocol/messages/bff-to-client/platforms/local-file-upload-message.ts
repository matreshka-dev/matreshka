import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type LocalFileUploadMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.LocalFileUpload,
      {
        fileId: string;
        url: string;
        fieldName?: string;
        headers?: Record<string, string>;
        fields?: Record<string, string>;
      }
    >
  >
>;

export type LocalFileUploadPayload = LocalFileUploadMessage["payload"];

export function createLocalFileUploadMessage(
  target: string,
  payload: LocalFileUploadPayload,
): LocalFileUploadMessage {
  return pingable<LocalFileUploadMessage>({
    type: BffToClientType.LocalFileUpload,
    target,
    payload,
  });
}
