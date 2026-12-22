import next from "@next/eslint-plugin-next";
import hooks from "eslint-plugin-react-hooks";
import ts from "typescript-eslint";

export default [
  ...ts.configs.recommended,
  hooks.configs.flat.recommended,
  next.configs["core-web-vitals"],
];
