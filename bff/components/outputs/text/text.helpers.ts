import { TextOutputAutolinkScheme } from "@matreshka/client-bff-protocol/enums/text-output-autolink-scheme";

export const DEFAULT_AUTOLINK_SCHEMES = [
  TextOutputAutolinkScheme.Http,
  TextOutputAutolinkScheme.Https,
  TextOutputAutolinkScheme.Mailto,
  TextOutputAutolinkScheme.Tel,
] as const;
