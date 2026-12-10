import { BleClient, numberToUUID } from '@capacitor-community/bluetooth-le';
import {
  isTargeted,
  isType,
} from '@matreshka/client-bff-protocol/messages/message';
import { BffToClientType } from '@matreshka/client-bff-protocol/messages/bff-to-client/bff-to-client-type';
import {
  FileOpener,
  FileOpenerOptions,
} from '@capacitor-community/file-opener';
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
import { type DisablePrivacyModeMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/disable-privacy-mode-message';
import { type EnablePrivacyModeMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/enable-privacy-mode-message';
import { type MobileAddEventToCalendarMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-add-event-to-calendar-message';
import { type MobileConnectToBleDeviceMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-connect-to-ble-device-message';
import { type MobileDisconnectMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-disconnect-message';
import { type MobileDiscoverBleServicesMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-discover-ble-services-message';
import { type MobileDownloadCsvContentMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-download-csv-content-message';
import { type MobileDownloadFileMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-download-file-message';
import { type MobileGetBleServicesMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-get-ble-services-message';
import { type MobileGetGeolocationMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-get-geolocation-message';
import { type MobileReadBleCharacteristicMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-read-ble-characteristic-message';
import { type MobileRequestBleScanMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-request-ble-scan-message';
import { type MobileRequestPushNotificationsMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-request-push-notifications-message';
import { type MobileShareMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-share-message';
import { type MobileStopMessage } from '@matreshka/client-bff-protocol/messages/bff-to-client/platforms/mobile/mobile-stop-message';
import { type ErrorMessage, createErrorMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/error-message';
import { type MobileBleDisconnectMessage, createMobileBleDisconnectMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-ble-disconnect-message';
import { type MobileBleReceiveMessage, createMobileBleReceiveMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-ble-receive-message';
import { type MobileBleServicesMessage, createMobileBleServicesMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-ble-services-message';
import { type MobileBleValueMessage, createMobileBleValueMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-ble-value-message';
import { type MobileGetGeolocationSuccessMessage, createMobileGetGeolocationSuccessMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-get-geolocation-success-message';
import { type MobileRequestPushNotificationsActionGrantedMessage, createMobileRequestPushNotificationsActionGrantedMessage } from '@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-request-push-notifications-action-granted-message';
import { setObjectProperty } from '@matreshka/shared/utils/set-object-property';
import { SafeArea } from 'capacitor-plugin-safe-area';
import { filter, Subject, take } from 'rxjs';
import { CalendarEventPayload } from '../../../types/calendar-event-payload';
import { convertToCsv } from '../../../utils/convert-to-csv';
import { generateCalendarEvent } from '../../../utils/generate-calendar-event';
import { getEffectiveColorScheme } from '../../../utils/get-effective-color-scheme';
import { Platform } from '../platform';

class MobileStorage {
  private _values: Record<string, string> = {};

  constructor() {}

  boot(): Promise<void> {
    return new Promise((resolve) => {
      Preferences.get({
        key: 'storage',
      }).then((result) => {
        this._values = result.value ? JSON.parse(result.value) : {};
        resolve();
      });
    });
  }

  private save() {
    Preferences.set({
      key: 'storage',
      value: JSON.stringify(this._values),
    });
  }

  setItem(key: string, value: string) {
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
  storage = new MobileStorage();
  pushToken = new Subject<Token>();
  pushError = new Subject<RegistrationError>();
  share(payload: { url?: string; title?: string; text?: string }) {
    return Share.share(payload).then(() => undefined);
  }

  async initBleClient() {
    if (!this.bleClientInitialed) {
      this.bleClientInitialed = true;
      return BleClient.initialize();
    }
    return Promise.resolve();
  }

  private async readBleCharacteristic(
    message: MobileReadBleCharacteristicMessage,
  ) {
    try {
      await this.initBleClient();
      const dataView = await BleClient.read(
        message.payload.deviceId,
        typeof message.payload.serviceId === 'number'
          ? numberToUUID(message.payload.serviceId)
          : message.payload.serviceId,
        typeof message.payload.characteristicId === 'number'
          ? numberToUUID(message.payload.characteristicId)
          : message.payload.characteristicId,
      );
      if (!dataView || dataView.byteLength < 1) {
        throw new Error(
          `BLE read returned empty value (serviceId=${message.payload.serviceId}, characteristicId=${message.payload.characteristicId})`,
        );
      }
      const value = dataView.getUint8(0);
      this.postman.outcomingMessage$.next(
        createMobileBleValueMessage(message.target, { value }),
      );
    } catch (error: any) {
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: error.toString(),
        }),
      );
    }
  }

  private async getBleServices(message: MobileGetBleServicesMessage) {
    try {
      await this.initBleClient();
      const services = await BleClient.getServices(message.payload.deviceId);
      this.postman.outcomingMessage$.next(
        createMobileBleServicesMessage(message.target, { services }),
      );
    } catch (error: any) {
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: error.toString(),
        }),
      );
    }
  }

  private async discoverBleServices(message: MobileDiscoverBleServicesMessage) {
    try {
      await this.initBleClient();
      await BleClient.discoverServices(message.payload.deviceId);
      const services = await BleClient.getServices(message.payload.deviceId);
      this.postman.outcomingMessage$.next(
        createMobileBleServicesMessage(message.target, { services }),
      );
    } catch (error: any) {
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: error.toString(),
        }),
      );
    }
  }

  private connectToBleDevice(message: MobileConnectToBleDeviceMessage) {
    this.runPlatformAction(message.target, async () => {
      await this.initBleClient();
      await BleClient.connect(message.payload.deviceId, () => {
        this.postman.outcomingMessage$.next(
          createMobileBleDisconnectMessage(
            message.payload.disconnectNotifyTarget,
          ),
        );
      });
    });
  }

  private async requestBleScan(message: MobileRequestBleScanMessage) {
    try {
      await this.initBleClient();
      this.postman.incomingMessage$
        .pipe(
          filter(
            (m) => isTargeted(m) && m.target === message.target,
          ),
          take(1),
        )
        .subscribe((incoming) => {
          if (isType(BffToClientType.MobileStop)(incoming)) {
            BleClient.stopLEScan();
          }
        });
      await BleClient.requestLEScan(
        {
          services: message.payload.services
            ? message.payload.services.map((serviceId) =>
                typeof serviceId === 'number'
                  ? numberToUUID(serviceId)
                  : serviceId,
              )
            : [],
          optionalServices: [numberToUUID(0x180f)],
          name: message.payload.name,
          namePrefix: message.payload.namePrefix,
        },
        (result) => {
          this.postman.outcomingMessage$.next(
            createMobileBleReceiveMessage(message.target, {
              device: {
                deviceId: result.device.deviceId,
                name: result.device.name,
              },
              localName: result.localName,
              rssi: result.rssi,
              txPower: result.txPower,
              uuids: result.uuids,
            }),
          );
        },
      );
    } catch (error: any) {
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: error.message,
        }),
      );
    }
  }

  protected setStatusBarStyle() {
    const isDark = getEffectiveColorScheme(document) === 'dark';
    StatusBar.setStyle({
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
          Geolocation.checkPermissions().then((res) => {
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
                  .catch((err) => {
                    this.postman.outcomingMessage$.next(
                      createErrorMessage(message.target, {
                        message: err.message,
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
                  .catch((err) => {
                    this.postman.outcomingMessage$.next(
                      createErrorMessage(message.target, {
                        message: err.message,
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
        this.requestBleScan(message);
        return;
      }
      if (isType(BffToClientType.MobileRequestPushNotifications)(message)) {
        this.requestPushNotifications(message);
        return;
      }
      if (isType(BffToClientType.MobileConnectToBleDevice)(message)) {
        this.connectToBleDevice(message);
        return;
      }
      if (isType(BffToClientType.MobileDisconnect)(message)) {
        this.runPlatformAction(message.target, async () => {
          await this.initBleClient();
          await BleClient.disconnect(message.payload.deviceId);
        });
        return;
      }
      if (isType(BffToClientType.MobileReadBleCharacteristic)(message)) {
        this.readBleCharacteristic(message);
        return;
      }
      if (isType(BffToClientType.MobileGetBleServices)(message)) {
        this.getBleServices(message);
        return;
      }
      if (isType(BffToClientType.MobileDiscoverBleServices)(message)) {
        this.discoverBleServices(message);
        return;
      }
    });
    await this.storage.boot();
    App.addListener('appUrlOpen', (event: URLOpenListenerEvent) => {
      // TODO Тут был this.zone.run(() => ....), но я его удалил после обновления до Angular 20, нужно проверить работу дип линков
      const slug = new URL(event.url).pathname;
      if (slug) {
        this.router.navigateByUrl(slug);
      }
    });
    const setInsets = (insets: {
      top: number;
      bottom: number;
      left: number;
      right: number;
    }) => {
      for (const [key, value] of Object.entries(insets)) {
        this.document.documentElement.style.setProperty(
          `--safe-area-inset-${key}`,
          `${value}px`,
        );
      }
    };
    this.setStatusBarStyle();
    this.window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', () => {
        this.setStatusBarStyle();
      });
    // Отслеживание SafeArea
    const data = await SafeArea.getSafeAreaInsets();
    setInsets(data.insets);
    await SafeArea.addListener('safeAreaChanged', (data) => {
      setInsets(data.insets);
    });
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
    PrivacyScreen.enable({
      ios: {
        blurEffect: 'light',
      },
      android: {
        dimBackground: true,
      },
    });
  }

  disablePrivacyMode() {
    PrivacyScreen.disable();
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
        createMobileRequestPushNotificationsActionGrantedMessage(message.target, {
          token,
        }),
      );
    });

    const errorSubscription = this.pushError.subscribe((err) => {
      tokenSubscription.unsubscribe();
      errorSubscription.unsubscribe();
      this.postman.outcomingMessage$.next(
        createErrorMessage(message.target, {
          message: err.toString(),
        }),
      );
    });
    PushNotifications.register();
  }
}
