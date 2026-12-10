import { createMobileAddEventToCalendarMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-add-event-to-calendar-message";
import { createMobileConnectToBleDeviceMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-connect-to-ble-device-message";
import { createMobileDisconnectMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-disconnect-message";
import { createMobileDiscoverBleServicesMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-discover-ble-services-message";
import { createMobileDownloadCsvContentMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-download-csv-content-message";
import { createMobileDownloadFileMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-download-file-message";
import { createMobileGetBleServicesMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-get-ble-services-message";
import { createMobileGetGeolocationMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-get-geolocation-message";
import { createMobileReadBleCharacteristicMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-read-ble-characteristic-message";
import { createMobileRequestBleScanMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-request-ble-scan-message";
import { createMobileRequestPushNotificationsMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-request-push-notifications-message";
import { createMobileShareMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-share-message";
import { createMobileStopMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-stop-message";
import { ClientToBffType } from "@matreshka/client-bff-protocol/messages/client-to-bff/client-to-bff-type";
import {
  isTargeted,
  isType,
} from "@matreshka/client-bff-protocol/messages/message";
import type { MobileBleService } from "@matreshka/client-bff-protocol/types/mobile-ble-services";
import {
  filter,
  map,
  Observable,
  Subject,
  Subscription,
  take,
  takeUntil,
  tap,
} from "rxjs";
import { z } from "zod";
import { Client } from "../../../core";
import { incomingMessageObserver } from "../../../core/utils/incoming-message-observer";
import { Platform } from "../../base/platform";
import { mobileBleServicesSchema } from "../../utils/mobile-ble-services";
import { targetedClientPlatformAction } from "../../utils/targeted-client-platform-action";
import { targetedClientPlatformStream } from "../../utils/targeted-client-platform-stream";
import {
  type BleScanResult,
  bleScanResultSchema,
  pushTokenGrantedMessageSchema,
} from "./mobile-platform.schemas";

/**
 * Абстрактная платформа, реализующая функции взаимодействия с нативной мобильной средой.
 */
export abstract class MobilePlatform extends Platform {
  /**
   * Добавляет событие в системный календарь устройства.
   */
  addEventToCalendar(data: {
    start: string | EpochTimeStamp;
    end?: string | EpochTimeStamp;
    summary: string;
    location?: string;
    description?: string;
  }): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createMobileAddEventToCalendarMessage(scope, data),
    });
  }

  /**
   * Инициирует загрузку CSV-файла с заданным именем и содержимым.
   */
  downloadCsvContent(filename: string, content: string[][]): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createMobileDownloadCsvContentMessage(scope, {
          filename: filename.endsWith(".csv") ? filename : filename + ".csv",
          content,
        }),
    });
  }

  /**
   * Инициирует загрузку файла по заданной ссылке.
   */
  downloadFile(url: string, filename: string): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createMobileDownloadFileMessage(scope, { url, filename }),
    });
  }

  /**
   * Делится содержимым через системное диалоговое окно обмена.
   */
  share(data: {
    url?: string;
    title?: string;
    text?: string;
  }): Observable<void> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) => createMobileShareMessage(scope, data),
    });
  }

  /** Запрашивает геолокацию пользователя. */
  getGeolocation(): Observable<{ latitude: number; longitude: number }> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) => createMobileGetGeolocationMessage(scope),
      parseSuccess: (unsafeMessage) => {
        if (
          isType(ClientToBffType.MobileGetGeolocationSuccess)(unsafeMessage)
        ) {
          return z
            .strictObject({
              latitude: z.number(),
              longitude: z.number(),
            })
            .parse(unsafeMessage.payload);
        }
      },
    });
  }

  /** Запрашивает разрешение на push-уведомления и возвращает токен. */
  registerPushNotifications(): Observable<{ value: string }> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createMobileRequestPushNotificationsMessage(scope),
      parseSuccess: (unsafeMessage) => {
        if (
          isType(ClientToBffType.MobileRequestPushNotificationsActionGranted)(
            unsafeMessage,
          )
        ) {
          const messagePayload = pushTokenGrantedMessageSchema.parse(
            unsafeMessage.payload,
          );
          return messagePayload.token;
        }
      },
    });
  }

  /**
   * Запрашивает сканирование BLE-устройств.
   *
   * Hot: скан стартует при вызове метода. Отписка всех observers отправляет stop на клиент.
   */
  requestBLEScan(config: {
    services?: (number | string)[];
    name?: string;
    namePrefix?: string;
  }): Observable<BleScanResult> {
    return targetedClientPlatformStream(this.client, {
      outgoingMessage: (scope) =>
        createMobileRequestBleScanMessage(scope, {
          services: config.services,
          name: config.name,
          namePrefix: config.namePrefix,
        }),
      parseItem: (unsafeMessage) => {
        if (isType(ClientToBffType.MobileBleReceive)(unsafeMessage)) {
          return bleScanResultSchema.parse(unsafeMessage.payload);
        }
      },
      onTeardown: (scope, client) => {
        client.outcomingMessage$.next(createMobileStopMessage(scope));
      },
    });
  }

  connectToBLEDevice(deviceId: string): Observable<BLEDevice> {
    const device = new BLEDevice(deviceId, this.client);
    return device.connect().pipe(map(() => device));
  }
}

