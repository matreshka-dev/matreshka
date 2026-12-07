import type { ComponentInstance } from "../../../core/types/component-instance";
import type { Componentable } from "../../../core/types/componentable";

/**
 * Свойства действия на сервере.
 * @template ComponentType Тип компонента, над которым совершается действие.
 * @template PayloadType Тип дополнительных данных действия (по умолчанию — undefined).
 * @property instance Инстанс компонента на клиенте, инициировавший взаимодействие.
 * @property payload Дополнительные данные, зависящие от конкретного действия.
 */
export type ServerActionProperties<
  ComponentType extends Componentable,
  PayloadType = undefined,
> = {
  instance: ComponentInstance<ComponentType>;
  payload: PayloadType;
};

/**
 * Обработчик действия клиента на сервере.
 * Используется для выполнения произвольного кода на сервере, например, при клике по кнопке.
 * @param properties Свойства действия.
 */
// Две отдельные сигнатуры нужны не только для типов: no-misused-promises
// распознаёт такой union как callback, которому разрешено возвращать Promise.
export type SyncServerActionHandler<
  ComponentType extends Componentable,
  PayloadType = undefined,
> = (properties: ServerActionProperties<ComponentType, PayloadType>) => void;

export type AsyncServerActionHandler<
  ComponentType extends Componentable,
  PayloadType = undefined,
> = (
  properties: ServerActionProperties<ComponentType, PayloadType>,
) => Promise<void>;

export type ServerActionHandler<
  ComponentType extends Componentable,
  PayloadType = undefined,
> =
  | SyncServerActionHandler<ComponentType, PayloadType>
  | AsyncServerActionHandler<ComponentType, PayloadType>;
