import { AnySchemaContextRef, ContextRef, JsonObject } from "../../../core";
import type {
  ForEachArrayValue,
  ForEachIndexContext,
  ForEachItemArray,
  ForEachItemData,
  ForEachItemLink,
} from "./for-each.types";

/** Возвращает массив элементов списка из ref; не-массив даёт пустой массив. */
export function getForEachValue<RefType extends AnySchemaContextRef>(
  ref: RefType,
): ForEachItemData<RefType>[] {
  const rawValue = ref.get() as ForEachItemArray<RefType> | undefined;
  return Array.isArray(rawValue)
    ? (rawValue as ForEachItemData<RefType>[])
    : [];
}

/**
 * Связывает ref элемента списка с ref индекса в {@link ForEachContext},
 * чтобы генератор мог читать `ref.get()` и вложенные поля элемента.
 */
export function createForEachItemLink<
  ContextType extends JsonObject,
  PathType extends string,
  RefType extends ContextRef<ContextType, PathType, any> & {
    get(): ForEachArrayValue | undefined;
  },
>(
  ref: RefType,
  indexRef: ContextRef<ForEachIndexContext, `${string}.index`, any>,
): ForEachItemLink<RefType> {
  return ref.strictRef(indexRef) as unknown as ForEachItemLink<RefType>;
}
