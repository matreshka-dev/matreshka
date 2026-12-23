import { ColorRole } from "@matreshka/client-bff-protocol/enums/color-role";
import type { ColorToken } from "@matreshka/client-bff-protocol/types/color-token";
import { describe, expect, it } from "vitest";
import { Client, runWithClient } from "../../../core";
import { Page } from "./page";

const backgroundToken: ColorToken = {
  light: { default: "#ffffff" },
  dark: { default: "#000000" },
};

class SurfacePage extends Page {
  protected title(): string {
    return "Surface";
  }

  protected content() {
    return [];
  }

  protected override surface(): boolean {
    return true;
  }

  protected override colors() {
    return {
      [ColorRole.Background]: backgroundToken,
    };
  }
}

class SurfaceWithoutBackgroundPage extends Page {
  protected title(): string {
    return "No background";
  }

  protected content() {
    return [];
  }

  protected override surface(): boolean {
    return true;
  }
}

class PlainPage extends Page {
  protected title(): string {
    return "Plain";
  }

  protected content() {
    return [];
  }
}

function serialize(page: Page) {
  return runWithClient(new Client(), () => page.serialize());
}

describe("Page surface", () => {
  it("сериализует surface: true и роль Background", () => {
    const config = serialize(new SurfacePage());

    expect(config.properties.surface).toBe(true);
    expect(config.properties.colors?.[ColorRole.Background]).toBeTypeOf(
      "string",
    );
  });

  it("не сериализует surface для страницы по умолчанию", () => {
    const config = serialize(new PlainPage());

    expect(config.properties.surface).toBeUndefined();
  });

  it("сериализует surface: true без роли Background — клиент возьмёт цвет из handshake", () => {
    const config = serialize(new SurfaceWithoutBackgroundPage());

    expect(config.properties.surface).toBe(true);
    expect(config.properties.colors?.[ColorRole.Background]).toBeUndefined();
  });
});
