import { Paths, PathValue } from "ts-essentials";
import { assertSafeDottedPath } from "./assert-safe-dotted-path";

/**
 * Записывает значение по dotted-пути, создавая промежуточные объекты и массивы.
 *
 * Если следующий сегмент — целое число, промежуточное значение становится массивом.
 * `undefined` в массиве удаляет элемент через `splice`.
 */
export function setObjectProperty<
  T extends Record<string, unknown>,
  K extends Paths<T>,
>(object: T, key: K, value: PathValue<T, K>): void;
export function setObjectProperty(
  object: object,
  key: string,
  value: unknown,
): void;
export function setObjectProperty(object: object, key: string, value: unknown) {
  // Утилита доступна и вне BFF: проверяем весь путь до создания первой ветки.
  const path = assertSafeDottedPath(key);
  let target = object as Record<string, unknown>;
  for (let index = 0; index < path.length - 1; index++) {
    const part = path[index];
    // Даже под разрешённым именем может быть унаследованный объект,
    // общий для нескольких экземпляров. Не записываем в него.
    let next = Object.prototype.hasOwnProperty.call(target, part)
      ? target[part]
      : undefined;
    if (next === undefined) {
      next = /^\d+$/.test(path[index + 1]) ? [] : {};
      target[part] = next;
    }
    target = next as Record<string, unknown>;
  }
  const last = path[path.length - 1];
  target[last] = value;
  if (value === undefined && Array.isArray(target)) {
    target.splice(parseInt(last), 1);
  }
}
