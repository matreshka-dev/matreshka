# Имена типов вокруг ContextRef

На этой странице зафиксировано, как называются типы, связанные с `ContextRef`, в `@matreshka/bff/core`.

По имени типа должно быть сразу понятно, что это:

- ссылка на путь в контексте;
- вычисление типа значения по ссылке;
- или контракт по значению для API, которому не важны `context` и `path`.

## Зачем это нужно

Раньше похожие имена использовались для разных уровней абстракции:

- `ContextRef` — ссылка с известным путём;
- типы, которые извлекают значение по `ContextRef`;
- типы для сигнатур «подойдёт любой ref с совместимым типом значения».

Поэтому в месте вызова было непонятно, чего ждёт API: строгого пути или любого ref с нужным типом значения.

## Основные семейства типов

### 1. Ref с известным путём

- `ContextRef<ContextType, PathType, SchemaType>` — основной типизированный ref на путь в конкретном контексте.
- Используется, когда нужны `context`, `path`, типизированный `ref(...)` или `strictRef(...)`.

### 2. Вычисление типа значения

- `ContextRefValueType<R extends ContextRef>` — вычисляет тип значения, на которое указывает `R`.
- Это вспомогательный тип, а не «вид ref».

Пример:

```ts
type UserName = ContextRefValueType<typeof userNameRef>; // string
```

### 3. Ref по значению (без привязки к Context и Path)

- `ContextRefOfValue<ValueType>` — контракт «любой ContextRef, у которого `get` и `set` работают со значением `ValueType`».
- Используется в API хелперов и компонентов, которым не нужны возможности ref с известным путём.

Пример:

```ts
import type { ContextRefOfValue } from "@matreshka/bff/core";

function finishSubmit(loadingRef: ContextRefOfValue<boolean | undefined>) {
  loadingRef.set(false);
}
```

### 4. Совместимость ref по типу значения

- `CompatibleContextRefOfValue<ValueType, R extends ContextRef>` — оставляет из `R` только ref с совместимым типом значения.
- Нужен для проверок при компиляции в generic-сигнатурах.

Для API записи дополнительно используется:

- `WritableContextRefOfValue<ValueType>` — без generic по ref. Возможность записи выражена через структуру типа: `local.set` есть только у путей, доступных для записи. `local` выводится из `ContextRef.local` (`ContextRefLocalActions`) для образцового ref с записью, поэтому ref с путём вне путей `schema`, доступных для записи, не пройдёт проверку, а новые методы `local` подхватываются сами. Это предпочтительный тип для сигнатур хелперов и действий.

### 5. Объединение для аргументов API

- `ValueOrContextRef<ValueType>` — значение `ValueType` или `ContextRefOfValue<Exclude<ValueType, undefined>>`.
- Используется в локальных действиях (`set`, `inc`, `dec`) и похожих API.

### 6. Псевдоним для массивов

- `ContextArrayValueRef<ItemType>` — псевдоним для `ContextRefOfValue<ItemType[] | undefined>`.
- Используется в сценариях вроде `forEach`, где generic задаёт тип **элемента** массива.

## Правила именования новых типов

1. Если тип **вычисляет** значение по `ContextRef`, используйте суффикс `ValueType`.
2. Если тип описывает **сам контракт ref по типу значения**, используйте `RefOfValue`.
3. Если тип — объединение «значение или ref», используйте префикс `ValueOr...`.
4. Если тип проверяет совместимость в generic, начинайте с `Compatible...`.
5. Если это частный псевдоним (`array`, `number`, `boolean`), сохраняйте в имени основную часть (`...ValueRef`, `...RefOfValue`), а область уточняйте префиксом или суффиксом.

## Как выбрать тип

- Нужны `path`, `context`, `ref("nested.path")` — `ContextRef<...>`.
- Нужен только контракт по значению для внешнего хелпера — `ContextRefOfValue<T>`.
- Нужно вывести тип из уже имеющегося ref — `ContextRefValueType<typeof ref>`.
- Нужно принять значение или ссылку — `ValueOrContextRef<T>`.
- Нужен ref на массив элементов — `ContextArrayValueRef<Item>`.
- Нужен ref для полей ввода и локальных действий, где путь должен быть в `schema`, — контракты с записью (`WritableContextRefOfValue<ValueType>` и производные типы компонентов и действий).

## Что эти правила не затрагивают

Эти правила касаются только имён и назначения типов. Поведение `ContextRef`, `Context`, условий и действий во время работы они не меняют.
