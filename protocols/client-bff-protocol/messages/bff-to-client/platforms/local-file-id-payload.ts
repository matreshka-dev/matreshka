import type { z } from "zod";
import type { localFileIdPayloadSchema } from "./local-file-id-payload.schema";

export type LocalFileIdPayload = z.infer<typeof localFileIdPayloadSchema>;
