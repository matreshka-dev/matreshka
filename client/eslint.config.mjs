// @ts-check
import eslint from "@eslint/js";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";
import unusedImports from "eslint-plugin-unused-imports";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "eslint.config.mjs",
      "dist/**",
      ".angular/**",
      "coverage/**",
      "node_modules/**",
      "android/app/build/**",
      "android/build/**",
      "android/.gradle/**",
      "android/app/src/main/assets/public/**",
      "ios/App/App/public/**",
      "plugins/*/dist/**",
      "ios/App/Pods/**",
      "ios/DerivedData/**",
    ],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@matreshka/client-bff-protocol/schemas",
              message:
                "Zod-схемы протокола не для клиентского бандла. Используйте import type и isType/enum.",
            },
            {
              name: "@matreshka/gateway-bff-protocol/schemas",
              message: "Схемы gateway-протокола не используются на клиенте.",
            },
          ],
        },
      ],
    },
  },
  {
    languageOptions: {
      ecmaVersion: 5,
      sourceType: "module",
      parserOptions: {
        projectService: {
          allowDefaultProject: ["scripts/*.mjs", "type-roots/*/index.d.ts"],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    plugins: {
      "unused-imports": unusedImports,
    },
  },
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-floating-promises": "warn",
      "@typescript-eslint/no-unsafe-argument": "warn",
      "@typescript-eslint/no-unused-vars": "off",
      "unused-imports/no-unused-imports": "error",
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        {
          allow: ["ContextRef"],
        },
      ],
      "unused-imports/no-unused-vars": [
        "warn",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    files: ["capacitor.config.ts", "vitest.config.ts"],
    ...tseslint.configs.disableTypeChecked,
  },
);
