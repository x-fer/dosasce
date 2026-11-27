// @ts-check
import prettier from "eslint-config-prettier";
import { createNodeResolver } from "eslint-plugin-import-x";
import perfectionist from "eslint-plugin-perfectionist";
import unicorn from "eslint-plugin-unicorn";
import { fileURLToPath } from "node:url";

import withNuxt from "./.nuxt/eslint.config.mjs";

const UPPER_SNAKE = "/^[A-Z][A-Z0-9_]*$/";
const AS_CONST =
  'TSAsExpression[typeAnnotation.type="TSTypeReference"][typeAnnotation.typeName.name="const"][expression.type=/^(ObjectExpression|ArrayExpression)$/]';
const AS_CONST_MESSAGE = "`as const` objects must be UPPER_SNAKE_CASE";

const RESTRICTED_SYNTAX = [
  {
    selector: "TSEnumDeclaration",
    message: "Use an `as const` object in UPPER_SNAKE_CASE",
  },
  {
    selector: `VariableDeclarator[id.name!=${UPPER_SNAKE}] > ${AS_CONST}.init`,
    message: AS_CONST_MESSAGE,
  },
  {
    selector: `VariableDeclarator[id.name!=${UPPER_SNAKE}] > TSSatisfiesExpression.init > ${AS_CONST}.expression`,
    message: AS_CONST_MESSAGE,
  },
  {
    selector:
      "TSAsExpression > TSAsExpression[typeAnnotation.type='TSUnknownKeyword']",
    message:
      "`as unknown as X` strips type safety silently. Fix the upstream type.",
  },
];

export default withNuxt(
  {
    name: "app/rules",
    plugins: { perfectionist, unicorn },
    settings: {
      "import-x/extensions": [".ts", ".vue", ".mjs", ".js"],
      "import-x/resolver-next": [
        createNodeResolver({
          extensions: [".ts", ".vue", ".mjs", ".js", ".json"],
          tsconfig: {
            configFile: fileURLToPath(
              new URL(".nuxt/tsconfig.app.json", import.meta.url),
            ),
          },
        }),
      ],
    },
    rules: {
      "import/no-cycle": "error",
      "import/no-duplicates": "error",
      "perfectionist/sort-imports": [
        "error",
        { type: "natural", order: "asc" },
      ],
      "perfectionist/sort-named-imports": [
        "error",
        { type: "natural", order: "asc" },
      ],
      "unicorn/filename-case": [
        "error",
        // Nuxt dynamic route files: [year].vue, [...slug].vue
        { case: "kebabCase", ignore: [String.raw`^\[(\.\.\.)?\w+\]\.vue$`] },
      ],
    },
  },
  {
    name: "app/typescript",
    files: ["**/*.ts", "**/*.vue"],
    rules: {
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: "default",
          format: ["camelCase"],
          leadingUnderscore: "allow",
          trailingUnderscore: "allow",
        },
        {
          selector: "import",
          format: ["camelCase", "PascalCase", "UPPER_CASE"],
        },
        {
          selector: "variable",
          format: ["camelCase", "UPPER_CASE", "PascalCase"],
          leadingUnderscore: "allow",
        },
        { selector: "function", format: ["camelCase", "PascalCase"] },
        {
          selector: ["variable", "accessor"],
          types: ["boolean"],
          format: ["PascalCase"],
          prefix: ["is", "has", "can", "should", "show"],
        },
        {
          selector: "parameter",
          format: ["camelCase", "PascalCase"],
          leadingUnderscore: "allow",
        },
        { selector: "typeLike", format: ["PascalCase"] },
        // Supabase / Kontestis rows use snake_case keys.
        { selector: ["objectLiteralProperty", "typeProperty"], format: null },
        // Quoted keys like Nuxt hook names ("nitro:build:public-assets").
        {
          selector: ["objectLiteralMethod"],
          modifiers: ["requiresQuotes"],
          format: null,
        },
      ],
      "@typescript-eslint/no-deprecated": "warn",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": [
        "error",
        { checksVoidReturn: { attributes: false } },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/switch-exhaustiveness-check": "error",
      "no-restricted-syntax": ["error", ...RESTRICTED_SYNTAX],
    },
  },
  {
    name: "app/named-exports",
    files: [
      "app/utils/**",
      "app/composables/**",
      "app/config/**",
      "app/types/**",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...RESTRICTED_SYNTAX,
        { selector: "ExportDefaultDeclaration", message: "Use named exports." },
      ],
    },
  },
  prettier,
);
