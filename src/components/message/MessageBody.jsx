import VoiceNote from "./VoiceNote";

/** Height of one ruled line on the letter; the text's line-height matches it. */
const RULE = "1.65rem";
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

function Photo({ src }) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-md">
      <img src={src} alt="A memory of us" loading="lazy" className="w-full h-40 sm:h-48 object-cover" />
    </div>
  );
}

function Letter({ text }) {
  return (
    <div className="relative rounded-2xl border border-gold/25 bg-cream/70 p-4 sm:p-5 shadow-soft">
      <p className="font-note text-fluid-body text-plum" style={RULED_TEXT}>
        {text}
      </p>
    </div>
  );
}

/** A post-it taped on at a slight angle. */
function StickyNote({ text }) {
  return (
    <div className="relative ml-4 mr-1 rounded-lg bg-peach/70 p-3 sm:p-4 shadow-soft" style={{ transform: "rotate(-1.2deg)" }}>
      {/* Strip of tape holding the note on */}
      <span
        aria-hidden="true"
        className="absolute -top-2 left-6 w-9 h-3.5 rounded-xs bg-gold/25 border-x border-gold/20"
        style={{ transform: "rotate(-3deg)" }}
      />
      <p className="font-note text-sm sm:text-base italic text-plum/80">— {text}</p>
    </div>
  );
}

/**
 * Everything one message holds: an optional photo and voice note, the letter
 * itself, and an optional sticky note.
 */
export default function MessageBody({ message }) {
  return (
    <>
      {message.photo && <Photo src={message.photo} />}
      {message.audio && <VoiceNote src={message.audio} />}
      <Letter text={message.text} />
      {message.note && <StickyNote text={message.note} />}
    </>
  );
}
