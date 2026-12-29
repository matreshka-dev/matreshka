// Защита от prototype pollution (CWE-1321). Запрещаем эти имена на любой глубине,
// включая последний сегмент: присваивание по ключу __proto__ может сменить
// прототип объекта даже без перехода по унаследованным свойствам.
const forbiddenPathSegments = new Set([
  "__proto__",
  "prototype",
  "constructor",
]);

/** Проверяет весь путь до обращения к объекту и возвращает его сегменты. */
export function assertSafeDottedPath(key: string): string[] {
  if (typeof key !== "string") {
    throw new TypeError("Invalid context path: expected a string");
  }
  const parts = key.split(".");
  if (parts.some((part) => !part || forbiddenPathSegments.has(part))) {
    throw new Error(`Invalid context path: "${key}"`);
  }
  return parts;
}
