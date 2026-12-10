import type { z } from "zod";
import type { mediaIdPayloadSchema } from "./media-id-payload.schema";

export type MediaIdPayload = z.infer<typeof mediaIdPayloadSchema>;
