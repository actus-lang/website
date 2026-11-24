import githubDark from "@shikijs/themes/github-dark";
import githubLight from "@shikijs/themes/github-light";

/**
 * Shiki themes for the docs: GitHub Light and GitHub Dark plus the Actus token
 * colours of the landing page demo (`--actus-role-*` and `--actus-syn-*` in
 * src/index.css), so the four ownership roles each get their own colour.
 */
type ActusPalette = {
  erg: string;
  abs: string;
  ins: string;
  dat: string;
  keyword: string;
  type: string;
  fn: string;
  number: string;
  doc: string;
  operator: string;
};

const lightPalette: ActusPalette = {
  erg: "#1a7f37",
  abs: "#0969da",
  ins: "#9a6700",
  dat: "#bf3989",
  keyword: "#cf222e",
  type: "#0e7490",
  fn: "#8250df",
  number: "#0a3069",
  doc: "#6e7781",
  operator: "#cf222e",
};

const darkPalette: ActusPalette = {
  erg: "#3fb950",
  abs: "#58a6ff",
  ins: "#e3b341",
  dat: "#f778ba",
  keyword: "#ff7b72",
  type: "#56d4dd",
  fn: "#d2a8ff",
  number: "#a5d6ff",
  doc: "#8b949e",
  operator: "#ff7b72",
};

function actusTokenColors(palette: ActusPalette) {
  const role = (name: "erg" | "abs" | "ins" | "dat") => ({
    scope: [`keyword.other.role.${name}.actus`],
    settings: { foreground: palette[name], fontStyle: "bold" },
  });
  return [
    role("erg"),
    role("abs"),
    role("ins"),
    role("dat"),
    { scope: ["keyword.control.actus"], settings: { foreground: palette.keyword } },
    { scope: ["entity.name.type.actus"], settings: { foreground: palette.type } },
    { scope: ["entity.name.function.actus"], settings: { foreground: palette.fn } },
    { scope: ["constant.numeric.actus"], settings: { foreground: palette.number } },
    { scope: ["constant.language.boolean.actus"], settings: { foreground: palette.number } },
    { scope: ["comment.block.documentation.actus"], settings: { foreground: palette.doc } },
    { scope: ["keyword.operator.actus"], settings: { foreground: palette.operator } },
  ];
}

export const actusLightTheme = {
  ...githubLight,
  name: "actus-light",
  tokenColors: [...githubLight.tokenColors, ...actusTokenColors(lightPalette)],
};

export const actusDarkTheme = {
  ...githubDark,
  name: "actus-dark",
  tokenColors: [...githubDark.tokenColors, ...actusTokenColors(darkPalette)],
};
