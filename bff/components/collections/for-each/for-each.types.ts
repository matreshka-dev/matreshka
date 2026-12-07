import type { ForEachSyncComponentsPayload } from "@matreshka/client-bff-protocol/types/for-each-config";
import { Paths, PathValue } from "ts-essentials";
import type { z } from "zod";
import {
  AnySchemaContextRef,
  ComponentInstance,
  ComponentTreeNode,
  Context,
  ContextRef,
  ContextRefLocalActions,
  ContextRefValueType,
  JsonObject,
  WritableContextRefOfValue,
} from "../../../core";
import { ComponentInitConfig, ComponentProperties } from "../../base/component";
import type { ForEach } from "./for-each";

export type ForEachArrayValue = readonly unknown[] | unknown[];
export type ForEachIndexContext = Record<string, { index: `${number}` }>;
export type ForEachItemArray<RefType extends AnySchemaContextRef> = Extract<
  ContextRefValueType<RefType>,
  ForEachArrayValue
>;

export type CompatibleForEachRef<RefType extends AnySchemaContextRef> = [
  ForEachItemArray<RefType>,
] extends [never]
  ? never
  : RefType;

export type ForEachItemData<RefType extends AnySchemaContextRef> =
  ForEachItemArray<RefType>[number];

export type ForEachIsAny<T> = 0 extends 1 & T ? true : false;

/**
 * `local` item-ref: при известной schema — по ней (writable-пути), при `any`
 * (ref без привязки к schema) — по типу значения.
 */
export type ForEachItemLocal<
  ContextType extends JsonObject,
  PathType extends string,
  SchemaType extends z.ZodObject | undefined,
  ValueType,
> =
  ForEachIsAny<SchemaType> extends true
    ? WritableContextRefOfValue<ValueType>["local"]
    : ContextRefLocalActions<ContextType, PathType, SchemaType>;

export type ForEachTypedItemRef<
  ContextType extends JsonObject,
  PathType extends string,
  ValueType,
  SchemaType extends z.ZodObject | undefined = any,
> = Omit<AnySchemaContextRef, "context" | "path" | "ref" | "get" | "local"> & {
  readonly context: Context<ContextType>;
  readonly path: PathType;
  readonly __valueType?: ValueType;
  readonly local: ForEachItemLocal<
    ContextType,
    PathType,
    SchemaType,
    ValueType
  >;
  get(): ValueType;
  get(): JsonObject;
  ref<K extends Paths<ValueType>>(
    path: K,
  ): ForEachTypedItemRef<
    ContextType,
    `${PathType}.${K & string}`,
    PathValue<ValueType, K>,
    SchemaType
  >;
  ref<P2 extends string>(
    path: ContextRef<ContextType, P2>,
  ): ContextRef<ContextType, `${PathType}.${P2}`>;
};

export type ForEachItemLink<RefType extends AnySchemaContextRef> =
  RefType extends ContextRef<
    infer ContextType,
    infer PathType,
    infer SchemaType
  >
    ? ForEachTypedItemRef<
        ContextType,
        `${PathType}.${number}`,
        ForEachItemData<RefType>,
        SchemaType
      >
    : never;

/** Уже отданный клиенту слот: повторно не сериализуется, instance id стабильны. */
export type ForEachSerializedSlot = {
  components: ForEachSyncComponentsPayload["upserts"][number]["components"];
  instances: ComponentInstance[];
};

/** Кэш generator и отданных слотов, привязанные к одному instance ForEach. */
export type ForEachInstanceState = {
  componentsCache: Map<string, ComponentTreeNode[]>;
  serializedByKey: Map<string, ForEachSerializedSlot>;
};

/**
 * Свойства, передаваемые генератору компонентов в `ForEach`.
 *
 * @property component Компонент `ForEach`, инициирующий генерацию.
 * @property key Ключ контекста, в котором хранятся данные элемента.
 */
export type ForEachGeneratorProperties<
  RefType extends AnySchemaContextRef,
  ComponentType extends ComponentTreeNode = ComponentTreeNode,
> = {
  component: ForEach<RefType, ComponentType>;
  ref: ForEachItemLink<RefType>;
};

/**
 * Свойства компонента `ForEach`.
 *
 * @property ref Ссылка в контексте, по которой хранятся данные списка.
 */
export type ForEachProperties = {
  ref: ContextRef;
  componentContext: Context<any>;
  components?: (ComponentTreeNode | ComponentTreeNode[])[];
  divider?: ComponentTreeNode[];
} & ComponentProperties;

/**
 * Конфигурация инициализации компонента `ForEach`.
 *
 * @property ref Ссылка в контексте, по которой хранятся данные списка.
 * @property track Функция, возвращающая уникальный идентификатор для каждого элемента данных.
 * @property preload Флаг, указывающий, что компонент должен генерировать компоненты при инициализации, ускоряет загрузку страницы, но увеличивает время загрузки и объем данных, к тому же данные могут измениться к моменту onShow из-за изменения контекста.
 * @property generator Функция, генерирующая компонент(ы) для каждого элемента данных.
 */
export type ForEachInitConfig<
  RefType extends AnySchemaContextRef,
  ComponentType extends ComponentTreeNode = ComponentTreeNode,
  PropertiesType extends ForEachProperties = ForEachProperties,
> = {
  ref: CompatibleForEachRef<RefType>;
  preload?: boolean;
  track: (data: ForEachItemData<RefType>) => string;
  generator: (
    properties: ForEachGeneratorProperties<RefType, ComponentType>,
  ) => ComponentType | ComponentType[];
  /** Разделитель между элементами списка (не после последнего). */
  divider?: ComponentTreeNode | ComponentTreeNode[];
} & ComponentInitConfig<ForEach<RefType, ComponentType>, PropertiesType>;
