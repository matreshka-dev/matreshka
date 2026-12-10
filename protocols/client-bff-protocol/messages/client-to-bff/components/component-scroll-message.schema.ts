import { z } from "zod";
import {
  handlersShape,
  reliableShape,
  targetedShape,
} from "../../message.schema";
import { ClientToBffType } from "../client-to-bff-type";

/** Снимок главной оси `Stack`: смещение, размер видимой области и полный размер контента. */
export const componentScrollPayloadSchema = z.object({
  /** Текущее смещение по оси скролла. */
  offset: z.number(),
  /** Размер видимой области по этой оси. */
  viewportSize: z.number(),
  /** Полный размер контента по этой оси. */
  contentSize: z.number(),
});

export const componentScrollMessageSchema = z.object({
  type: z.literal(ClientToBffType.ComponentScroll),
  payload: componentScrollPayloadSchema,
  ...targetedShape,
  ...reliableShape,
  ...handlersShape,
});
