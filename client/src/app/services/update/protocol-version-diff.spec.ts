import { describe, expect, it } from 'vitest';
import {
  compareProtocolVersions,
  ProtocolVersionDiff,
} from './protocol-version-diff';

describe('compareProtocolVersions', () => {
  it('одинаковые версии', () => {
    expect(compareProtocolVersions('0.14.2', '0.14.2')).toBe(
      ProtocolVersionDiff.Equal,
    );
  });

  it('patch при major = 0 — совместимо', () => {
    expect(compareProtocolVersions('0.14.1', '0.14.3')).toBe(
      ProtocolVersionDiff.Compatible,
    );
    expect(compareProtocolVersions('0.14.3', '0.14.1')).toBe(
      ProtocolVersionDiff.Compatible,
    );
  });

  it('minor при major = 0 — ломающее', () => {
    expect(compareProtocolVersions('0.14.0', '0.15.0')).toBe(
      ProtocolVersionDiff.Breaking,
    );
    expect(compareProtocolVersions('0.15.0', '0.14.9')).toBe(
      ProtocolVersionDiff.Breaking,
    );
  });

  it('minor и patch при major > 0 — совместимо', () => {
    expect(compareProtocolVersions('1.2.0', '1.3.4')).toBe(
      ProtocolVersionDiff.Compatible,
    );
  });

  it('major — ломающее', () => {
    expect(compareProtocolVersions('1.2.0', '2.0.0')).toBe(
      ProtocolVersionDiff.Breaking,
    );
  });

  it('prerelease с тем же ядром — совместимо', () => {
    expect(compareProtocolVersions('1.2.0-beta.1', '1.2.0')).toBe(
      ProtocolVersionDiff.Compatible,
    );
  });

  it('нераспознанная версия — ломающее', () => {
    expect(compareProtocolVersions('0.14.0', 'garbage')).toBe(
      ProtocolVersionDiff.Breaking,
    );
  });
});
