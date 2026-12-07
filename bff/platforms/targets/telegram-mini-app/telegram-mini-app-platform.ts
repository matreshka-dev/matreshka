import { TelegramMiniAppDownloadFileMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/telegram-mini-app/telegram-mini-app-download-file-message";
import { TelegramMiniAppGetGeolocationMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/telegram-mini-app/telegram-mini-app-get-geolocation-message";
import { TelegramMiniAppRequestContactMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/telegram-mini-app/telegram-mini-app-request-contact-message";
import { TelegramMiniAppShareMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/telegram-mini-app/telegram-mini-app-share-message";
import { TelegramMiniAppGetGeolocationSuccessMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/telegram-mini-app/telegram-mini-app-get-geolocation-success-message";
import { TelegramMiniAppRequestContactActionCancelMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/telegram-mini-app/telegram-mini-app-request-contact-action-cancel-message";
import { TelegramMiniAppRequestContactActionSuccessMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/telegram-mini-app/telegram-mini-app-request-contact-action-success-message";
import crypto from "crypto";
import type { Observable } from "rxjs";
import { z } from "zod";
import { targetedClientPlatformAction } from "../../utils/targeted-client-platform-action";
import { WebPlatform } from "../web";
import {
  requestContactSuccessMessageSchema,
  telegramGeolocationSuccessSchema,
} from "./telegram-mini-app-platform.helpers";
import type { TelegramWebAppInitData } from "./telegram-mini-app-platform.types";

/**
 * Платформа для Telegram Mini App.
 */
export class TelegramMiniAppPlatform extends WebPlatform {
  downloadFile(url: string, filename: string): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        new TelegramMiniAppDownloadFileMessage(scope, { url, filename }),
    });
  }

  share(data: {
    url?: string;
    title?: string;
    text?: string;
  }): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) => new TelegramMiniAppShareMessage(scope, data),
    });
  }

  initData(botToken: string): TelegramWebAppInitData {
    const initDataString = this.client.state$.getValue().platform
      .payload as string;
    const verified = this.verifyTelegramWebAppData(initDataString, botToken);
    if (verified) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const res: Omit<TelegramWebAppInitData, "user" | "receiver" | "chat"> & {
        user?: string;
        receiver?: string;
        chat?: string;
      } = Object.fromEntries(new URLSearchParams(initDataString)) as any;

      return {
        ...res,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        user: res.user ? JSON.parse(res.user) : undefined,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        receiver: res.receiver ? JSON.parse(res.receiver) : undefined,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        chat: res.chat ? JSON.parse(res.chat) : undefined,
      };
    } else {
      throw new Error("Init data validation failed, check bot token");
    }
  }

  private verifyTelegramWebAppData(telegramInitData: string, botToken: string) {
    const encoded = decodeURIComponent(telegramInitData);

    const secret = crypto.createHmac("sha256", "WebAppData").update(botToken);

    const arr = encoded.split("&");
    const hashIndex = arr.findIndex((str) => str.startsWith("hash="));
    const hash = arr.splice(hashIndex, 1)[0].split("=")[1];
    arr.sort((a, b) => a.localeCompare(b));
    const dataCheckString = arr.join("\n");

    const secretHex = secret.digest("hex");
    const _hash = crypto
      .createHmac("sha256", secretHex)
      .update(dataCheckString)
      .digest("hex");

    return _hash === hash;
  }

  getGeolocation(): Observable<
    z.infer<typeof telegramGeolocationSuccessSchema>
  > {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        new TelegramMiniAppGetGeolocationMessage(scope),
      parseSuccess: (unsafeMessage) => {
        if (
          unsafeMessage instanceof TelegramMiniAppGetGeolocationSuccessMessage
        ) {
          return telegramGeolocationSuccessSchema.parse(unsafeMessage.payload);
        }
      },
    });
  }

  requestContact(): Observable<
    z.infer<typeof requestContactSuccessMessageSchema>
  > {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        new TelegramMiniAppRequestContactMessage(scope),
      parseSuccess: (unsafeMessage) => {
        if (
          unsafeMessage instanceof
          TelegramMiniAppRequestContactActionSuccessMessage
        ) {
          return requestContactSuccessMessageSchema.parse(
            unsafeMessage.payload,
          );
        }
      },
      parseFailure: (unsafeMessage) => {
        if (
          unsafeMessage instanceof
          TelegramMiniAppRequestContactActionCancelMessage
        ) {
          return new Error("User cancelled contact request");
        }
      },
    });
  }
}
