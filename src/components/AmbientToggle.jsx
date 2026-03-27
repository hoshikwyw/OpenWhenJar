import { useState, useRef, useEffect } from "react";

const SOUNDS = [
  { id: "rain", label: "Rain", icon: "🌧️" },
  { id: "ocean", label: "Ocean", icon: "🌊" },
  { id: "lofi", label: "Lofi", icon: "🎵" },
  { id: "lullaby", label: "Lullaby", icon: "🌙" },
  { id: "fire", label: "Fire", icon: "🔥" },
  { id: "birds", label: "Birds", icon: "🐦" },
  { id: "chimes", label: "Chimes", icon: "🎐" },
];

function createAmbientSound(audioContext, type) {
  const masterGain = audioContext.createGain();
  masterGain.gain.value = 0.08;
  masterGain.connect(audioContext.destination);

  if (type === "rain") {
    const bufferSize = 2 * audioContext.sampleRate;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5;
    }
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = audioContext.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = 800;
    source.connect(filter);
    filter.connect(masterGain);
    source.start();
    return { source, gainNode: masterGain };
  }

  if (type === "fire") {
    const bufferSize = 2 * audioContext.sampleRate;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.005 * white) / 1.005;
      lastOut = data[i];
      data[i] *= 5;
    }
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 400;
    source.connect(filter);
    filter.connect(masterGain);
    source.start();
    return { source, gainNode: masterGain };
  }

  if (type === "ocean") {
    // Layered ocean: slow-modulated brown noise for waves
    const bufferSize = 4 * audioContext.sampleRate;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.01 * white) / 1.01;
      lastOut = data[i];
      data[i] *= 4;
      // Wave envelope: slow crescendo/decrescendo
      const wave = Math.sin((i / audioContext.sampleRate) * 0.15 * Math.PI * 2);
      data[i] *= 0.5 + 0.5 * wave;
    }
    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 600;
    source.connect(filter);
    filter.connect(masterGain);
    masterGain.gain.value = 0.1;
    source.start();
    return { source, gainNode: masterGain };
  }

  if (type === "birds") {
    // Chirpy oscillators that trigger randomly
    const sources = [];
    const scheduleChirp = () => {
      const osc = audioContext.createOscillator();
      const chirpGain = audioContext.createGain();
      osc.type = "sine";
      const baseFreq = 1800 + Math.random() * 2400;
      osc.frequency.setValueAtTime(baseFreq, audioContext.currentTime);
      osc.frequency.linearRampToValueAtTime(baseFreq + 400 + Math.random() * 600, audioContext.currentTime + 0.08);
      osc.frequency.linearRampToValueAtTime(baseFreq - 200, audioContext.currentTime + 0.15);
      chirpGain.gain.setValueAtTime(0, audioContext.currentTime);
      chirpGain.gain.linearRampToValueAtTime(0.03, audioContext.currentTime + 0.02);
      chirpGain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.18);
      osc.connect(chirpGain);
      chirpGain.connect(masterGain);
      osc.start();
      osc.stop(audioContext.currentTime + 0.2);
    };
    masterGain.gain.value = 0.12;
    // Repeat chirps
    const chirpInterval = setInterval(() => {
      if (Math.random() > 0.3) scheduleChirp();
      if (Math.random() > 0.6) setTimeout(scheduleChirp, 100 + Math.random() * 200);
    }, 600 + Math.random() * 800);
    sources.push({ stop: () => clearInterval(chirpInterval) });
    return { source: sources, gainNode: masterGain };
  }

  if (type === "chimes") {
    // Wind chimes: random pentatonic bell tones
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
    const sources = [];
    const scheduleChime = () => {
      const freq = notes[Math.floor(Math.random() * notes.length)];
      const osc = audioContext.createOscillator();
      const chimeGain = audioContext.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      chimeGain.gain.setValueAtTime(0.04, audioContext.currentTime);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 2);
      osc.connect(chimeGain);
      chimeGain.connect(masterGain);
      osc.start();
      osc.stop(audioContext.currentTime + 2.1);
    };
    masterGain.gain.value = 0.1;
    const chimeInterval = setInterval(() => {
      scheduleChime();
      if (Math.random() > 0.5) setTimeout(scheduleChime, 200 + Math.random() * 400);
    }, 1200 + Math.random() * 2000);
    sources.push({ stop: () => clearInterval(chimeInterval) });
    return { source: sources, gainNode: masterGain };
  }

  if (type === "lullaby") {
    // Gentle music box melody (Twinkle Twinkle)
    const melody = [
      261.63, 261.63, 392, 392, 440, 440, 392, 0,
      349.23, 349.23, 329.63, 329.63, 293.66, 293.66, 261.63, 0,
      392, 392, 349.23, 349.23, 329.63, 329.63, 293.66, 0,
      392, 392, 349.23, 349.23, 329.63, 329.63, 293.66, 0,
      261.63, 261.63, 392, 392, 440, 440, 392, 0,
      349.23, 349.23, 329.63, 329.63, 293.66, 293.66, 261.63, 0,
    ];
    const sources = [];
    let noteIndex = 0;
    const tempo = 320; // ms per note

    const playNote = () => {
      const freq = melody[noteIndex % melody.length];
      noteIndex++;
      if (freq === 0) return;

      const osc = audioContext.createOscillator();
      const noteGain = audioContext.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;

      // Music box: add harmonic
      const osc2 = audioContext.createOscillator();
      osc2.type = "sine";
      osc2.frequency.value = freq * 3;
      const harmGain = audioContext.createGain();
      harmGain.gain.value = 0.008;

      noteGain.gain.setValueAtTime(0.035, audioContext.currentTime);
      noteGain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.6);

      osc.connect(noteGain);
      osc2.connect(harmGain);
      harmGain.connect(noteGain);
      noteGain.connect(masterGain);
      osc.start();
      osc2.start();
      osc.stop(audioContext.currentTime + 0.65);
      osc2.stop(audioContext.currentTime + 0.65);
    };

    masterGain.gain.value = 0.12;
    const melodyInterval = setInterval(playNote, tempo);
    playNote();
    sources.push({ stop: () => clearInterval(melodyInterval) });
    return { source: sources, gainNode: masterGain };
  }

  // Default: lofi chord pad
  const chords = [
    [261.63, 329.63, 392],   // C maj
    [220, 277.18, 329.63],    // A min
    [349.23, 440, 523.25],    // F maj
    [293.66, 369.99, 440],    // D min
  ];
  let chordIndex = 0;
  const sources = [];
  masterGain.gain.value = 0.06;

  const playChord = () => {
    const chord = chords[chordIndex % chords.length];
    chordIndex++;
    chord.forEach((freq) => {
      const osc = audioContext.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      const chordGain = audioContext.createGain();
      chordGain.gain.setValueAtTime(0.025, audioContext.currentTime);
      chordGain.gain.linearRampToValueAtTime(0.02, audioContext.currentTime + 1);
      chordGain.gain.linearRampToValueAtTime(0.001, audioContext.currentTime + 3.8);
      osc.connect(chordGain);
      chordGain.connect(masterGain);
      osc.start();
      osc.stop(audioContext.currentTime + 4);
    });
  };

  playChord();
  const lofiInterval = setInterval(playChord, 4000);
  sources.push({ stop: () => clearInterval(lofiInterval) });
  return { source: sources, gainNode: masterGain };
}

