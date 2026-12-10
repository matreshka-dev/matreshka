import { describe, expect, it } from "vitest";
import type { BffToGatewayMessage } from "./bff-to-gateway";
import type { GatewayToBffMessage } from "./gateway-to-bff";
import { isTargeted, isType } from "./message";
import { BffToGatewayType, GatewayToBffType } from "./message-type";

describe("gateway messages", () => {
  it("roundtrips through JSON without any wrapper", () => {
    const message: GatewayToBffMessage = {
      type: GatewayToBffType.SessionOpen,
      payload: { sessionId: "s1", reconnectToken: "t" },
    };
    expect(JSON.parse(JSON.stringify(message))).toEqual(message);

    const out: BffToGatewayMessage = {
      type: BffToGatewayType.BffMessage,
      payload: { sessionId: "s1", message: "{}" },
    };
    expect(JSON.parse(JSON.stringify(out))).toEqual(out);
  });

  it("narrows by type", () => {
    const message = {
      type: GatewayToBffType.ClientMessage,
      payload: { sessionId: "s1", message: "{}" },
    } as GatewayToBffMessage;

    expect(isType(GatewayToBffType.SessionClose)(message)).toBe(false);
    if (isType(GatewayToBffType.ClientMessage)(message)) {
      expect(message.payload.message).toBe("{}");
    }
    expect(isTargeted(message)).toBe(false);
  });
});
