import { RatioMode } from "@matreshka/client-bff-protocol/enums/ratio-mode";
import { type FlexItemSpec } from "@matreshka/client-bff-protocol/types/flex-item";
import type { RadiusPx } from "@matreshka/client-bff-protocol/types/radius-px";
import { Componentable } from "../../../core";
import { ServerComponentAction } from "../../base/component";
import {
  CompatibleOutputRef,
  OutputInitConfig,
  OutputProperties,
  StringOutputContextRef,
} from "../output-component";
import type { Image } from "./image";

/**
 * Свойства компонента вывода изображения.
 * @property ratio Соотношение сторон и режим вписывания (`object-fit` / аналог).
 */
export type ImageProperties = {
  ratio?: {
    value: number;
    mode: RatioMode;
  };
  /**
   * Скругление углов в логических пикселях; на клиенте — в rem.
   */
  radius?: RadiusPx;
  /**
   * Поведение flex-item внутри родительского stack: `{ grow }`, `{ basis }` или явные поля.
   */
  flexItem?: FlexItemSpec;
} & OutputProperties;

/**
 * Конфигурация инициализации компонента вывода изображения.
 * @property ratio Соотношение сторон и режим вписывания.
 * @property radius Скругление (логические px).
 * @property onClick Обработчики нажатия на изображение.
 */
export type ImageInitConfig<
  ComponentType extends Componentable = Image,
  RefType extends StringOutputContextRef = StringOutputContextRef,
  PropertiesType extends ImageProperties = ImageProperties,
> = {
  ratio?: {
    value: number;
    mode: RatioMode;
  };
  /**
   * Скругление углов в логических пикселях; на клиенте — в rem.
   */
  radius?: RadiusPx;
  /**
   * Поведение flex-item внутри родительского stack: `{ grow }`, `{ basis }` или явные поля.
   */
  flexItem?: FlexItemSpec;
  onClick?:
    | ServerComponentAction<ComponentType>
    | ServerComponentAction<ComponentType>[];
} & OutputInitConfig<string, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends StringOutputContextRef> =
  ImageInitConfig<any, RefType>;

export type ImageValueOrRef<RefType extends StringOutputContextRef> =
  | string
  | CompatibleOutputRef<string, RefType>;
