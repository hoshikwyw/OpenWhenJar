import { useEffect, useState } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

/**
 * Standard modal dialog behaviour: locks background scrolling, moves focus
 * into the dialog, keeps Tab inside it, closes on Escape, and restores focus
 * to whatever opened it.
 *
 * @param {React.RefObject<HTMLElement>} containerRef The dialog element.
 * @param {() => void} onDismiss Must be referentially stable (useCallback).
 */
export function useModalA11y(containerRef, onDismiss) {
  // Noted while the modal first renders, before the page behind it goes
  // inert: by the time effects run, that has already taken focus away from
  // the button that opened it.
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
    const widthBefore = documentElement.clientWidth;
    body.style.overflow = "hidden";
    const shift = documentElement.clientWidth - widthBefore;

    if (shift > 0) {
      const currentPadding = parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${currentPadding + shift}px`;
      // Fixed elements sit outside the body box, so they need their own nudge.
      documentElement.style.setProperty("--scrollbar-shift", `${shift}px`);
    }

    container?.focus({ preventScroll: true });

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
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      documentElement.style.removeProperty("--scrollbar-shift");
      opener?.focus?.({ preventScroll: true });
    };
  }, [containerRef, onDismiss, opener]);
}
