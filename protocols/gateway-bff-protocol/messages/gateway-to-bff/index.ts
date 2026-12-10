import type { ClientMessage } from "./client-message";
import type { ConnectedMessage } from "./connected-message";
import type { ErrorMessage } from "./error-message";
import type { SessionCloseMessage } from "./session-close-message";
import type { SessionOpenMessage } from "./session-open-message";

export type { ClientMessage } from "./client-message";
export type { ConnectedMessage } from "./connected-message";
export type { ErrorMessage } from "./error-message";
export type { SessionCloseMessage } from "./session-close-message";
export type { SessionOpenMessage } from "./session-open-message";

/** Родитель всех сообщений gateway → BFF. */
export type GatewayToBffMessage =
  | ConnectedMessage
  | SessionOpenMessage
  | ClientMessage
  | SessionCloseMessage
  | ErrorMessage;