class BLEDevice {
  private sessionScope = "ble-device-" + crypto.randomUUID();
  disconnect$ = new Subject<void>();
  private sessionEnded = false;
  private sessionDisconnectListenerStarted = false;
  private sessionIncomingSubscription?: Subscription;
  private clientDestroySubscription?: Subscription;

  constructor(
    private id: string,
    private client: Client,
  ) {}

  connect(): Observable<void> {
    return targetedClientPlatformAction<void>(this.client, {
      outgoingMessage: (scope) =>
        createMobileConnectToBleDeviceMessage(scope, {
          deviceId: this.id,
          disconnectNotifyTarget: this.sessionScope,
        }),
    }).pipe(tap(() => this.startSessionDisconnectListener()));
  }

  private startSessionDisconnectListener(): void {
    if (this.sessionDisconnectListenerStarted || this.sessionEnded) {
      return;
    }
    this.sessionDisconnectListenerStarted = true;
    this.sessionIncomingSubscription = this.client.incomingMessage$
      .pipe(
        filter(
          (unsafeMessage) =>
            isTargeted(unsafeMessage) &&
            unsafeMessage.target === this.sessionScope,
        ),
        takeUntil(this.disconnect$),
      )
      .subscribe(
        incomingMessageObserver(this.client, (unsafeMessage) => {
          if (isType(ClientToBffType.MobileBleDisconnect)(unsafeMessage)) {
            this.endSession();
          }
        }),
      );
    this.clientDestroySubscription = this.client.destroy$
      .pipe(take(1))
      .subscribe(() => this.endSession());
  }

  private endSession(): void {
    if (this.sessionEnded) {
      return;
    }
    this.sessionEnded = true;
    this.sessionIncomingSubscription?.unsubscribe();
    this.clientDestroySubscription?.unsubscribe();
    this.disconnect$.next();
    this.disconnect$.complete();
  }

  disconnect(): Observable<void> {
    return targetedClientPlatformAction<void>(this.client, {
      outgoingMessage: (scope) =>
        createMobileDisconnectMessage(scope, { deviceId: this.id }),
    }).pipe(tap(() => this.endSession()));
  }

  read(
    serviceId: number | string,
    characteristicId: number | string,
  ): Observable<number> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createMobileReadBleCharacteristicMessage(scope, {
          deviceId: this.id,
          serviceId,
          characteristicId,
        }),
      parseSuccess: (unsafeMessage) => {
        if (isType(ClientToBffType.MobileBleValue)(unsafeMessage)) {
          const payload = z
            .strictObject({
              value: z.number(),
            })
            .parse(unsafeMessage.payload);
          return payload.value;
        }
      },
    });
  }

  getServices(): Observable<MobileBleService[]> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createMobileGetBleServicesMessage(scope, { deviceId: this.id }),
      parseSuccess: (unsafeMessage) => {
        if (isType(ClientToBffType.MobileBleServices)(unsafeMessage)) {
          const payload = z
            .strictObject({ services: mobileBleServicesSchema })
            .parse(unsafeMessage.payload);
          return payload.services;
        }
      },
    });
  }

  discoverServices(): Observable<MobileBleService[]> {
    return targetedClientPlatformAction(this.client, {
      outgoingMessage: (scope) =>
        createMobileDiscoverBleServicesMessage(scope, { deviceId: this.id }),
      parseSuccess: (unsafeMessage) => {
        if (isType(ClientToBffType.MobileBleServices)(unsafeMessage)) {
          const payload = z
            .strictObject({ services: mobileBleServicesSchema })
            .parse(unsafeMessage.payload);
          return payload.services;
        }
      },
    });
  }
}

export * from "./mobile-platform.schemas";
