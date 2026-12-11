import {
  type Message,
  type Reliable,
  type Targeted,
  pingable,
} from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";

export type MobileAddEventToCalendarMessage = Reliable<
  Targeted<
    Message<
      BffToClientType.MobileAddEventToCalendar,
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

export type MobileAddEventToCalendarPayload =
  MobileAddEventToCalendarMessage["payload"];

export function createMobileAddEventToCalendarMessage(
  target: string,
  payload: MobileAddEventToCalendarPayload,
): MobileAddEventToCalendarMessage {
  return pingable<MobileAddEventToCalendarMessage>({
    type: BffToClientType.MobileAddEventToCalendar,
    target,
    payload,
  });
}
