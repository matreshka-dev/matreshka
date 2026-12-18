import { ConditionType } from "@matreshka/client-bff-protocol/enums/condition-type";
import { AnySchemaContextRef } from "../context/context-ref";
import { Condition } from "./condition";
import {
  ConditionOperand,
  toWireOperand,
  UntypedConditionOperand,
} from "./condition-operand";

/**
 * Условие: значение по `ref` не равно операнду
 * (литерал того же примитивного типа или значение по другой `ContextRef`).
 *
 * @internal Используйте {@link contextValueNotEqual} / {@link when.notEquals}.
 */
export class ContextValueNotEqual<
  R extends AnySchemaContextRef,
> extends Condition {
  constructor(ref: R, value: UntypedConditionOperand) {
    super(ConditionType.ContextValueNotEqual, {
      ref,
      value: toWireOperand(value),
    });
  }
}

/** Функциональная форма {@link ContextValueNotEqual}. */
export function contextValueNotEqual<R extends AnySchemaContextRef>(
  ref: R,
  value: ConditionOperand<R>,
): ContextValueNotEqual<R>;
export function contextValueNotEqual(
  ref: AnySchemaContextRef,
  value: UntypedConditionOperand,
): ContextValueNotEqual<AnySchemaContextRef> {
  return new ContextValueNotEqual(ref, value);
}
