import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import { WritableContextRefOfValue } from "../../types/context-value-ref";
import { ContextRef } from "../context-ref";
import { Context, createContext } from "./context";

describe("context.local / ref.local", () => {
  it("set-context сериализует patch одного поля", async () => {
    const context = createContext({
      data: async () => ({ loading: false as boolean }),
      schema: z.object({ loading: z.boolean() }),
    });
    await context.init();

    const action = context.local.set({ loading: true });
    const json = action.toJSON();
    const payload = json.payload as {
      context: string;
      patch: { loading: { kind: "literal"; value: boolean } };
    };

    expect(json.class).toBe("set-context");
    expect(payload.context).toBe(context.id);
    expect(payload.patch).toEqual({
      loading: { kind: "literal", value: true },
    });
    expect(payload).not.toHaveProperty("sync");
  });

  it("set-context с sync false не включает путь в синхронизацию", async () => {
    const context = createContext({
      data: async () => ({
        hovered: false as boolean,
        loading: false as boolean,
      }),
      schema: z.object({ loading: z.boolean() }),
    });
    await context.init();

    const action = context.local.set({ hovered: true }, { sync: false });
    const payload = action.toJSON().payload as {
      patch: { hovered: { kind: "literal"; value: boolean } };
      sync?: boolean;
    };

    expect(payload.sync).toBe(false);
    expect(payload.patch).toEqual({
      hovered: { kind: "literal", value: true },
    });

    context.ref("hovered").local.set(false, { sync: false });
    // @ts-expect-error путь вне схемы нельзя писать без sync: false
    context.local.set({ hovered: true });
    // @ts-expect-error ref вне схемы нельзя писать без sync: false
    context.ref("hovered").local.set(true);
    // sync: false разрешён и для пути схемы
    context.local.set({ loading: true }, { sync: false });
  });

  it("set-context сериализует batch patch", async () => {
    const context = createContext({
      data: async () => ({
        loading: false as boolean,
        dirty: false as boolean,
      }),
      schema: z.object({
        loading: z.boolean(),
        dirty: z.boolean(),
      }),
    });
    await context.init();

    const action = context.local.set({ loading: true, dirty: true });
    const json = action.toJSON();
    const payload = json.payload as {
      patch: {
        loading: { kind: "literal"; value: boolean };
        dirty: { kind: "literal"; value: boolean };
      };
    };

    expect(payload.patch).toEqual({
      loading: { kind: "literal", value: true },
      dirty: { kind: "literal", value: true },
    });
  });

  it("ref.local.set сериализует patch по path ref", async () => {
    const context = createContext({
      data: async () => ({ loading: false as boolean }),
      schema: z.object({ loading: z.boolean() }),
    });
    await context.init();

    const ref = context.ref("loading");
    const action = ref.local.set(true);
    const json = action.toJSON();
    const payload = json.payload as {
      context: string;
      patch: { loading: { kind: "literal"; value: boolean } };
    };

    expect(json.class).toBe("set-context");
    expect(payload.context).toBe(context.id);
    expect(payload.patch).toEqual({
      loading: { kind: "literal", value: true },
    });
  });

  it("set и inc сериализуют ссылку как ref operand", async () => {
    const context = createContext({
      data: async (): Promise<{ loading: boolean; quantity: number }> => ({
        loading: false,
        quantity: 1,
      }),
      schema: z.object({
        loading: z.boolean(),
        quantity: z.number(),
      }),
    });
    const source = createContext({
      data: async (): Promise<{ enabled: boolean; step: number }> => ({
        enabled: true,
        step: 2,
      }),
      schema: z.object({
        enabled: z.boolean(),
        step: z.number(),
      }),
    });
    await context.init();
    await source.init();

    const setPayload = context.local
      .set({ loading: source.ref("enabled") })
      .toJSON().payload as {
      patch: {
        loading: { kind: "ref"; ref: ContextRef };
      };
    };
    const incPayload = context
      .ref("quantity")
      .local.inc(source.ref("step"))
      .toJSON().payload as {
      step: { kind: "ref"; ref: ContextRef };
    };

    // @ts-expect-error ссылка должна иметь тип значения поля patch
    context.local.set({ loading: source.ref("step") });
    // @ts-expect-error ссылка шага должна быть числовой
    context.ref("quantity").local.inc(source.ref("enabled"));

    expect(setPayload.patch.loading.kind).toBe("ref");
    expect(setPayload.patch.loading.ref.path).toBe("enabled");
    expect(incPayload.step.kind).toBe("ref");
    expect(incPayload.step.ref.path).toBe("step");
  });

  it("toggle сериализует class и ref path", async () => {
    const context = createContext({
      data: async () => ({ enabled: false as boolean }),
      schema: z.object({ enabled: z.boolean() }),
    });
    await context.init();

    const action = context.local.toggle("enabled");
    const json = action.toJSON();
    const payload = json.payload as { ref: ContextRef };

    expect(json.class).toBe("toggle-context-value");
    expect(payload.ref).toBeInstanceOf(ContextRef);
    expect(payload.ref.path).toBe("enabled");
  });

  it("inc сериализует class, ref path и шаг 1 по умолчанию", async () => {
    const context = createContext({
      data: async (): Promise<{ quantity: number }> => ({ quantity: 2 }),
      schema: z.object({ quantity: z.number() }),
    });
    await context.init();

    const action = context.local.inc("quantity");
    const json = action.toJSON();
    const payload = json.payload as {
      ref: ContextRef;
      step: { kind: "literal"; value: number };
    };

    expect(json.class).toBe("inc-context-value");
    expect(payload.ref).toBeInstanceOf(ContextRef);
    expect(payload.ref.path).toBe("quantity");
    expect(payload.step).toEqual({ kind: "literal", value: 1 });
  });

  it("inc сериализует заданный шаг", async () => {
    const context = createContext({
      data: async (): Promise<{ quantity: number }> => ({ quantity: 2 }),
      schema: z.object({ quantity: z.number() }),
    });
    await context.init();

    const action = context.local.inc("quantity", 3);
    const json = action.toJSON();
    const payload = json.payload as {
      step: { kind: "literal"; value: number };
    };

    expect(payload.step).toEqual({ kind: "literal", value: 3 });
  });

  it("dec сериализует class, ref path и шаг 1 по умолчанию", async () => {
    const context = createContext({
      data: async (): Promise<{ quantity: number }> => ({ quantity: 2 }),
      schema: z.object({ quantity: z.number() }),
    });
    await context.init();

    const action = context.local.dec("quantity");
    const json = action.toJSON();
    const payload = json.payload as {
      ref: ContextRef;
      step: { kind: "literal"; value: number };
    };

    expect(json.class).toBe("dec-context-value");
    expect(payload.ref).toBeInstanceOf(ContextRef);
    expect(payload.ref.path).toBe("quantity");
    expect(payload.step).toEqual({ kind: "literal", value: 1 });
  });

  it("dec принимает только числовой путь", async () => {
    const context = createContext({
      data: async (): Promise<{ quantity: number; title: string }> => ({
        quantity: 1,
        title: "",
      }),
      schema: z.object({
        quantity: z.number(),
        title: z.string(),
      }),
    });
    await context.init();

    context.local.dec("quantity");

    // @ts-expect-error строковый путь нельзя декрементировать
    context.local.dec("title");
  });

  it("inc принимает только числовой путь", async () => {
    const context = createContext({
      data: async (): Promise<{
        quantity: number;
        title: string;
        enabled: boolean;
      }> => ({
        quantity: 1,
        title: "",
        enabled: false,
      }),
      schema: z.object({
        quantity: z.number(),
        title: z.string(),
        enabled: z.boolean(),
      }),
    });
    await context.init();

    context.local.inc("quantity");

    // @ts-expect-error строковый путь нельзя инкрементировать
    context.local.inc("title");
    // @ts-expect-error boolean путь нельзя инкрементировать
    context.local.inc("enabled");
  });

  it("ref.local.inc сериализует class, ref path и шаг", async () => {
    const context = createContext({
      data: async (): Promise<{ quantity: number }> => ({ quantity: 2 }),
      schema: z.object({ quantity: z.number() }),
    });
    await context.init();

    const ref = context.ref("quantity");
    const action = ref.local.inc(-1);
    const json = action.toJSON();
    const payload = json.payload as {
      ref: ContextRef;
      step: { kind: "literal"; value: number };
    };

    expect(json.class).toBe("inc-context-value");
    expect(payload.ref).toBeInstanceOf(ContextRef);
    expect(payload.ref.path).toBe("quantity");
    expect(payload.step).toEqual({ kind: "literal", value: -1 });
  });

  it("ref.local.inc недоступен для нечислового ref", async () => {
    const context = createContext({
      data: async (): Promise<{ title: string; quantity: number }> => ({
        title: "",
        quantity: 1,
      }),
      schema: z.object({
        title: z.string(),
        quantity: z.number(),
      }),
    });
    await context.init();

    context.ref("quantity").local.inc();

    // @ts-expect-error строковый ref нельзя инкрементировать
    void context.ref("title").local.inc;
  });

  it("ref.local.dec сериализует class, ref path и шаг", async () => {
    const context = createContext({
      data: async (): Promise<{ quantity: number }> => ({ quantity: 2 }),
      schema: z.object({ quantity: z.number() }),
    });
    await context.init();

    const ref = context.ref("quantity");
    const action = ref.local.dec(2);
    const json = action.toJSON();
    const payload = json.payload as {
      ref: ContextRef;
      step: { kind: "literal"; value: number };
    };

    expect(json.class).toBe("dec-context-value");
    expect(payload.ref.path).toBe("quantity");
    expect(payload.step).toEqual({ kind: "literal", value: 2 });
  });

  it("ref.local.dec недоступен для нечислового ref", async () => {
    const context = createContext({
      data: async (): Promise<{ title: string; quantity: number }> => ({
        title: "",
        quantity: 1,
      }),
      schema: z.object({
        title: z.string(),
        quantity: z.number(),
      }),
    });
    await context.init();

    context.ref("quantity").local.dec();

    // @ts-expect-error строковый ref нельзя декрементировать
    void context.ref("title").local.dec;
  });

  it("ref.local.toggle сериализует class и ref path", async () => {
    const context = createContext({
      data: async () => ({ enabled: false as boolean }),
      schema: z.object({ enabled: z.boolean() }),
    });
    await context.init();

    const ref = context.ref("enabled");
    const action = ref.local.toggle();
    const json = action.toJSON();
    const payload = json.payload as { ref: ContextRef };

    expect(json.class).toBe("toggle-context-value");
    expect(payload.ref).toBeInstanceOf(ContextRef);
    expect(payload.ref.path).toBe("enabled");
  });

  it("ref.local.toggle недоступен для не-boolean ref", async () => {
    const context = createContext({
      data: async (): Promise<{ enabled: boolean; quantity: number }> => ({
        enabled: false,
        quantity: 1,
      }),
      schema: z.object({
        enabled: z.boolean(),
        quantity: z.number(),
      }),
    });
    await context.init();

    context.ref("enabled").local.toggle();

    // @ts-expect-error числовой ref нельзя toggle
    void context.ref("quantity").local.toggle;
  });

  it("запрещает writable local API для контекста без schema", () => {
    const context = createContext({
      data: async () => ({ flag: false as boolean }),
    });

    // @ts-expect-error без schema синхронизирующая запись недоступна
    context.local.set({ flag: true });
    context.local.set({ flag: true }, { sync: false });
    context.ref("flag").local.set(false, { sync: false });
    // @ts-expect-error без schema writable пути отсутствуют
    context.local.toggle("flag");
    context.local.toggle("flag", { sync: false });
    // @ts-expect-error без schema запись без sync: false недоступна
    context.ref("flag").local.set(true);
  });

  it("ref контекста со schema any пишет с синхронизацией", () => {
    const context = createContext({
      data: async () => ({ flag: false as boolean, count: 0 as number }),
      schema: z.object({ flag: z.boolean(), count: z.number() }),
    }) as Context<{ flag: boolean; count: number }>;

    context.ref("flag").local.toggle();
    context.ref("count").local.inc();
    context.ref("count").local.dec();
    expectTypeOf(context.ref("flag")).toExtend<
      WritableContextRefOfValue<boolean | undefined>
    >();
    expectTypeOf(context.ref("count")).toExtend<
      WritableContextRefOfValue<number | undefined>
    >();
  });

  it("запрещает writable путь вне schema", () => {
    const context = createContext({
      data: async (): Promise<{ allowed: boolean; denied: number }> => ({
        allowed: false,
        denied: 1,
      }),
      schema: z.object({
        allowed: z.boolean(),
      }),
    });

    context.local.set({ allowed: true });
    context.ref("denied").local.set(2, { sync: false });
    // @ts-expect-error ref на denied не writable по schema
    context.ref("denied").local.set(2);
  });
});
