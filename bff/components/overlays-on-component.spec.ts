import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { OverlayAnchor } from "@matreshka/client-bff-protocol/types/container-overlay";
import { describe, expect, it } from "vitest";
import { Client, runWithClient } from "../core";
import { stack, text } from "./index";

describe("overlays на любом компоненте", () => {
  it("сериализует overlays у stack без пустого ключа", () => {
    const client = new Client();
    const badge = text({ value: "!" });
    const s = stack({
      content: [],
      overlays: [
        { anchors: [OverlayAnchor.Top, OverlayAnchor.End], component: badge },
      ],
    });
    const config = runWithClient(client, () => s.serialize());
    expect(config.properties?.overlays).toHaveLength(1);
    expect(config.properties?.overlays?.[0].component.class).toBe(
      ServerComponentClass.Text,
    );
  });

  it("не включает overlays в JSON, если не заданы", () => {
    const client = new Client();
    const t = text({ value: "x" });
    const config = runWithClient(client, () => t.serialize());
    const wire = JSON.parse(JSON.stringify(config));
    expect("overlays" in (wire.properties ?? {})).toBe(false);
  });

  it("сериализует priority, если задан, и не пишет ключ по умолчанию", () => {
    const client = new Client();
    const withPriority = text({ value: "low" });
    const withoutPriority = text({ value: "default" });
    const s = stack({
      content: [],
      overlays: [
        {
          anchors: [OverlayAnchor.Top, OverlayAnchor.Start, OverlayAnchor.End],
          component: withPriority,
          priority: 100,
        },
        {
          anchors: [OverlayAnchor.Middle, OverlayAnchor.Center],
          component: withoutPriority,
        },
      ],
    });
    const config = runWithClient(client, () => s.serialize());
    const overlays = config.properties?.overlays;
    expect(overlays).toHaveLength(2);
    expect(overlays?.[0].priority).toBe(100);
    expect("priority" in (overlays?.[1] ?? {})).toBe(false);
  });
});
