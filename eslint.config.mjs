import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const ALLOWED_COMMENT = /^\s*(eslint-|@ts-expect-error|\/\s*<reference)/;

const noComments = {
  meta: {
    type: "suggestion",
    messages: { forbidden: "Comments are not allowed. Express intent through naming." },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (ALLOWED_COMMENT.test(comment.value)) continue;
          context.report({ loc: comment.loc, messageId: "forbidden" });
        }
      },
    };
  },
};

const frameworkImports = [
  {
    group: ["react", "react-dom", "react/*", "next", "next/*"],
    message: "Core must stay framework-agnostic.",
  },
  { group: ["@sunnyfi/web", "@sunnyfi/web/*", "@/*"], message: "Core must not depend on apps." },
];

const infrastructureImports = {
  group: ["@/infrastructure/*"],
  message: "Resolve dependencies through @/composition, never import infrastructure directly.",
};

export default defineConfig([
  globalIgnores([
    "**/.next/**",
    "**/out/**",
    "**/build/**",
    "**/dist/**",
    "**/coverage/**",
    "**/.turbo/**",
    "**/next-env.d.ts",
    "packages/sdk/src/generated/**",
    "video/**",
  ]),
  ...nextVitals,
  ...nextTs,
  {
    settings: { next: { rootDir: "apps/web" } },
    plugins: { sunnyfi: { rules: { "no-comments": noComments } } },
    rules: {
      "sunnyfi/no-comments": "error",
      "no-console": ["error", { allow: ["warn", "error"] }],
      eqeqeq: "error",
      "prefer-const": "error",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  {
    files: ["packages/core/**/*.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: frameworkImports }] },
  },
  {
    files: ["packages/core/src/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...frameworkImports,
            { group: ["**/application/**"], message: "Domain must not depend on application." },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/web/src/app/**/*.{ts,tsx}"],
    rules: { "no-restricted-imports": ["error", { patterns: [infrastructureImports] }] },
  },
  {
    files: ["apps/web/src/presentation/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            infrastructureImports,
            {
              group: ["@/composition/*", "@/app/*"],
              message: "Presentation receives data through props only.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["apps/web/src/wallet/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            infrastructureImports,
            {
              group: ["@/composition/*", "@/app/*", "@/presentation/*"],
              message: "The wallet layer only signs and sends transactions through the SDK.",
            },
          ],
        },
      ],
    },
  },
  prettier,
]);
