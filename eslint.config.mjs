// Lint for the add-on scripts. Catches misspelled or undefined names and similar mistakes
// that a plain syntax check misses. No imports here, so CI can run it with a bare `npx eslint`.
export default [
  {
    files: ["VillagerCold_BP/scripts/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: { console: "readonly" }, // the Script API provides console; the rest come from the imports
    },
    rules: {
      "no-undef": "error",
      "no-redeclare": "error",
      "no-dupe-keys": "error",
      "no-dupe-args": "error",
      "no-dupe-else-if": "error",
      "no-const-assign": "error",
      "no-import-assign": "error",
      "no-func-assign": "error",
      "no-class-assign": "error",
      "no-unreachable": "error",
      "no-unsafe-negation": "error",
      "no-self-compare": "error",
      "no-use-before-define": ["error", { functions: false, classes: true, variables: false }],
      "use-isnan": "error",
      "valid-typeof": "error",
    },
  },
];
