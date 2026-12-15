export interface UpdateToProtocolVersionOptions {
  protocolVersion: string;
}

export interface ClientUpdatePlugin {
  updateToProtocolVersion(
    options: UpdateToProtocolVersionOptions,
  ): Promise<void>;
}
