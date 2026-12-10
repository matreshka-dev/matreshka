import { z } from "zod";
import type { PageConfig } from "../../../types/page-config";
import { reliableShape, typed } from "../../message.schema";
import { BffToClientType } from "../bff-to-client-type";

export const appPageMessageSchema = z.object({
  type: z.literal(BffToClientType.AppPage),
  payload: typed<PageConfig>(),
  ...reliableShape,
});
