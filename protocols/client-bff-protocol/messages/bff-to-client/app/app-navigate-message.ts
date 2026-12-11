import { type Message, type Reliable, pingable } from "../../message";
import { BffToClientType } from "../bff-to-client-type";

export type AppNavigateMessage = Reliable<
  Message<
    BffToClientType.AppNavigate,
    {
      path: string;
    }
  >
>;

export type AppNavigatePayload = AppNavigateMessage["payload"];

export function createAppNavigateMessage(
  payload: AppNavigatePayload,
): AppNavigateMessage {
  return pingable<AppNavigateMessage>({
    type: BffToClientType.AppNavigate,
    payload,
  });
}
