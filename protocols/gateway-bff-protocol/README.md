# @matreshka/gateway-bff-protocol

Wire types and message types for **gateway ↔ BFF** transport in Matreshka (session open/close, client relay, errors).

Independent semver from `@matreshka/client-bff-protocol`. Breaking changes here affect BFF when used behind `@matreshka/gateway`, not the UI wire between client and BFF.

## Messages are plain objects

Messages are TypeScript types (discriminated unions on the `GatewayToBffType` / `BffToGatewayType` enums) and are their own JSON wire format: no classes, registries or parsers. Helpers: `isType`, `isTargeted`, `isReliable`.

## Usage (BFF)

```typescript
import {
  GatewayToBffType,
  isType,
  type GatewayToBffMessage,
} from "@matreshka/gateway-bff-protocol";

const message = JSON.parse(raw) as GatewayToBffMessage;
if (isType(GatewayToBffType.SessionClose)(message)) {
  message.payload.sessionId;
}
```

## Development

From this directory:

```bash
npm run build
npm run lint
npm test
```
