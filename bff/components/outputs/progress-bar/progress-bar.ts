import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { ContextRef, StandaloneComponent } from "../../../core";
import {
  NumberOutputContextRef,
  OutputComponent,
  outputValueRefToConfig,
} from "../output-component";
import type {
  DefaultInitConfigType,
  ProgressBarInitConfig,
  ProgressBarProperties,
  ProgressBarValueOrRef,
} from "./progress-bar.types";

export function progressBar<
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
>(
  options: Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
  valueOrRef: ProgressBarValueOrRef<RefType>,
): ProgressBar<RefType>;

export function progressBar<
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
>(valueOrRef: ProgressBarValueOrRef<RefType>): ProgressBar<RefType>;

export function progressBar<
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
>(config: ProgressBarInitConfig<ProgressBar, RefType>): ProgressBar<RefType>;

export function progressBar<
  RefType extends NumberOutputContextRef = NumberOutputContextRef,
>(
  arg0:
    | ProgressBarValueOrRef<RefType>
    | Omit<DefaultInitConfigType<RefType>, "value" | "ref">
    | ProgressBarInitConfig<ProgressBar, RefType>,
  arg1?: ProgressBarValueOrRef<RefType>,
): ProgressBar<RefType> {
  if (arg1 !== undefined) {
    return new ProgressBar<RefType>(
      outputValueRefToConfig(
        arg1,
        arg0 as Omit<DefaultInitConfigType<RefType>, "value" | "ref">,
      ) as ProgressBarInitConfig<ProgressBar, RefType>,
    );
  }
  const single = arg0;
  if (typeof single === "number" || single instanceof ContextRef) {
    return new ProgressBar<RefType>(
      outputValueRefToConfig(single, {}) as ProgressBarInitConfig<
        ProgressBar,
        RefType
      >,
    );
  }
  return new ProgressBar<RefType>(
    single as ProgressBarInitConfig<ProgressBar, RefType>,
  );
}

/**
 * Компонент для вывода полоски прогресса.
 * @experimental TODO: Требуется доработка отображения в overlay.
 * Наследуется от {@link OutputComponent}.
 */
export class ProgressBar<
    RefType extends NumberOutputContextRef = NumberOutputContextRef,
    PropertiesType extends ProgressBarProperties = ProgressBarProperties,
  >
  extends OutputComponent<DefaultInitConfigType<RefType>, PropertiesType>
  implements StandaloneComponent
{
  constructor(config: DefaultInitConfigType<RefType>) {
    super(config);
  }

  protected class(): ServerComponentClass {
    return ServerComponentClass.ProgressBar;
  }

  /**
   * Инициализирует свойства компонента полоски прогресса.
   *
   * @param initValues Конфигурация инициализации.
   * @returns Объект свойств компонента.
   */
  protected initProperties(
    initValues: DefaultInitConfigType<RefType>,
  ): PropertiesType {
    return {
      ...super.initProperties(initValues),
    };
  }
}

export type {
  ProgressBarInitConfig,
  ProgressBarProperties,
} from "./progress-bar.types";
