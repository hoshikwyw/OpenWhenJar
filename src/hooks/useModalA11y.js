import { useEffect, useState } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

/** Long enough for the dialog's entrance transition to finish. */
const INERT_DELAY_MS = 400;

/**
 * Standard modal dialog behaviour: locks background scrolling, moves focus
 * into the dialog, keeps Tab inside it, makes the page behind it inert,
 * closes on Escape, and restores focus to whatever opened it.
 *
 * @param {React.RefObject<HTMLElement>} containerRef The dialog element. Its
 *   parent is the modal's overlay; everything beside that overlay is the page.
 * @param {() => void} onDismiss Must be referentially stable (useCallback).
 * @param {React.RefObject<HTMLElement>} [initialFocusRef] Where focus starts,
 *   inside the dialog; the dialog itself if left out.
 */
export function useModalA11y(containerRef, onDismiss, initialFocusRef) {
  // Noted while the modal first renders, before anything moves focus.
  const [opener] = useState(() => document.activeElement);

  useEffect(() => {
    const container = containerRef.current;
    const { body, documentElement } = document;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;

    // Hiding overflow removes the scrollbar, which widens the page and makes
    // everything behind the modal jump sideways. Measure whether that actually
    // happened and pad the width back.
    //
    // Self-correcting on purpose: where `scrollbar-gutter: stable` or overlay
    // scrollbars already hold the space, `shift` is 0 and nothing is added —
    // padding unconditionally would push the page the *other* way.
    //
    // Only measured where the gutter is not supported: each read forces the
    // browser to lay out the whole page, new modal included, there and then —
    // on a slow phone half a second of the letter opening. Where it is
    // supported (styles/base.css sets it) the answer is always 0.
    const measure = !CSS.supports("scrollbar-gutter: stable");
    const widthBefore = measure ? documentElement.clientWidth : 0;
    body.style.overflow = "hidden";
    const shift = measure ? documentElement.clientWidth - widthBefore : 0;

    if (shift > 0) {
      const currentPadding = parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + shift}px`;
      // Fixed elements sit outside the body box, so they need their own nudge.
      documentElement.style.setProperty("--scrollbar-shift", `${shift}px`);
    }

    (initialFocusRef?.current ?? container)?.focus({ preventScroll: true });

    // The page behind goes inert: out of reach of the keyboard and of a screen
    // reader's swipe, which aria-modal alone does not stop everywhere. Once
    // the dialog has settled, not as it opens: making the whole page inert
    // restyles all of it, and on a slow phone that stalled the opening by a
    // third of a second. Until then the focus trap below and aria-modal hold.
    const overlay = container?.parentElement;
    const page = [...(overlay?.parentElement?.children ?? [])].filter(
      (element) => element !== overlay && !element.inert,
    );
    const inertTimer = setTimeout(() => {
      for (const element of page) element.inert = true;
    }, INERT_DELAY_MS);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onDismiss();
        return;
      }

      if (event.key !== "Tab" || !container) return;

      const focusable = container.querySelectorAll(FOCUSABLE_SELECTOR);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      // Wrap focus around instead of letting it escape to the page behind.
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      clearTimeout(inertTimer);
      for (const element of page) element.inert = false;
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      documentElement.style.removeProperty("--scrollbar-shift");
      opener?.focus?.({ preventScroll: true });
    };
  }, [containerRef, onDismiss, opener, initialFocusRef]);
}
