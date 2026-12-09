import { useCallback, useEffect, useRef, useState } from "react";
import { useCloseOnBack } from "@/hooks/useCloseOnBack";
import { useModalA11y } from "@/hooks/useModalA11y";
import { useSound } from "@/hooks/useSound";
import { useTimers } from "@/hooks/useTimers";
import { ShuffleIcon } from "@/components/ui/icons";
import PhraseText from "@/components/ui/PhraseText";
import { completesMood, markRead, pickLetter } from "@/lib/readLetters";
import BurmeseText from "@/components/ui/BurmeseText";
import LetterHearts from "./LetterHearts";
import MessageBody from "./MessageBody";

const CLOSE_ANIMATION_MS = 300;

/** Under the letter that completes a mood: the last one she had not seen. */
const ALL_READ_NOTE = "မမ ဒီထဲက စာတွေ အားလုံး ဖတ်ပြီးသွားပြီ ✨ ဒါပေမဲ့ ခိုင့်အချစ်ကတော့ ဘယ်တော့မှ မကုန်ဘူးနော် 💕";

/** A letter to show, and whether it is the one that completes the mood
 *  (decided as it is picked: once it is marked read, it no longer would). */
function nextLetter(mood, current) {
  const index = pickLetter(mood, current);
  return { index, completesMood: completesMood(mood, index) };
}

