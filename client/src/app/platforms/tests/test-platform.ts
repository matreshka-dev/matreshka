import { PlatformId } from '@matreshka/client-bff-protocol/enums/platform-id';
import { Platform, type PlatformStorage } from '../base/platform';

class TestStorage implements PlatformStorage {
  private _values: Record<string, string> = {};

  boot(): Promise<void> {
    return Promise.resolve();
  }

  setItem(key: string, value: string | undefined): void {
    if (value === undefined) {
      delete this._values[key];
    } else {
      this._values[key] = value;
    }
  }

  values(): Readonly<Record<string, string>> {
    return this._values;
  }
}

export class TestPlatform extends Platform {
  storage = new TestStorage();

  id(): PlatformId {
    return PlatformId.TestPlatform;
  }

  override async boot(): Promise<this> {
    return this;
  }

  payload(): Record<string, unknown> {
    return {};
  }

  async language(): Promise<string> {
    return 'en';
  }

  storageValues(): Record<string, string> {
    return {};
  }

  openExternalLink(_url: string): void {
    // no-op в тестовой реализации
  }
}
