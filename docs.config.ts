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
      { title: "Docs", href: "/introduction/" },
      { title: "Install", href: "/getting-started/install/" },
      { title: "Releases", href: "https://github.com/actus-lang/actus/releases" },
    ],
    sidebar: {
      // Explicit list: the folders under docs/ are the categories, and this keeps
      // their titles in sentence case. A new page needs an entry here.
      nav: [
        { title: "Introduction", href: "/introduction", icon: "info" },
        {
          title: "Getting started",
          icon: "rocket",
          href: "/getting-started",
          items: [
            { title: "Install", href: "/getting-started/install" },
            { title: "First program", href: "/getting-started/first-program" },
          ],
        },
        {
          title: "Language basics",
          icon: "book-open",
          href: "/language",
          items: [
            { title: "Variables and values", href: "/language/variables-and-values" },
            { title: "Numbers", href: "/language/numbers" },
            { title: "Conditions and loops", href: "/language/conditions-and-loops" },
            { title: "Verbs", href: "/language/verbs" },
            { title: "Structs, enums and case", href: "/language/structs-enums-and-case" },
            { title: "Ownership roles", href: "/language/ownership-roles" },
            { title: "Errors: Result and Option", href: "/language/errors" },
            { title: "Printing and input/output", href: "/language/printing-and-io" },
          ],
        },
        {
          title: "Interactive labs",
          icon: "sparkles",
          href: "/interactive",
          items: [
            { title: "Sentence & roles", href: "/interactive/sentence-and-roles" },
            { title: "Overflow lab", href: "/interactive/overflow-lab" },
            { title: "Coming from Rust, C, Zig, Go", href: "/interactive/compare" },
          ],
        },
        {
          title: "Error codes",
          icon: "triangle-exclamation-point",
          href: "/errors",
          items: [
            { title: "Lexer & parser", href: "/errors/lexer-parser" },
            { title: "Ownership & types", href: "/errors/ownership-types" },
            { title: "Modules & rules", href: "/errors/modules-rules" },
            { title: "Strict & toolchain", href: "/errors/strict-toolchain" },
          ],
        },
        {
          title: "Tools",
          icon: "wrench",
          href: "/tools",
          items: [
            { title: "Projects and modules", href: "/tools/projects-and-modules" },
            { title: "Packages and the registry", href: "/tools/packages-and-registry" },
            { title: "Testing", href: "/tools/testing" },
            { title: "Everyday commands", href: "/tools/everyday-commands" },
            { title: "Fixing and explaining errors", href: "/tools/fixing-and-explaining-errors" },
            { title: "Editor support", href: "/tools/editor-support" },
            { title: "Using Actus with AI assistants", href: "/tools/using-actus-with-ai-assistants" },
          ],
        },
        {
          title: "VS Code extension",
          icon: "puzzle",
          href: "/vscode",
          items: [
            { title: "Overview and installation", href: "/vscode/overview-and-installation" },
            { title: "The ownership panel", href: "/vscode/ownership-panel" },
            { title: "Tests in VS Code", href: "/vscode/tests-in-vs-code" },
            { title: "Commands, tasks and the status bar", href: "/vscode/commands-tasks-and-status-bar" },
            { title: "Settings reference", href: "/vscode/settings-reference" },
          ],
        },
      ],
      header: true,
      footer: false,
      headerSubtitle: "v0.7.0",
      footerText: "Actus 0.7.0",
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