export default function MessageModal({ category, onClose }) {
  const { messages } = category;
  const canShuffle = messages.length > 1;

  // Letters she has not read yet come first (see lib/readLetters).
  const [letter, setLetter] = useState(() => nextLetter(category));
  const messageIndex = letter.index;
  const [isVisible, setIsVisible] = useState(false);
  // Only after a shuffle: when the letter first opens, the screen reader
  // reads it from the dialog itself.
  const [hasShuffled, setHasShuffled] = useState(false);

  const dialogRef = useRef(null);
  const contentRef = useRef(null);
  const isClosingRef = useRef(false);
  const { setTimer } = useTimers();
  const { play } = useSound();

  const titleId = `mood-${category.id}-title`;

  useEffect(() => markRead(category, messageIndex), [category, messageIndex]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleClose = useCallback(() => {
    // Guard against double-dismissal (Escape while the backdrop click lands).
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    play("close");
    setIsVisible(false);
    // Let the exit transition finish before unmounting.
    setTimer(onClose, CLOSE_ANIMATION_MS);
  }, [onClose, play, setTimer]);

  // Back closes the letter instead of leaving the site; every other way of
  // closing goes through `dismiss`, which tidies that history entry away.
  const dismiss = useCloseOnBack(handleClose);
  useModalA11y(dialogRef, dismiss, contentRef);

  const handleShuffle = () => {
    if (!canShuffle) return;
    play("shuffle");
    setLetter((current) => nextLetter(category, current.index));
    setHasShuffled(true);
    // The next letter starts at its top, not wherever the last one was scrolled to
    contentRef.current?.scrollTo({ top: 0 });
  };

  const message = messages[messageIndex];

  return (
    <div
      className="
        fixed inset-0 z-50 flex items-center justify-center p-4 cramped:p-[8px]
        pt-[max(1rem,env(safe-area-inset-top))]
        pb-[max(1rem,env(safe-area-inset-bottom))]
        cramped:pt-[max(8px,env(safe-area-inset-top))]
        cramped:pb-[max(8px,env(safe-area-inset-bottom))]
      "
      onClick={dismiss}
    >
      {/*
        With very large text on a narrow phone (cramped), the margins and
        padding of the letter keep px sizes: grown with the text they left
        the title four lines tall and little room for the letter itself.

        Backdrop is its own layer so only its opacity animates. Transitioning
        the blur radius itself re-blurs the whole screen every frame and makes
        the page behind appear to warp.
      */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-plum/40 backdrop-blur-sm transition-opacity duration-300 ease-smooth ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        /*
          Entrance is the transition alone. It previously also ran a `slide-up`
          keyframe, and an animation and a transition both driving `transform`
          fight each other — the animation wins while it runs, then hands back
          mid-flight.
        */
        className={`
          relative flex flex-col w-full max-w-sm sm:max-w-md lg:max-w-lg
          [--focus-color:var(--color-plum)]
          max-h-[90dvh]
          bg-warm-white rounded-3xl
          shadow-2xl border border-blush/30
          overflow-hidden focus:outline-none
          transition-[opacity,transform] duration-300 ease-smooth
          ${isVisible ? "opacity-100" : "opacity-0 motion-safe:scale-95 motion-safe:translate-y-4"}
        `}
      >
        {/* Header */}
        <div className={`${category.color} relative shrink-0 px-5 py-3 sm:py-4 cramped:px-[16px] cramped:py-[12px] flex items-center justify-between gap-3`}>
          {/* Light from above, matching the mood cards */}
          <span aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-white/30 to-transparent" />

          <div className="relative flex items-center gap-2.5 min-w-0">
            {/* With very large text the emoji moves up beside "Open when…" and
                the close button to the corner (below), giving the title the
                whole width instead of a narrow column */}
            <span className="text-2xl sm:text-3xl shrink-0 drop-shadow-sm forced-colors:drop-shadow-none cramped:hidden" aria-hidden="true">
              {category.emoji}
            </span>
            {/* "Open when…" lead-in, so the title reads as the full sentence.
                Snug, not tight: Burmese marks above and below its letters
                touched between the lead-in and the title, and between the
                title's two lines on a phone */}
            <h3 id={titleId} className={`flex flex-col min-w-0 leading-snug ${category.textColor}`}>
              {/* No letter-spacing: it pulls Burmese syllables apart */}
              <span className="font-body text-[0.8125rem] sm:text-sm opacity-80 cramped:pr-[44px]">
                <span className="hidden cramped:inline" aria-hidden="true">
                  {category.emoji}{" "}
                </span>
                ဖွင့်ဖတ်ရန်…
              </span>
              {/* leading-normal after the size: text-xl brings its own 1.4, too
                  tight for Burmese when the title wraps */}
              <span className="font-heading text-xl sm:text-2xl leading-normal text-balance">
                <PhraseText text={category.label} />
              </span>
            </h3>
          </div>
          {/* Ring follows the text colour: the header background changes per mood */}
          <button
            type="button"
            onClick={dismiss}
            aria-label="စာကို ပိတ်ရန်"
            className={`${category.textColor} relative cramped:absolute cramped:top-1 cramped:right-1 shrink-0 w-10 h-10 pointer-coarse:size-11 cramped:size-[44px] cramped:text-base flex items-center justify-center rounded-full text-xl font-bold leading-none transition-[transform,background-color] hover:bg-white/30 active:scale-90 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-current`}
          >
            ×
          </button>
        </div>

        {/* Content */}
        {/* min-h-0 lets this shrink inside the flex column instead of forcing
            the footer off the bottom of short screens.
            Focus starts here, so the arrow keys, Page Down and Space scroll a
            long letter at once (from the dialog itself they did nothing). The
            ring is inset: the dialog clips anything outside its edges. */}
        <div
          ref={contentRef}
          tabIndex={0}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-6 cramped:p-[12px] space-y-4 focus-ring focus-visible:ring-inset"
        >
          {/* Keyed so each message starts fresh — a playing voice note stops on shuffle */}
          <MessageBody key={messageIndex} message={message} />
          {/* Once only, the first time she reaches the end of this mood */}
          {letter.completesMood && (
            <p className="pt-1 text-center font-note text-sm sm:text-base leading-relaxed text-plum text-balance animate-fade-up">
              <BurmeseText text={ALL_READ_NOTE} />
            </p>
          )}
        </div>

        {/* A new note appears without anything else changing, so a screen
            reader would say nothing; this reads it out. Not a live region on
            the note itself — the voice note's ticking timer would chatter. */}
        <p role="status" className="sr-only">
          {hasShuffled &&
            [
              message.photo && "ဓာတ်ပုံ ပါတယ်။",
              message.audio && "အသံစာ ပါတယ်။",
              message.text,
              message.note,
              letter.completesMood && ALL_READ_NOTE,
            ]
              .filter(Boolean)
              .join(" ")}
        </p>

        {/* Footer: only when there is another message to show. With a single
            message it held a button that could never work, and "1 of 1".
            With very large text the hearts wrap onto a line of their own,
            rather than squeezing the button's words and running off the edge. */}
        {canShuffle && (
          <div className="shrink-0 px-4 sm:px-5 cramped:px-[16px] py-3 cramped:py-[10px] border-t border-blush/20 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 bg-soft-pink/30">
            {/* On touch screens the tap area grows to 44px into the footer's own
                padding (the negative margins), so the footer stays the same height.
                Not with very large text: the button is taller than 44px anyway,
                and reaching above the footer put its top line under the photo */}
            <button
              type="button"
              onClick={handleShuffle}
              className="flex items-center gap-2 leading-normal pointer-coarse:min-h-11 pointer-coarse:-my-3 cramped:pointer-coarse:my-0 pointer-coarse:-mx-2 pointer-coarse:px-2 font-body text-sm text-ink-soft transition-colors hover:text-plum focus-ring rounded"
            >
              <ShuffleIcon />
              နောက်တစ်စောင်
            </button>
            <LetterHearts mood={category} current={messageIndex} />
          </div>
        )}
      </div>
    </div>
  );
}
