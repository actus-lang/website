import { createI18nPlugin } from "./src/plugins/i18n/index.ts";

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
      { title: "GitHub", href: "https://github.com/actus-lang/actus" },
    ],
    sidebar: {
      nav: "auto",
      header: true,
      footer: false,
      headerSubtitle: "v0.1.0",
      footerText: "Actus 0.1.0",
    },
  },
  search: { enabled: true },
};