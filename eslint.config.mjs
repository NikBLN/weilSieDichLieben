import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default [
  { ignores: ["build/", "coverage/"] },
  js.configs.recommended,
  {
    rules: {
      "no-unused-vars": [
        "warn",
        { varsIgnorePattern: "^(React$|_)", caughtErrors: "none" },
      ],
      "no-irregular-whitespace": ["error", { skipJSXText: true }],
    },
  },
  {
    files: ["src/**/*.{js,jsx}"],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
  {
    files: ["src/**/*.test.{js,jsx}", "src/setupTests.js"],
    languageOptions: { globals: { ...globals.vitest, global: "readonly" } },
  },
  {
    files: ["scripts/**/*.js"],
    languageOptions: { sourceType: "commonjs", globals: globals.node },
  },
  {
    files: ["*.mjs"],
    languageOptions: { globals: globals.node },
  },
];
