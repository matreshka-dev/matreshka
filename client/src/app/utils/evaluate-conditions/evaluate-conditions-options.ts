import { DeviceType } from '@matreshka/client-bff-protocol/enums/device-type';
import type { EffectiveColorScheme } from '../get-effective-color-scheme';

export type EvaluateConditionsOptions = {
  getContextValue: (ref: string) => unknown;
  getDeviceType?: () => DeviceType;
  /** Транспорт к BFF открыт; без геттера — false. */
  getServerConnected?: () => boolean;
  /** Navigator.onLine; без геттера — true. */
  getNetworkOnline?: () => boolean;
  /** Эффективная схема; без геттера — light. */
  getColorScheme?: () => EffectiveColorScheme;
  unloadedValue?: unknown;
};
