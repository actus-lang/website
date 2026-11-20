import { createEffect, Show, type Component, type JSX } from "solid-js";
import { DocsBreadcrumbs } from "../content/breadcrumbs";
import { DocsPager } from "../content/pager";
import type { BreadcrumbItemData } from "@nikala-ui/folio";

export interface DocsLandingBodyProps {
  breadcrumbs?: BreadcrumbItemData[];
  showBreadcrumbs: boolean;
  showPager: boolean;
  prev?: { title: string; href: string };
  next?: { title: string; href: string };
  children?: JSX.Element;
}

const LANDING_TITLE = "Actus — systems programming with explicit ownership";

export const DocsLandingBody: Component<DocsLandingBodyProps> = (props) => {
  createEffect(() => {
    if (typeof document !== "undefined") {
      document.title = LANDING_TITLE;
    }
  });

  return (
    <div class="w-full min-w-0 max-w-none flex-1">
      <article class="actus-landing-shell min-w-0 py-12 lg:py-20">
        <Show when={props.showBreadcrumbs && props.breadcrumbs && props.breadcrumbs.length > 0}>
          <DocsBreadcrumbs items={props.breadcrumbs!} class="mb-6" />
        </Show>
        <div class="w-full min-w-0 max-w-none" data-docs-page-content>
          {props.children}
        </div>
        <Show when={props.showPager && (props.prev || props.next)}>
          <DocsPager prev={props.prev} next={props.next} />
        </Show>
      </article>
    </div>
  );
};
