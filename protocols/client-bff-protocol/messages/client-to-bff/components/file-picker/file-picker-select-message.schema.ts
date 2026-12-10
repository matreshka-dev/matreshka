import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../../message.schema";
import { ClientToBffType } from "../../client-to-bff-type";

/** Метаданные выбранного файла на wire (как у File API; blob живёт на клиенте). */
export const filePickerFilePayloadSchema = z.strictObject({
  id: z.string(),
  type: z.string(),
  size: z.number(),
  name: z.string(),
  lastModified: z.number(),
  url: z.string().refine((value) => value.startsWith("blob:"), {
    message: "url must be a blob",
  }),
});

export const filePickerSelectPayloadSchema = z.strictObject({
  files: z.array(filePickerFilePayloadSchema).min(1),
});

export const filePickerSelectMessageSchema = z.object({
  type: z.literal(ClientToBffType.FilePickerSelect),
  payload: filePickerSelectPayloadSchema,
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
