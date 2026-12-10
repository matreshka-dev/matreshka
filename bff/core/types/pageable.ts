import type { PageConfig } from "@matreshka/client-bff-protocol/types/page-config";
import { Componentable } from "./componentable";

/**
 * Интерфейс страницы, отображаемой в приложении.
 *
 * @method serialize Сериализует страницу, включая контент и заголовок.
 */
export type Pageable = {
  boot(): Promise<unknown>;
  serialize(): PageConfig;
} & Omit<Componentable, "serialize">;
