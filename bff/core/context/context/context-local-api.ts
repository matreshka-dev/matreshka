import { JsonObject } from "@matreshka/client-bff-protocol/types/json";
import type { z } from "zod";
import { ContextLocalActionConfig } from "../../actions/context-local-action-config";
import {
  decContextValue,
  DecContextValue,
} from "../../actions/dec-context-value";
import {
  incContextValue,
  IncContextValue,
} from "../../actions/inc-context-value";
import {
  createSetContext,
  LocalDataPathPatch,
} from "../../actions/set-context";
import {
  ToggleContextValue,
  toggleContextValue,
} from "../../actions/toggle-context-value";
import type { WritableContextRefOfValue } from "../../types/context-value-ref";
import type { Context } from "./context";
import type { ContextLocalApi, DataPathOf, Step } from "./context.types";

/** Локальные (client-only) действия над данными контекста. */
export function createContextLocalApi<
  T extends JsonObject,
  S extends z.ZodObject | undefined,
>(context: Context<T, S>): ContextLocalApi<T, S> {
  return {
    set: (patch: LocalDataPathPatch<T>, config?: ContextLocalActionConfig) =>
      createSetContext(context, patch, config),
    toggle: (
      path: DataPathOf<T, boolean | undefined>,
      config?: ContextLocalActionConfig,
    ): ToggleContextValue =>
      toggleContextValue(
        context.ref(path) as WritableContextRefOfValue<boolean | undefined>,
        config,
      ),
    inc: (
      path: DataPathOf<T, number | undefined>,
      step?: Step,
      config?: ContextLocalActionConfig,
    ): IncContextValue =>
      incContextValue(
        context.ref(path) as unknown as WritableContextRefOfValue<
          number | undefined
        >,
        step ?? 1,
        config,
      ),
    dec: (
      path: DataPathOf<T, number | undefined>,
      step?: Step,
      config?: ContextLocalActionConfig,
    ): DecContextValue =>
      decContextValue(
        context.ref(path) as unknown as WritableContextRefOfValue<
          number | undefined
        >,
        step ?? 1,
        config,
      ),
  } as ContextLocalApi<T, S>;
}
