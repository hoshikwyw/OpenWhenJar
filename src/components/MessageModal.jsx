import { useState, useEffect, useRef } from "react";
import { useSound } from "../hooks/useSound";

export default function MessageModal({ category, onClose }) {
  const { play } = useSound();
  const [messageIndex, setMessageIndex] = useState(() =>
    Math.floor(Math.random() * category.messages.length)
  );
  const [isVisible, setIsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const message = category.messages[messageIndex];

  useEffect(() => {
    requestAnimationFrame(() => setIsVisible(true));
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const handleClose = () => {
    play("close");
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  const handleShuffle = () => {
    play("shuffle");
    let next;
    do {
      next = Math.floor(Math.random() * category.messages.length);
    } while (next === messageIndex && category.messages.length > 1);
    setMessageIndex(next);
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    play("tap");
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
        isVisible ? "bg-plum/40 backdrop-blur-sm" : "bg-transparent"
      }`}
      onClick={handleClose}
    >
      <div
        className={`
          relative w-full max-w-sm sm:max-w-md
          bg-warm-white rounded-3xl
          shadow-2xl border border-blush/30
          overflow-hidden
          transition-all duration-300
          ${isVisible ? "opacity-100 scale-100" : "opacity-0 scale-90"}
        `}
        onClick={(e) => e.stopPropagation()}
        style={{ animation: isVisible ? "slide-up 0.4s ease-out" : "none" }}
      >
        {/* Header band */}
        <div
          className={`${category.color} px-5 py-4 flex items-center justify-between`}
        >
          <div className="flex items-center gap-2">
            <span className="text-2xl">{category.emoji}</span>
            <h3
              className={`font-heading text-lg sm:text-xl ${category.textColor}`}
            >
              {category.label.replace("Open when... ", "")}
            </h3>
          </div>
          <button
            onClick={handleClose}
            className={`${category.textColor} hover:opacity-70 transition-opacity text-xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20`}
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          {/* Photo area */}
          {message.photo && (
            <div className="rounded-2xl overflow-hidden shadow-md">
              <img
                src={message.photo}
                alt="Memory"
                className="w-full h-40 sm:h-48 object-cover"
              />
            </div>
          )}

          {/* Voice note */}
          {message.audio && (
            <div className="flex items-center gap-3 bg-cream rounded-xl p-3">
              <button
                onClick={toggleAudio}
                className="w-10 h-10 rounded-full bg-blush flex items-center justify-center text-white hover:bg-dusty-rose transition-colors shrink-0"
              >
                {isPlaying ? (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <polygon points="5,3 19,12 5,21" />
                  </svg>
                )}
              </button>
              <div className="flex-1">
                <p className="font-body text-xs text-taupe">
                  🎤 Voice note from me
                </p>
                <div className="flex gap-0.5 mt-1">
                  {[...Array(20)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1 rounded-full bg-blush/60"
                      style={{
                        height: `${8 + Math.random() * 16}px`,
                        opacity: isPlaying ? 1 : 0.5,
                        transition: "opacity 0.3s",
                      }}
                    />
                  ))}
                </div>
              </div>
              <audio
                ref={audioRef}
                src={message.audio}
                onEnded={() => setIsPlaying(false)}
              />
            </div>
          )}

          {/* Main message - handwritten style */}
          <div className="bg-cream/70 rounded-2xl p-4 sm:p-5 border border-gold/20">
            <p className="font-note text-base sm:text-lg text-plum leading-relaxed">
              {message.text}
            </p>
          </div>

          {/* Post-it note */}
          {message.note && (
            <div
              className="relative bg-peach/60 rounded-lg p-3 sm:p-4 shadow-sm ml-4"
              style={{ transform: "rotate(-1deg)" }}
            >
              <div className="absolute -top-2 left-6 w-8 h-3 bg-gold/30 rounded-sm" />
              <p className="font-note text-sm text-plum/80 italic">
                — {message.note}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-blush/20 flex items-center justify-between bg-soft-pink/30">
          <button
            onClick={handleShuffle}
            className="flex items-center gap-2 text-taupe hover:text-plum transition-colors font-body text-sm"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <polyline points="16 3 21 3 21 8" />
              <line x1="4" y1="20" x2="21" y2="3" />
              <polyline points="21 16 21 21 16 21" />
              <line x1="15" y1="15" x2="21" y2="21" />
              <line x1="4" y1="4" x2="9" y2="9" />
            </svg>
            Another message
          </button>
          <span className="text-xs text-taupe/60 font-body">
            {messageIndex + 1} of {category.messages.length}
          </span>
        </div>
      </div>
    </div>
  );
}
