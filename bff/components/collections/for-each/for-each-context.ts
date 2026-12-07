import { BehaviorSubject } from "rxjs";
import {
  Context,
  contextClientUpdatesForbiddenSchema,
  JsonObject,
} from "../../../core";

export class ForEachContext<T extends JsonObject> extends Context<
  T,
  typeof contextClientUpdatesForbiddenSchema
> {
  /**
   * Синхронно поднимает хранилище до async {@link init} (preload-сериализация индексов).
   * @returns Тот же экземпляр контекста.
   */
  initSync() {
    if (this.inited()) {
      return this;
    }
    this.data$ = new BehaviorSubject({} as T);
    this.subscribeToDataChanges();
    return this;
  }

  /**
   * Контекст индексов элементов ForEach; данные не загружаются снаружи (`schema` пустой).
   *
   * @param preload Наследует флаг preload родительского контекста списка.
   */
  constructor(preload: boolean) {
    super({
      data: async () => ({}) as Promise<T>,
      preload: preload,
      schema: contextClientUpdatesForbiddenSchema, // Запрет изменения из внешних источников
    });
  }
}
