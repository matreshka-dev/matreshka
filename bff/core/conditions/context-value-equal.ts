import { ConditionType } from "@matreshka/client-bff-protocol/enums/condition-type";
import { AnySchemaContextRef } from "../context/context-ref";
import { Condition } from "./condition";
import {
  ConditionOperand,
  toWireOperand,
  UntypedConditionOperand,
} from "./condition-operand";

/**
 * Условие: значение по `ref` строго равно операнду
 * (литерал того же примитивного типа или значение по другой `ContextRef`).
 *
 * @internal Используйте {@link contextValueEqual} / {@link when.equals}.
 */
export class ContextValueEqual<
  R extends AnySchemaContextRef,
> extends Condition {
  constructor(ref: R, value: UntypedConditionOperand) {
    super(ConditionType.ContextValueEqual, {
      ref,
      value: toWireOperand(value),
    });
  }
}

/** Функциональная форма {@link ContextValueEqual}. */
export function contextValueEqual<R extends AnySchemaContextRef>(
  ref: R,
  value: ConditionOperand<R>,
): ContextValueEqual<R>;
export function contextValueEqual(
  ref: AnySchemaContextRef,
  value: UntypedConditionOperand,
): ContextValueEqual<AnySchemaContextRef> {
  return new ContextValueEqual(ref, value);
}
