import { ServerComponentClass } from "../enums/server-component-class";
import type { EntryServerComponentConfig } from "./entry-server-component-config";
import type {
  EntryServerComponentProperties,
  ServerComponentConfig,
} from "./server-component-config";

export interface PageConfigProperties extends EntryServerComponentProperties {
  title: string;
  content: ServerComponentConfig[];
  /**
   * Страница рисует фон поверхности (`surface()` у Page).
   *
   * Клиент дополнительно подкладывает цвет роли `Background` под view
   * transition как фон документа (`html`), чтобы между снимками root не был
   * виден пустой canvas.
   */
  surface?: boolean;
}

export type PageConfig = Omit<
  EntryServerComponentConfig,
  "class" | "properties"
> & {
  class: ServerComponentClass.Page;
  properties: PageConfigProperties;
};
