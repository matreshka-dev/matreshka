import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { ContextRef } from "../../../core";
import { InputComponent } from "../input-component";
import type {
  DefaultInitConfigType,
  NumberInputContextRef,
  NumberInputInitConfig,
  NumberInputProperties,
} from "./number-input.types";

export function numberInput<RefType extends NumberInputContextRef>(
  options: Omit<DefaultInitConfigType<RefType>, "ref">,
  ref: DefaultInitConfigType<RefType>["ref"],
): NumberInput<RefType>;

export function numberInput<RefType extends NumberInputContextRef>(
  ref: DefaultInitConfigType<RefType>["ref"],
): NumberInput<RefType>;

export function numberInput<RefType extends NumberInputContextRef>(
  config: NumberInputInitConfig<any, RefType>,
): NumberInput<RefType>;

export function numberInput<RefType extends NumberInputContextRef>(
  arg0:
    | DefaultInitConfigType<RefType>["ref"]
    | Omit<DefaultInitConfigType<RefType>, "ref">
    | NumberInputInitConfig<any, RefType>,
  arg1?: DefaultInitConfigType<RefType>["ref"],
): NumberInput<RefType> {
  if (arg1 !== undefined) {
    return new NumberInput<RefType>({
      ...(arg0 as Omit<DefaultInitConfigType<RefType>, "ref">),
      ref: arg1,
    });
  }
  const single = arg0;
  if (single instanceof ContextRef) {
    return new NumberInput<RefType>({
      ref: single as unknown as DefaultInitConfigType<RefType>["ref"],
    });
  }
  return new NumberInput<RefType>(
    single as NumberInputInitConfig<any, RefType>,
  );
}

/**
 * Компонент ввода числовых значений.
 *
 * Наследует функциональность от {@link InputComponent}.
 */
export class NumberInput<
  RefType extends NumberInputContextRef = NumberInputContextRef,
  PropertiesType extends NumberInputProperties = NumberInputProperties,
> extends InputComponent<DefaultInitConfigType<RefType>, PropertiesType> {
  constructor(config: DefaultInitConfigType<RefType>) {
    super(config);
  }

  protected class(): ServerComponentClass {
    return ServerComponentClass.NumberInput;
  }

  protected initProperties(
    initValues: DefaultInitConfigType<RefType>,
  ): PropertiesType {
    return {
      ...super.initProperties(initValues),
      placeholder: initValues.placeholder,
      min: initValues.min,
      max: initValues.max,
      step: initValues.step,
    };
  }
}

export type {
  NumberInputContextRef,
  NumberInputInitConfig,
  NumberInputProperties,
} from "./number-input.types";
