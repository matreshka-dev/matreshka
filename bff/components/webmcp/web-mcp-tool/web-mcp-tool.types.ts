import { WebMcpToolAnnotation } from "@matreshka/client-bff-protocol/enums/web-mcp-tool-annotation";
import { z } from "zod";
import { Condition } from "../../../core/conditions/condition";

export type WebMcpToolExecute = () => Promise<string>;

export type WebMcpToolConditions = Condition[] | (() => Condition[]);

export type WebMcpToolBase = {
  name: string;
  description: string;
  annotations?: readonly WebMcpToolAnnotation[];
  conditions?: WebMcpToolConditions;
};

/** Тулз со схемой аргументов. Тип `execute` выводится из схемы. */
export type WebMcpToolWithInput<TSchema extends z.ZodType> = WebMcpToolBase & {
  inputSchema: TSchema;
  execute: (input: z.output<TSchema>) => Promise<string>;
};

/** Тулз без аргументов. */
export type WebMcpToolWithoutInput = WebMcpToolBase & {
  inputSchema?: undefined;
  execute: WebMcpToolExecute;
};

/** Аргумент `webMcpTool()` и `new WebMcpTool()`. */
export type WebMcpToolInit<TSchema extends z.ZodType | undefined = undefined> =
  TSchema extends z.ZodType
    ? WebMcpToolWithInput<TSchema>
    : WebMcpToolWithoutInput;

export type StoredExecute = (input?: unknown) => Promise<string>;
