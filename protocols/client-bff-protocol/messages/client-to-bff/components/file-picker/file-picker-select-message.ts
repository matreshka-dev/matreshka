import type { z } from "zod";
import { pingable } from "../../../message";
import { ClientToBffType } from "../../client-to-bff-type";
import type {
  filePickerFilePayloadSchema,
  filePickerSelectMessageSchema,
} from "./file-picker-select-message.schema";

export type FilePickerFilePayload = z.infer<typeof filePickerFilePayloadSchema>;

export type FilePickerSelectMessage = z.infer<
  typeof filePickerSelectMessageSchema
>;
export type FilePickerSelectPayload = FilePickerSelectMessage["payload"];

export function createFilePickerSelectMessage(
  target: string,
  payload: FilePickerSelectPayload,
): FilePickerSelectMessage {
  return pingable<FilePickerSelectMessage>({
    type: ClientToBffType.FilePickerSelect,
    target,
    payload,
    handlers: [],
  });
}