export default function AmbientToggle() {
  const [active, setActive] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const audioCtxRef = useRef(null);
  const soundRef = useRef(null);

  const stopSound = () => {
    if (soundRef.current) {
      const { source, gainNode } = soundRef.current;
      gainNode.gain.linearRampToValueAtTime(0, audioCtxRef.current.currentTime + 0.5);
      setTimeout(() => {
        if (Array.isArray(source)) {
          source.forEach((s) => s.stop());
        } else {
          source.stop();
        }
      }, 600);
      soundRef.current = null;
    }
  };

  const playSound = (type) => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    stopSound();
    soundRef.current = createAmbientSound(audioCtxRef.current, type);
  };

  const toggleSound = (soundId) => {
    if (active === soundId) {
      stopSound();
      setActive(null);
    } else {
      playSound(soundId);
      setActive(soundId);
    }
  };

  useEffect(() => {
    return () => stopSound();
  }, []);

  return (
    <div className="fixed top-4 right-4 z-40">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-11 h-11 rounded-full
          ${active ? "bg-blush text-white" : "bg-white/80 text-taupe"}
          backdrop-blur-sm shadow-md
          flex items-center justify-center
          hover:scale-110 active:scale-95
          transition-all duration-200
          border border-blush/20
        `}
        title="Ambient sounds"
      >
        <span
          className={active ? "inline-block animate-[note-dance_1.2s_ease-in-out_infinite]" : ""}
          style={{ fontSize: "18px" }}
        >
          {active ? "♪" : "♫"}
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-13 bg-white/90 backdrop-blur-md rounded-2xl shadow-lg border border-blush/20 p-2 flex flex-col gap-1 animate-[slide-up_0.2s_ease-out] min-w-[140px]">
          {SOUNDS.map((sound, i) => (
            <button
              key={sound.id}
              onClick={() => toggleSound(sound.id)}
              className={`
                flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-body
                transition-all duration-200
                ${
                  active === sound.id
                    ? "bg-blush/20 text-plum"
                    : "text-taupe hover:bg-cream"
                }
              `}
              style={{ animation: `slide-up 0.15s ease-out ${i * 0.04}s both` }}
            >
              <span className={active === sound.id ? "animate-bounce" : ""}>{sound.icon}</span>
              <span>{sound.label}</span>
              {active === sound.id && (
                <span className="ml-auto text-xs text-blush animate-pulse">●</span>
              )}
            </button>
          ))}
          {active && (
            <button
              onClick={() => {
                stopSound();
                setActive(null);
              }}
              className="text-xs text-taupe hover:text-plum px-3 py-1.5 font-body border-t border-blush/10 mt-1"
            >
              Stop all
            </button>
          )}
        </div>
      )}
    </div>
  );
}
