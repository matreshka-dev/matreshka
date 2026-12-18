import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";

function loadPackageJson(fromDir: string): { version: string } {
  let dir = fromDir;
  for (;;) {
    try {
      const parsed: unknown = JSON.parse(
        readFileSync(join(dir, "package.json"), "utf8"),
      );
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        "version" in parsed &&
        typeof parsed.version === "string"
      ) {
        return { version: parsed.version };
      }
      throw new Error("package.json has no version");
    } catch {
      const parent = dirname(dir);
      if (parent === dir) {
        throw new Error("package.json not found");
      }
      dir = parent;
    }
  }
}

export const version = loadPackageJson(__dirname).version;
