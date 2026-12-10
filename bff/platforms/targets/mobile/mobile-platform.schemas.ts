import type { MobileBleReceiveMessage } from "@matreshka/client-bff-protocol/messages/client-to-bff/platforms/mobile/mobile-ble-receive-message";

/** Найденное BLE-устройство. Форма проверяется схемой сообщения на входе BFF. */
export type BleScanResult = MobileBleReceiveMessage["payload"];
