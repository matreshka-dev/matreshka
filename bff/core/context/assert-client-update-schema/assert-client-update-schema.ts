import { z } from "zod";
import { assertClientUpdateFieldSupported } from "./assert-client-update-schema.helpers";

/**
 * Клиентские dotted-patch проходят {@link zodDeepPick} только до leaf-поля.
 * Object-level pipe (transform) и checks (refine) на вложенных объектах не поддерживаются.
 */
export function assertClientUpdateSchemaSupported(
  schema: z.ZodObject,
  path = "",
): void {
  for (const [key, fieldSchema] of Object.entries<z.ZodType>(schema.shape)) {
    const fieldPath = path ? `${path}.${key}` : key;
    assertClientUpdateFieldSupported(fieldSchema, fieldPath);
  }
}
