import { z } from "zod";
import { assertClientUpdateSchemaSupported } from "./assert-client-update-schema";

export function unwrapOptionalNullable(schema: z.ZodType): z.ZodType {
  let current = schema;
  while (current instanceof z.ZodOptional || current instanceof z.ZodNullable) {
    current = current.unwrap() as z.ZodType;
  }
  return current;
}

export function formatPath(path: string): string {
  return path || "(root)";
}

export function assertClientUpdateFieldSupported(
  schema: z.ZodType,
  path: string,
): void {
  const unwrapped = unwrapOptionalNullable(schema);

  if (unwrapped instanceof z.ZodPipe) {
    const inner = unwrapped.in;
    if (inner instanceof z.ZodObject) {
      throw new Error(
        `Context validation schema: object-level transform at "${formatPath(path)}" is not supported for dotted-path client updates. Use leaf-level transforms only.`,
      );
    }
    return;
  }

  if (unwrapped instanceof z.ZodObject) {
    const checks = unwrapped.def.checks;
    if (checks && checks.length > 0) {
      throw new Error(
        `Context validation schema: object-level refine at "${formatPath(path)}" is not supported for dotted-path client updates. Use leaf-level refinements only.`,
      );
    }
    assertClientUpdateSchemaSupported(unwrapped, path);
    return;
  }

  if (unwrapped instanceof z.ZodArray) {
    assertClientUpdateFieldSupported(
      unwrapped.element as z.ZodType,
      `${path}[]`,
    );
  }
}
