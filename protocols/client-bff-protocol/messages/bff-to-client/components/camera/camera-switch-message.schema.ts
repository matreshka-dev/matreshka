import { z } from "zod";
import { reliableShape, targetedShape } from "../../../message.schema";
import { BffToClientType } from "../../bff-to-client-type";
import { componentCommandActionPayloadSchema } from "../../component-command-message.schema";

export const cameraSwitchMessageSchema = z.object({
  type: z.literal(BffToClientType.CameraSwitch),
  payload: componentCommandActionPayloadSchema.extend({ deviceId: z.string() }),
  ...targetedShape,
  ...reliableShape,
});
