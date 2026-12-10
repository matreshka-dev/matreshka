/** Gateway → BFF. */
export enum GatewayToBffType {
  Connected = "connected",
  SessionOpen = "session-open",
  ClientMessage = "client-message",
  SessionClose = "session-close",
  Error = "error",
}

/** BFF → gateway. */
export enum BffToGatewayType {
  BffMessage = "bff-message",
}
