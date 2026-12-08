import { createEffect, createSignal, onCleanup, type Accessor } from "solid-js";

export interface CornerAnchorBounds {
  visible: () => boolean;
  x: () => number;
  y: () => number;
}

/**
 * Tracks the exact intersection point where the left sidebar's right border
 * meets the top navbar's bottom border. Hidden on mobile when the sidebar is closed.
 */
export function useCornerAnchor(
  getAnchor: () => HTMLElement | undefined,
  routeKey: Accessor<string | undefined>,
): CornerAnchorBounds {
  const [visible, setVisible] = createSignal(false);
  const [x, setX] = createSignal(0);
  const [y, setY] = createSignal(56);

  createEffect(() => {
    void routeKey();

    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const anchor = getAnchor();
      const article = anchor?.closest("article");
      const inset = article?.closest("main")?.parentElement;
      if (!inset) {
        setVisible(false);
        return;
      }

      const insetLeft = Math.round(inset.getBoundingClientRect().left);
      // Only show when the desktop sidebar is docked on the left
      if (insetLeft < 40) {
        setVisible(false);
        return;
      }

      const header = document.querySelector("header");
      const navbarBottom = header
        ? Math.round(header.getBoundingClientRect().bottom)
        : 56;

      setX(insetLeft - 2);
      setY(navbarBottom + 2);
      setVisible(true);
    };

    const schedule = () => {
      if (rafId === 0) {
        rafId = requestAnimationFrame(measure);
      }
    };

    schedule();
    const timer = window.setTimeout(schedule, 150);

    const anchor = getAnchor();
    const inset = anchor?.closest("article")?.closest("main")?.parentElement;
    const header = document.querySelector("header");

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(schedule)
        : undefined;
    if (inset) resizeObserver?.observe(inset);
    if (header) resizeObserver?.observe(header);

    window.addEventListener("resize", schedule, { passive: true });
    onCleanup(() => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
      resizeObserver?.disconnect();
      window.removeEventListener("resize", schedule);
    });
  });

  return { visible, x, y };
}
