import type { PluginListenerHandle } from '@capacitor/core';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';
import {
  isTargeted,
  isType,
} from '@matreshka/client-bff-protocol/messages/message';
// Cap 9: @capacitor-community/file-opener без линейки 9.x → drop-in @capgo.
import { App, URLOpenListenerEvent } from '@capacitor/app';
import { Device } from '@capacitor/device';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Geolocation } from '@capacitor/geolocation';
import { Preferences } from '@capacitor/preferences';
import { PrivacyScreen } from '@capacitor/privacy-screen';
import {
  PushNotifications,
  RegistrationError,
  Token,
} from '@capacitor/push-notifications';
import { Share } from '@capacitor/share';
import { StatusBar, Style } from '@capacitor/status-bar';
// Cap 9 + SPM: community BLE 8.x без Cap 9 → Cap-go BLE (другой API, не drop-in).
import { BluetoothLowEnergy } from '@capgo/capacitor-bluetooth-low-energy';
import { FileOpener, FileOpenerOptions } from '@capgo/capacitor-file-opener';
import { type MobileConnectToBleDeviceMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-connect-to-ble-device-message';
import { type MobileDiscoverBleServicesMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-discover-ble-services-message';
import { type MobileGetBleServicesMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-get-ble-services-message';
import { type MobileReadBleCharacteristicMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-read-ble-characteristic-message';
import { type MobileRequestBleScanMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-request-ble-scan-message';
import { type MobileRequestPushNotificationsMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-request-push-notifications-message';
import { createErrorMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/error-message';
import { createMobileBleDisconnectMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-ble-disconnect-message';
import { createMobileBleReceiveMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-ble-receive-message';
import { createMobileBleServicesMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-ble-services-message';
import { createMobileBleValueMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-ble-value-message';
import { createMobileGetGeolocationSuccessMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-get-geolocation-success-message';
import { createMobileRequestPushNotificationsActionGrantedMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-request-push-notifications-action-granted-message';
import { setObjectProperty } from '@matreshka/shared/utils/set-object-property';
import { filter, Subject, take } from 'rxjs';
import { CalendarEventPayload } from '../../../types/calendar-event-payload';
import { convertToCsv } from '../../../utils/convert-to-csv';
import { generateCalendarEvent } from '../../../utils/generate-calendar-event';
import { getEffectiveColorScheme } from '../../../utils/get-effective-color-scheme';
import { Platform } from '../platform';

/** 16-bit BLE UUID → полный UUID (как numberToUUID в community plugin). */
function numberToUUID(value: number): string {
  const hex = (value & 0xffff).toString(16).padStart(4, '0');
  return `0000${hex}-0000-1000-8000-00805f9b34fb`;
}

function toBleUuid(id: string | number): string {
  return typeof id === 'number' ? numberToUUID(id) : id;
}

function bleErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

class MobileStorage {
  private _values: Record<string, string> = {};

  constructor() {}

  boot(): Promise<void> {
    return Preferences.get({
      key: 'storage',
    }).then((result) => {
      this._values = result.value
        ? (JSON.parse(result.value) as Record<string, string>)
        : {};
    });
  }

  private save() {
    void Preferences.set({
      key: 'storage',
      value: JSON.stringify(this._values),
    });
  }

  setItem(key: string, value: string | undefined) {
    setObjectProperty(this._values, key, value);
    this.save();
  }

  values(): Readonly<Record<string, string>> {
    return this._values;
  }
}

export abstract class MobilePlatform extends Platform {
  override async applicationId(): Promise<string> {
    const info = await App.getInfo();
    return info.id;
  }

  bleClientInitialed = false;
  private bleDisconnectNotifyTargets = new Map<string, string>();
  private bleDeviceDisconnectedListener: PluginListenerHandle | undefined;
  private bleScanListener: PluginListenerHandle | undefined;
  storage = new MobileStorage();
  pushToken = new Subject<Token>();
  pushError = new Subject<RegistrationError>();
  share(payload: { url?: string; title?: string; text?: string }) {
    return Share.share(payload).then(() => undefined);
  }

  async initBleClient() {
    if (!this.bleClientInitialed) {
      this.bleClientInitialed = true;
      await BluetoothLowEnergy.initialize({ mode: 'central' });
      // Cap-go: disconnect — event, не callback у connect().
      this.bleDeviceDisconnectedListener = await BluetoothLowEnergy.addListener(
        'deviceDisconnected',
        (event) => {
          const target = this.bleDisconnectNotifyTargets.get(event.deviceId);
          if (!target) {
            return;
          }
          this.bleDisconnectNotifyTargets.delete(event.deviceId);
          this.postman.outcomingMessage$.next(
            createMobileBleDisconnectMessage(target),
          );
        },
      );
    }
  }

  private async readBleCharacteristic(
    message: MobileReadBleCharacteristicMessage,
  ) {
    try {
      await this.initBleClient();
      const { value: bytes } = await BluetoothLowEnergy.readCharacteristic({
        deviceId: message.payload.deviceId,
        service: toBleUuid(message.payload.serviceId),
        characteristic: toBleUuid(message.payload.characteristicId),
      });
      if (!bytes || bytes.length < 1) {
        throw new Error(
          `BLE read returned empty value (serviceId=${message.payload.serviceId}, characteristicId=${message.payload.characteristicId})`,
        );
      }
      const value = bytes[0];
      this.postman.outcomingMessage$.next(
        createMobileBleValueMessage(message.target, { value }),
      );
    } catch (error: unknown) {
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: bleErrorMessage(error),
        }),
      );
    }
  }

  private async getBleServices(message: MobileGetBleServicesMessage) {
    try {
      await this.initBleClient();
      const { services } = await BluetoothLowEnergy.getServices({
        deviceId: message.payload.deviceId,
      });
      this.postman.outcomingMessage$.next(
        createMobileBleServicesMessage(message.target, { services }),
      );
    } catch (error: unknown) {
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: bleErrorMessage(error),
        }),
      );
    }
  }

  private async discoverBleServices(message: MobileDiscoverBleServicesMessage) {
    try {
      await this.initBleClient();
      await BluetoothLowEnergy.discoverServices({
        deviceId: message.payload.deviceId,
      });
      const { services } = await BluetoothLowEnergy.getServices({
        deviceId: message.payload.deviceId,
      });
      this.postman.outcomingMessage$.next(
        createMobileBleServicesMessage(message.target, { services }),
      );
    } catch (error: unknown) {
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: bleErrorMessage(error),
        }),
      );
    }
  }

  private connectToBleDevice(message: MobileConnectToBleDeviceMessage) {
    this.runPlatformAction(message.target, async () => {
      await this.initBleClient();
      this.bleDisconnectNotifyTargets.set(
        message.payload.deviceId,
        message.payload.disconnectNotifyTarget,
      );
      await BluetoothLowEnergy.connect({
        deviceId: message.payload.deviceId,
      });
    });
  }

  private async stopBleScan() {
    await this.bleScanListener?.remove();
    this.bleScanListener = undefined;
    await BluetoothLowEnergy.stopScan();
  }

  private async requestBleScan(message: MobileRequestBleScanMessage) {
    try {
      await this.initBleClient();
      await this.stopBleScan();
      this.postman.incomingMessage$
        .pipe(
          filter((m) => isTargeted(m) && m.target === message.target),
          take(1),
        )
        .subscribe((incoming) => {
          if (isType(BffToClientType.MobileStop)(incoming)) {
            void this.stopBleScan();
          }
        });
      const services = message.payload.services
        ? message.payload.services.map(toBleUuid)
        : undefined;
      this.bleScanListener = await BluetoothLowEnergy.addListener(
        'deviceScanned',
        (event) => {
          const deviceName = event.device.name ?? undefined;
          // Cap-go startScan не фильтрует по name/namePrefix — делаем на клиенте.
          if (message.payload.name && deviceName !== message.payload.name) {
            return;
          }
          if (
            message.payload.namePrefix &&
            !(deviceName ?? '').startsWith(message.payload.namePrefix)
          ) {
            return;
          }
          this.postman.outcomingMessage$.next(
            createMobileBleReceiveMessage(message.target, {
              device: {
                deviceId: event.device.deviceId,
                name: deviceName,
              },
              rssi: event.device.rssi,
              uuids: event.device.serviceUuids,
            }),
          );
        },
      );
      await BluetoothLowEnergy.startScan({
        services: services?.length ? services : undefined,
        allowDuplicates: true,
      });
    } catch (error: unknown) {
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: bleErrorMessage(error),
        }),
      );
    }
  }

  protected setStatusBarStyle() {
    const isDark = getEffectiveColorScheme(document) === 'dark';
    void StatusBar.setStyle({
      style: isDark ? Style.Dark : Style.Light,
    });
  }

  protected override onColorSchemePreferenceApplied(): void {
    this.setStatusBarStyle();
  }

  override async boot(): Promise<this> {
    await super.boot();
    this.postman.incomingMessage$.subscribe((message) => {
      if (isType(BffToClientType.MobileAddEventToCalendar)(message)) {
        this.runPlatformAction(message.target, () =>
          this.addEventToCalendar(message.payload),
        );
        return;
      }
      if (isType(BffToClientType.MobileDownloadCsvContent)(message)) {
        this.runPlatformAction(message.target, () =>
          this.saveCsvContent(message.payload),
        );
        return;
      }
      if (isType(BffToClientType.MobileDownloadFile)(message)) {
        this.runPlatformAction(message.target, () =>
          this.downloadFile(message.payload),
        );
        return;
      }
      if (isType(BffToClientType.MobileShare)(message)) {
        this.runPlatformAction(message.target, () =>
          this.share(message.payload),
        );
        return;
      }
      if (isType(BffToClientType.EnablePrivacyMode)(message)) {
        this.runPlatformAction(message.target, () => this.enablePrivacyMode());
        return;
      }
      if (isType(BffToClientType.DisablePrivacyMode)(message)) {
        this.runPlatformAction(message.target, () => this.disablePrivacyMode());
        return;
      }
      if (isType(BffToClientType.MobileGetGeolocation)(message)) {
        const sendGeolocation = () => {
          void Geolocation.checkPermissions().then((res) => {
            switch (res.location) {
              case 'denied':
                this.postman.outcomingMessage$.next(
                  createErrorMessage(message.target, {
                    message: 'User denied permissions!',
                  }),
                );
                break;
              case 'granted':
                Geolocation.getCurrentPosition()
                  .then((res) => {
                    this.postman.outcomingMessage$.next(
                      createMobileGetGeolocationSuccessMessage(message.target, {
                        latitude: res.coords.latitude,
                        longitude: res.coords.longitude,
                      }),
                    );
                  })
                  .catch((err: unknown) => {
                    this.postman.outcomingMessage$.next(
                      createErrorMessage(message.target, {
                        message:
                          err instanceof Error ? err.message : String(err),
                      }),
                    );
                  });
                break;
              case 'prompt':
              case 'prompt-with-rationale':
                Geolocation.requestPermissions()
                  .then(() => {
                    sendGeolocation();
                  })
                  .catch((err: unknown) => {
                    this.postman.outcomingMessage$.next(
                      createErrorMessage(message.target, {
                        message:
                          err instanceof Error ? err.message : String(err),
                      }),
                    );
                  });
                break;
            }
          });
        };
        sendGeolocation();
        return;
      }
      if (isType(BffToClientType.MobileRequestBleScan)(message)) {
        void this.requestBleScan(message);
        return;
      }
      if (isType(BffToClientType.MobileRequestPushNotifications)(message)) {
        void this.requestPushNotifications(message);
        return;
      }
      if (isType(BffToClientType.MobileConnectToBleDevice)(message)) {
        void this.connectToBleDevice(message);
        return;
      }
      if (isType(BffToClientType.MobileDisconnect)(message)) {
        this.runPlatformAction(message.target, async () => {
          await this.initBleClient();
          await BluetoothLowEnergy.disconnect({
            deviceId: message.payload.deviceId,
          });
        });
        return;
      }
      if (isType(BffToClientType.MobileReadBleCharacteristic)(message)) {
        void this.readBleCharacteristic(message);
        return;
      }
      if (isType(BffToClientType.MobileGetBleServices)(message)) {
        void this.getBleServices(message);
        return;
      }
      if (isType(BffToClientType.MobileDiscoverBleServices)(message)) {
        void this.discoverBleServices(message);
        return;
      }
    });
    await this.storage.boot();
    void App.addListener('appUrlOpen', (event: URLOpenListenerEvent) => {
      // TODO Тут был this.zone.run(() => ....), но я его удалил после обновления до Angular 20, нужно проверить работу дип линков
      const slug = new URL(event.url).pathname;
      if (slug) {
        void this.router.navigateByUrl(slug);
      }
    });
    this.setStatusBarStyle();
    this.window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', () => {
        this.setStatusBarStyle();
      });
    // Cap 9: capacitor-plugin-safe-area нет под Cap 9; insets — System Bars
    // (insetsHandling=native) + CSS env(safe-area-inset-*) в _safe-padding.scss.
    // Подписка на события push уведомлений
    await PushNotifications.addListener('registration', (token) => {
      this.pushToken.next(token);
    });

    await PushNotifications.addListener('registrationError', (err) => {
      this.pushError.next(err);
    });

    await PushNotifications.addListener(
      'pushNotificationReceived',
      (notification) => {
        console.log('Push notification received: ', notification);
      },
    );

    await PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (notification) => {
        console.log(
          'Push notification action performed',
          notification.actionId,
          notification.inputValue,
        );
      },
    );

    return this;
  }

  language() {
    return Device.getLanguageTag().then((res) => res.value);
  }

  payload() {
    return {};
  }

  addEventToCalendar(payload: CalendarEventPayload): Promise<void> {
    return Filesystem.writeFile({
      path: payload.summary + '.ics',
      data: generateCalendarEvent(payload),
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    }).then((res) => {
      const fileOpenerOptions: FileOpenerOptions = {
        filePath: res.uri,
        contentType: 'text/calendar',
        openWithDefault: true, // Тут true, потому что календарь есть всегда
      };
      return FileOpener.open(fileOpenerOptions).then(() => undefined);
    });
  }

  saveCsvContent(payload: {
    filename: string;
    content: string[][];
  }): Promise<void> {
    return Filesystem.writeFile({
      path: payload.filename,
      data: convertToCsv(payload.content),
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    }).then((res) => {
      const fileOpenerOptions: FileOpenerOptions = {
        filePath: res.uri,
        contentType: 'text/csv',
        openWithDefault: false, // Если оставить true, то на андроиде в случае отсутствия нужного приложения ничего не произойдет и пользователь не поймет в чем ошибка
      };
      return FileOpener.open(fileOpenerOptions).then(() => undefined);
    });
  }

  downloadFile(payload: { url: string; filename: string }): Promise<void> {
    return Filesystem.downloadFile({
      url: payload.url,
      path: payload.filename,
      directory: Directory.Cache, // Если не в кэш, то нужно придумывать логику сохранения, чтобы файлы с одинаковыми именами не затирали друг друга
    }).then((res) => {
      const fileOpenerOptions: FileOpenerOptions = {
        filePath: res.path!,
        openWithDefault: false, // Если оставить true, то на андроиде в случае отсутствия нужного приложения ничего не произойдет и пользователь не поймет в чем ошибка
      };
      return FileOpener.open(fileOpenerOptions).then(() => undefined);
    });
  }

  enablePrivacyMode() {
    void PrivacyScreen.enable({
      ios: {
        blurEffect: 'light',
      },
      android: {
        dimBackground: true,
      },
    });
  }

  disablePrivacyMode() {
    void PrivacyScreen.disable();
  }

  override storageValues(): Record<string, string> {
    return this.storage.values();
  }

  override openExternalLink(url: string) {
    // Думал, что потребуется использовать https://capacitorjs.com/docs/apis/inappbrowser, но работает и стандартный способ
    this.window.location.href = url;
  }

  async requestPushNotifications(
    message: MobileRequestPushNotificationsMessage,
  ) {
    let permStatus = await PushNotifications.checkPermissions();

    if (permStatus.receive === 'prompt') {
      permStatus = await PushNotifications.requestPermissions();
    }

    if (permStatus.receive !== 'granted') {
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: 'User denied permissions!',
        }),
      );
      throw new Error('User denied permissions!');
    }

    const tokenSubscription = this.pushToken.subscribe((token) => {
      tokenSubscription.unsubscribe();
      errorSubscription.unsubscribe();
      this.postman.outcomingMessage$.next(
        createMobileRequestPushNotificationsActionGrantedMessage(
          message.target,
          {
            token,
          },
        ),
      );
    });

    const errorSubscription = this.pushError.subscribe((err) => {
      tokenSubscription.unsubscribe();
      errorSubscription.unsubscribe();
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: err.error,
        }),
      );
    });
    await PushNotifications.register();
  }
}
