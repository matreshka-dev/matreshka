import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { ContextRef } from "../../../core";
import { InputComponent, StringInputContextRef } from "../input-component";
import type {
  DefaultInitConfigType,
  TextInputInitConfig,
  TextInputProperties,
} from "./text-input.types";

export function textInput<
  RefType extends StringInputContextRef = StringInputContextRef,
>(
  options: Omit<DefaultInitConfigType<RefType>, "ref">,
  ref: DefaultInitConfigType<RefType>["ref"],
): TextInput<RefType>;

export function textInput<
  RefType extends StringInputContextRef = StringInputContextRef,
>(ref: DefaultInitConfigType<RefType>["ref"]): TextInput<RefType>;

export function textInput<
  RefType extends StringInputContextRef = StringInputContextRef,
>(config: TextInputInitConfig<any, RefType>): TextInput<RefType>;

export function textInput<
  RefType extends StringInputContextRef = StringInputContextRef,
>(
  arg0:
    | DefaultInitConfigType<RefType>["ref"]
    | Omit<DefaultInitConfigType<RefType>, "ref">
    | TextInputInitConfig<any, RefType>,
  arg1?: DefaultInitConfigType<RefType>["ref"],
): TextInput<RefType> {
  if (arg1 !== undefined) {
    return new TextInput<RefType>({
      ...(arg0 as Omit<DefaultInitConfigType<RefType>, "ref">),
      ref: arg1,
    });
  }
  const single = arg0;
  if (single instanceof ContextRef) {
    return new TextInput<RefType>({
      ref: single as unknown as DefaultInitConfigType<RefType>["ref"],
    });
  }
  return new TextInput<RefType>(single as TextInputInitConfig<any, RefType>);
}

/**
 * Компонент ввода текста.
 */
export class TextInput<
  RefType extends StringInputContextRef = StringInputContextRef,
  InitConfigType extends TextInputInitConfig<
    any,
    RefType
  > = DefaultInitConfigType<RefType>,
  PropertiesType extends TextInputProperties = TextInputProperties,
> extends InputComponent<InitConfigType, PropertiesType> {
  constructor(config: TextInputInitConfig<any, RefType>);
  constructor(config: InitConfigType) {
    super(config);
  }

  protected class(): ServerComponentClass {
    return ServerComponentClass.TextInput;
  }

  protected initProperties(initValues: InitConfigType): PropertiesType {
    return {
      ...super.initProperties(initValues),
      placeholder: initValues.placeholder,
      mask: initValues.mask,
      kind: initValues.kind,
    };
  }
}

export type {
  InputMaskProperties,
  TextInputInitConfig,
  TextInputProperties,
} from "./text-input.types";
