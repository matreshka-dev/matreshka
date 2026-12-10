import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { mobileAddEventToCalendarMessageSchema } from "./mobile-add-event-to-calendar-message.schema";

export type MobileAddEventToCalendarMessage = z.infer<
  typeof mobileAddEventToCalendarMessageSchema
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
