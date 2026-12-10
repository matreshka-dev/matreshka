import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

/** Метаданные выбранного файла на wire (как у File API; blob живёт на клиенте). */
export const filePickerFilePayloadSchema = z.object({
  id: z.string(),
  type: z.string(),
  size: z.number(),
  name: z.string(),
  lastModified: z.number(),
  url: z.string(),
});

export const filePickerSelectPayloadSchema = z.object({
  files: z.array(filePickerFilePayloadSchema),
});

export const filePickerSelectMessageSchema = z.object({
  type: z.literal(ClientToBffType.FilePickerSelect),
  payload: filePickerSelectPayloadSchema,
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
