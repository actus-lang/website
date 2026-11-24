import { createI18nPlugin } from "./src/plugins/i18n/index.ts";
import powershell from "@shikijs/langs/powershell";
import { actusTextMateGrammar } from "./src/lib/actus-grammar.ts";
import { actusDarkTheme, actusLightTheme } from "./src/lib/actus-themes.ts";

export default {
  plugins: [createI18nPlugin({ defaultLocale: "en", locales: ["en"] })],
  title: "Actus",
  description:
    "Actus is a systems programming language with explicit ownership roles, " +
    "trapping integer arithmetic and native code through LLVM.",
  favicon: "/favicon.ico",
  contentDir: "docs",
  css: "src/index.css",
  home: {
    layout: "landing",
    showSidebar: false,
    showNavbar: true,
    showBreadcrumbs: false,
    showToc: false,
    showPager: false,
  },
  theme: { path: "./src/themes/default" },
  navigation: {
    layout: "sidebar",
    navbar: [
      { title: "Docs", href: "/docs/" },
      { title: "Install", href: "/docs/install/" },
      { title: "Releases", href: "https://github.com/actus-lang/actus/releases" },
    ],
    sidebar: {
      nav: "auto",
      header: true,
      footer: false,
      headerSubtitle: "v0.1.2",
      footerText: "Actus 0.1.2",
    },
  },
  shiki: {
    themes: { light: actusLightTheme, dark: actusDarkTheme },
    // Setting `langs` replaces Folio's default allowlist, so keep the defaults and add TOML.
    langs: ["typescript", "javascript", "tsx", "jsx", "bash", "json", "css", "html", "toml"],
    // PowerShell is not a built-in Folio language, so it is registered as a custom one.
    customLangs: [actusTextMateGrammar, ...powershell],
  },
  search: { enabled: true },
  repository: {
    url: "https://github.com/actus-lang/actus",
    branch: "main",
    rootDir: "",
    // The pages live in the website repository, so "View source" points there.
    source: {
      url: "https://github.com/actus-lang/website",
      branch: "main",
      rootDir: "",
    },
  },
  pageActions: {
    ai: [
      {
        name: "ChatGPT",
        url: "https://chatgpt.com/?q={prompt}",
        prompt: "You are my documentation companion. I’m reading ‘{title}’ at {url}. Teach me how to use this page in a practical way: explain the core idea, show an idiomatic example, point out common mistakes, and help debug problems using the documented APIs and conventions.",
      },
      {
        name: "Claude",
        url: "https://claude.ai/new?q={prompt}",
        prompt: "You are my documentation companion. I’m reading ‘{title}’ at {url}. Teach me how to use this page in a practical way: explain the core idea, show an idiomatic example, point out common mistakes, and help debug problems using the documented APIs and conventions.",
      }
    ],
  },
};