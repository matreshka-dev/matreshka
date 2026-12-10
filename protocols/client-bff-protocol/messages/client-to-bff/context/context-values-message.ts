import type { z } from "zod";
import { reliable } from "../../message";
import { ClientToBffType } from "../client-to-bff-type";
import type {
  clientContextValueRecordSchema,
  contextValuesMessageSchema,
} from "./context-values-message.schema";

export type ClientContextValueRecord = z.infer<
  typeof clientContextValueRecordSchema
>;

export type ContextValuesMessage = z.infer<typeof contextValuesMessageSchema>;

export function createContextValuesMessage(
  target: string,
  payload: ClientContextValueRecord[],
): ContextValuesMessage {
  return reliable<ContextValuesMessage>({
    type: ClientToBffType.ContextValues,
    target,
    payload,
  });
}
