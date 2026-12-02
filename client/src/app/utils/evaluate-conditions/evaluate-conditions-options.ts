import { DeviceType } from '@matreshka/client-bff-protocol/enums/device-type';

export type EvaluateConditionsOptions = {
  getContextValue: (ref: string) => unknown;
  getDeviceType?: () => DeviceType;
  /** Транспорт к BFF открыт; без геттера — false. */
  getServerConnected?: () => boolean;
  /** Navigator.onLine; без геттера — true. */
  getNetworkOnline?: () => boolean;
  unloadedValue?: unknown;
};
