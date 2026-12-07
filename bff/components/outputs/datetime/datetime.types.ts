import { Componentable } from "../../../core";
import {
  CompatibleOutputRef,
  OutputInitConfig,
  OutputProperties,
  StringOutputContextRef,
} from "../output-component";
import type { Datetime } from "./datetime";

/**
 * Параметры форматирования даты и времени.
 *
 * Соответствуют параметрам {@link Intl.DateTimeFormatOptions}.
 */
export type DateTimeOptions = {
  timeZone?: string;
  weekday?: "long" | "short" | "narrow";
  era?: "long" | "short" | "narrow";
  year?: "numeric" | "2-digit";
  month?: "numeric" | "2-digit" | "long" | "short" | "narrow";
  day?: "numeric" | "2-digit";
  hour?: "numeric" | "2-digit";
  minute?: "numeric" | "2-digit";
  second?: "numeric" | "2-digit";
  timeZoneName?:
    | "long"
    | "short"
    | "shortOffset"
    | "longOffset"
    | "shortGeneric"
    | "longGeneric";
  dateStyle?: "full" | "long" | "medium" | "short";
  timeStyle?: "full" | "long" | "medium" | "short";
};

/**
 * Свойства компонента вывода даты и времени.
 *
 * @property locales Список локалей.
 * @property options Параметры форматирования даты и времени.
 */
export type DatetimeProperties = {
  locales?: string[];
  options?: DateTimeOptions;
} & OutputProperties;

/**
 * Конфигурация инициализации компонента вывода даты и времени.
 *
 * @property locales Список локалей для форматирования.
 * @property options Параметры форматирования даты и времени.
 */
export type DatetimeInitConfig<
  ComponentType extends Componentable = Datetime,
  RefType extends StringOutputContextRef = StringOutputContextRef,
  PropertiesType extends DatetimeProperties = DatetimeProperties,
> = {
  locales?: string[];
  options?: DateTimeOptions;
} & OutputInitConfig<string, ComponentType, RefType, PropertiesType>;

export type DefaultInitConfigType<RefType extends StringOutputContextRef> =
  DatetimeInitConfig<Datetime, RefType>;

export type DatetimeValueOrRef<RefType extends StringOutputContextRef> =
  | string
  | CompatibleOutputRef<string, RefType>;
