import globals from "globals";

export default [
  { ignores: [".serverless/"] },
  {
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: { globals: globals.node },
    rules: {
      "no-unused-vars": "error",
      "no-undef": "error",
      "no-undef-init": "error",
      "eqeqeq": ["error", "always", { null: "ignore" }],
      "no-var": "error",
      "prefer-const": "error",
    },
  },
];
