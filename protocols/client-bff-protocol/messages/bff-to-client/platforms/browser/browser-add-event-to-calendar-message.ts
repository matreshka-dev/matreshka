import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type BrowserAddEventToCalendarMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.BrowserAddEventToCalendar,
      {
        start: string | number;
        end?: string | number;
        summary: string;
        location?: string;
        description?: string;
      }
    >
  >
>;

export type BrowserAddEventToCalendarPayload =
  BrowserAddEventToCalendarMessage["payload"];

export function createBrowserAddEventToCalendarMessage(
  target: string,
  payload: BrowserAddEventToCalendarPayload,
): BrowserAddEventToCalendarMessage {
  return pingable<BrowserAddEventToCalendarMessage>({
    type: BffToClientType.BrowserAddEventToCalendar,
    target,
    payload,
  });
}
