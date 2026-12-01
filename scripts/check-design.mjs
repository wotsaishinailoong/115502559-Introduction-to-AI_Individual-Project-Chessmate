import { readFileSync } from "node:fs";
const css = readFileSync(
  new URL("../app/globals.css", import.meta.url),
  "utf8",
);
const doc = readFileSync(new URL("../DESIGN.md", import.meta.url), "utf8");
const map = {
  primary: "green",
  ink: "ink",
  muted: "muted",
  background: "paper",
  surface: "surface",
  soft: "soft",
  border: "line",
  accent: "accent",
  danger: "danger",
  focus: "focus",
};
const normalize = (value) =>
  value
    .toLowerCase()
    .replace(/^#([\da-f])([\da-f])([\da-f])$/, "#$1$1$2$2$3$3");
for (const [name, variable] of Object.entries(map)) {
  const declared = doc.match(
    new RegExp(`^  ${name}: ["']?(#[\\da-fA-F]+)`, "m"),
  )?.[1];
  const actual = css.match(
    new RegExp(`--${variable}:\\s*(#[\\da-fA-F]+)`),
  )?.[1];
  if (!declared || !actual || normalize(declared) !== normalize(actual))
    throw new Error(`Design token drift: ${name} / --${variable}`);
}
console.log("10 design color tokens match the canonical CSS.");
