#!/usr/bin/env node
/**
 * Копирует runtime config в dist после production-сборки Angular
 * (`npm run build:<platform>`), чтобы локальный Cap / static server
 * получили assets/config.json. В npm-пакет @matreshka/client-* config
 * не входит (angular.json ignore); publish-packages inject не вызывает.
 */
import console from "node:console";
import { copyFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const clientDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(clientDir, "src", "assets", "config.json");
const destDir = join(clientDir, "dist", "matreshka", "browser", "assets");
const dest = join(destDir, "config.json");

await mkdir(destDir, { recursive: true });
await copyFile(src, dest);
console.log(`inject-cap-config: ${src} → ${dest}`);
