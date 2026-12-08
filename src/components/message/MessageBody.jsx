import { useState } from "react";
import { assetUrl } from "@/lib/assetUrl";
import { warnMissing } from "@/lib/warnMissing";
import BurmeseText from "@/components/ui/BurmeseText";
import VoiceNote from "./VoiceNote";

/**
 * Height of one ruled line on the letter; the text's line-height matches it.
 * In em, so it follows the letter's text size: 1.75x gives the marks Burmese
 * stacks above and below room between lines. (A fixed 1.65rem suited the
 * phone's 15px text but was only 1.47x the 18px desktop text: cramped.)
 */
const RULE = "1.75em";
const RULE_COLOR = "rgba(212, 165, 116, 0.14)";

/**
 * Faint ruled lines so the letter reads as notepaper. The pattern repeats
 * every RULE exactly, with the rule as the last pixel, and is painted on the
 * paragraph itself — so each line of text sits on its own rule, however long
 * the letter runs.
 */
const RULED_TEXT = {
  lineHeight: RULE,
  backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent calc(${RULE} - 1px), ${RULE_COLOR} calc(${RULE} - 1px), ${RULE_COLOR} ${RULE})`,
};

/**
 * A printed snapshot: white border, deeper at the bottom like an instant
 * photo, taped in at a slight tilt the opposite way to the sticky note.
 *
 * If the image will not load (a mistyped path in messages.js, say), the print
 * is left out rather than showing the browser's broken-image icon, and the
 * dev server says which path failed. The message body is keyed per message,
 * so each photo gets a fresh try.
 */
function Photo({ src }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  const handleError = () => {
    warnMissing("Photo", src);
    setFailed(true);
  };

  return (
    <figure className="relative mx-3 mt-2 rounded-md bg-white p-2 pb-5 sm:p-2.5 sm:pb-6 shadow-lift forced-colors:border" style={{ transform: "rotate(1deg)" }}>
      {/* Strip of tape holding the print on */}
      <span
        aria-hidden="true"
        className="absolute -top-2 right-8 z-10 w-10 h-3.5 rounded-xs bg-gold/25 border-x border-gold/20 forced-colors:hidden"
        style={{ transform: "rotate(4deg)" }}
      />
      <img
        src={assetUrl(src)}
        alt="ခိုင်တို့ရဲ့ အမှတ်တရ"
        loading="lazy"
        onError={handleError}
        /* Height follows the screen's height too, so on a landscape phone
           the print leaves room for the letter below it */
        className="block w-full h-[clamp(7rem,28svh,10rem)] sm:h-[clamp(7rem,28svh,13rem)] rounded-xs object-cover bg-peach/40"
      />
    </figure>
  );
}

/* Letters keep the line breaks they were written with (
 in messages.js),
   and a long link or word wraps instead of running off the paper. "Pretty"
   wrapping keeps a last word such as ပဲ။ from sitting alone on its line. */
const WRITTEN_TEXT = "whitespace-pre-line wrap-anywhere text-pretty";

function Letter({ text }) {
  return (
    <div className="relative rounded-2xl border border-gold/25 bg-cream/70 p-4 sm:p-5 shadow-soft">
      <p className={`font-note text-fluid-body text-plum ${WRITTEN_TEXT}`} style={RULED_TEXT}>
        <BurmeseText text={text} />
      </p>
    </div>
  );
}

/**
 * A post-it taped on at a slight angle.
 *
 * In high contrast mode (Windows) backgrounds are dropped: the note and the
 * photo print get an outline there so they still read as paper, and the
 * tape, which drew as two stray lines, is hidden.
 */
function StickyNote({ text }) {
  return (
    <div className="relative ml-4 mr-1 rounded-lg bg-peach/70 p-3 sm:p-4 shadow-soft forced-colors:border" style={{ transform: "rotate(-1.2deg)" }}>
      {/* Strip of tape holding the note on */}
      <span
        aria-hidden="true"
        className="absolute -top-2 left-6 w-9 h-3.5 rounded-xs bg-gold/25 border-x border-gold/20 forced-colors:hidden"
        style={{ transform: "rotate(-3deg)" }}
      />
      {/* Upright with room between lines: Burmese has no italics (the
          browser would only fake a slant), and its stacked marks need the
          height */}
      <p className={`font-note text-sm sm:text-base leading-relaxed text-plum ${WRITTEN_TEXT}`}>— <BurmeseText text={text} /></p>
    </div>
  );
}

/**
 * Everything one message holds: an optional photo and voice note, the letter
 * itself, and an optional sticky note. Any of them may be left out.
 */
export default function MessageBody({ message }) {
  return (
    <>
      {message.photo && <Photo src={message.photo} />}
      {message.audio && <VoiceNote src={message.audio} />}
      {message.text && <Letter text={message.text} />}
      {message.note && <StickyNote text={message.note} />}
    </>
  );
}
