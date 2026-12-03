import { ServerComponentClass } from "@matreshka/client-bff-protocol/enums/server-component-class";
import { OverlayAnchor } from "@matreshka/client-bff-protocol/types/container-overlay";
import { describe, expect, it } from "vitest";
import {
  Client,
  ComponentAnimationEffect,
  local,
  runWithClient,
  server,
} from "../core";
import { overlay, stack, text } from "./index";

describe("overlays на любом компоненте", () => {
  it("сериализует overlays у stack без пустого ключа", () => {
    const client = new Client();
    const badge = text({ value: "!" });
    const s = stack({
      content: [],
      overlays: [
        overlay({
          anchors: [OverlayAnchor.Top, OverlayAnchor.End],
          component: badge,
        }),
      ],
    });
    const config = runWithClient(client, () => s.serialize());
    expect(config.properties?.overlays).toHaveLength(1);
    expect(config.properties?.overlays?.[0].id).toMatch(/^.+-\d+$/);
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
        overlay({
          anchors: [OverlayAnchor.Top, OverlayAnchor.Start, OverlayAnchor.End],
          component: withPriority,
          priority: 100,
        }),
        overlay({
          anchors: [OverlayAnchor.Middle, OverlayAnchor.Center],
          component: withoutPriority,
        }),
      ],
    });
    const config = runWithClient(client, () => s.serialize());
    const overlays = config.properties?.overlays;
    expect(overlays).toHaveLength(2);
    expect(overlays?.[0].priority).toBe(100);
    expect("priority" in (overlays?.[1] ?? {})).toBe(false);
  });

  it("сериализует conditions и show/hide interactions у overlay()", () => {
    const client = new Client();
    const body = text({ value: "offline" });
    const s = stack({
      content: [],
      overlays: [
        overlay({
          anchors: [
            OverlayAnchor.Top,
            OverlayAnchor.Bottom,
            OverlayAnchor.Start,
            OverlayAnchor.End,
          ],
          conditions: [server.disconnected()],
          onShow: local.animate({
            duration: 0,
            effects: {
              [ComponentAnimationEffect.BackdropBlur]: { 0: 0, 100: 8 },
            },
          }),
          onHide: local.animate({
            duration: 100,
            effects: {
              [ComponentAnimationEffect.Opacity]: { 0: 1, 100: 0 },
            },
          }),
          component: body,
        }),
      ],
    });
    const config = runWithClient(client, () => s.serialize());
    const wireOverlay = config.properties?.overlays?.[0];
    expect(wireOverlay?.conditions).toEqual([
      { type: "server-disconnected", payload: {} },
    ]);
    expect(wireOverlay?.interactions?.show?.[0].class).toBe(
      "animate-component",
    );
    expect(wireOverlay?.interactions?.hide?.[0].class).toBe(
      "animate-component",
    );
  });
});
