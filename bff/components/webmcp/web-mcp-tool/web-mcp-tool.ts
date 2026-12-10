import { WebMcpToolAnnotation } from "@matreshka/client-bff-protocol/enums/web-mcp-tool-annotation";
import { createWebMcpToolErrorMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/webmcp/web-mcp-tool-error-message";
import { createWebMcpToolResultMessage } from "@matreshka/client-bff-protocol/messages/bff-to-client/webmcp/web-mcp-tool-result-message";
import type { Condition as SerializedCondition } from "@matreshka/client-bff-protocol/types/condition";
import type { WebMcpToolConfig } from "@matreshka/client-bff-protocol/types/web-mcp-tool-config";
import * as crypto from "node:crypto";
import { z } from "zod";
import type { Client } from "../../../core/session/client";
import {
  resolveWebMcpToolConditions,
  webMcpToolSchema,
} from "./web-mcp-tool.helpers";
import type { StoredExecute, WebMcpToolInit } from "./web-mcp-tool.types";

export { WebMcpToolAnnotation };

/**
 * WebMCP-тулз entry или платформы.
 * `webMcpTool({ ... })` и `new WebMcpTool({ ... })` создают один и тот же класс.
 * id назначается при создании, автор его не задаёт.
 * По `inputSchema` TypeScript выводит тип аргумента `execute`.
 *
 * Параметр схемы по умолчанию `any`, чтобы тулз с конкретной схемой
 * можно было положить в `WebMcpTool[]`.
 */
export class WebMcpTool<TSchema extends z.ZodType | undefined = any> {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly annotations: readonly WebMcpToolAnnotation[];
  readonly execute: StoredExecute;
  readonly inputSchema?: z.ZodType;
  readonly conditions: SerializedCondition[];

  constructor(init: WebMcpToolInit<TSchema>) {
    const parsed = webMcpToolSchema.parse({
      name: init.name,
      description: init.description,
      annotations: init.annotations,
    });
    this.id = crypto.randomUUID();
    this.name = parsed.name;
    this.description = parsed.description;
    this.annotations = parsed.annotations;
    this.execute = init.execute;
    this.inputSchema = init.inputSchema;
    this.conditions = resolveWebMcpToolConditions(init.conditions);
  }

  /**
   * Метаданные тулза для клиента. `execute` не включается.
   */
  serialize(): WebMcpToolConfig {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      annotations: [...this.annotations],
      ...(this.inputSchema
        ? { inputSchema: webMcpInputJsonSchema(this.inputSchema) }
        : {}),
      ...(this.conditions.length > 0 ? { conditions: this.conditions } : {}),
    };
  }
}

/** Функциональный вызов {@link WebMcpTool}. */
export function webMcpTool<TSchema extends z.ZodType | undefined = undefined>(
  init: WebMcpToolInit<TSchema>,
): WebMcpTool<TSchema> {
  return new WebMcpTool(init);
}

export function webMcpInputJsonSchema(
  schema: z.ZodType,
): Record<string, unknown> {
  return z.toJSONSchema(schema);
}

/** Проверяет input, вызывает execute и отвечает клиенту результатом или ошибкой. */
export async function dispatchWebMcpToolCall(
  client: Client,
  tool: WebMcpTool,
  callId: string,
  input: unknown,
): Promise<void> {
  let parsedInput: unknown;
  if (tool.inputSchema) {
    const parsed = tool.inputSchema.safeParse(input);
    if (!parsed.success) {
      client.outcomingMessage$.next(
        createWebMcpToolErrorMessage(tool.id, {
          message: parsed.error.message,
          callId,
        }),
      );
      return;
    }
    parsedInput = parsed.data;
  }

  try {
    const result: unknown = tool.inputSchema
      ? await tool.execute(parsedInput)
      : await tool.execute();
    if (typeof result !== "string") {
      client.outcomingMessage$.next(
        createWebMcpToolErrorMessage(tool.id, {
          message: "WebMCP tool execute must resolve to a string",
          callId,
        }),
      );
      return;
    }
    client.outcomingMessage$.next(
      createWebMcpToolResultMessage(tool.id, { result, callId }),
    );
  } catch (error) {
    client.outcomingMessage$.next(
      createWebMcpToolErrorMessage(tool.id, {
        message: webMcpToolErrorText(error),
        callId,
      }),
    );
  }
}

export function webMcpToolErrorText(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

export type {
  WebMcpToolConditions,
  WebMcpToolExecute,
  WebMcpToolInit,
  WebMcpToolWithInput,
  WebMcpToolWithoutInput,
} from "./web-mcp-tool.types";
