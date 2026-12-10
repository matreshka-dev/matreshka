import type { z } from "zod";
import { pingable } from "../../../message";
import { BffToClientType } from "../../bff-to-client-type";
import type { browserAddEventToCalendarMessageSchema } from "./browser-add-event-to-calendar-message.schema";

export type BrowserAddEventToCalendarMessage = z.infer<
  typeof browserAddEventToCalendarMessageSchema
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
