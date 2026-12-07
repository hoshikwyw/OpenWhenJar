# Open When... Jar

A digital "Open When" letter jar for your long-distance partner. Tap the jar, pick a mood, and read a heartfelt message written just for them. Built with React, Tailwind CSS, and a lot of love.

## Features

- **Interactive jar** - Tap to open with lid animation, confetti burst, and glowing pulse
- **10 mood categories** - "Open when you need a hug", "...you're feeling sad", "...you need a laugh", and more
- **Multiple messages per mood** - Shuffle through different messages each time
- **Photo & voice note support** - Attach photos and audio recordings to any message
- **Ambient sounds** - 7 built-in sounds: Rain, Ocean Waves, Lofi Chords, Lullaby (music box), Fireplace, Bird Song, and Wind Chimes
- **Interactive sound effects** - Every tap responds: the jar opens with a sparkle arpeggio, mood cards pop, pages riffle when you shuffle. All synthesised in-browser, with a mute switch that remembers your choice
- **"I Was Here" heart ping** - Send a notification to your partner via Discord webhook
- **Countdown timer** - Live countdown to your next date or anniversary
- **Time-based greetings** - Morning, afternoon, evening, and late-night messages
- **Floating particles** - Hearts, butterflies, sparkles, and bubbles drift across the background
- **Cute animations** - Shimmer text, bouncy cards, breathing glow, staggered entrances
- **Mobile-first** - Fluid type and layout from small phones to desktop, including landscape and notched screens
- **Accessible** - Full keyboard support, screen-reader labelling, and it respects "reduce motion"

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Customize It

All personalization lives in a single file: **`src/data/messages.js`**

### Set her name

```js
export const PARTNER_NAME = "Babe";
```

### Set your countdown date

```js
export const COUNTDOWN_DATE = "2025-08-14";
export const COUNTDOWN_LABEL = "until our next adventure";
```

### Add your own messages

Each category has a `messages` array. Add as many as you want:

```js
{
  text: "Your heartfelt message here...",
  photo: "/photos/your-photo.jpg",   // optional
  audio: "/audio/your-voice.mp3",    // optional
  note: "A little post-it note",     // optional
}
```

### Add a new mood

Add an entry to `categories`. The `label` finishes the sentence "Open when...":

```js
{
  id: "proud",
  label: "you did something amazing",
  emoji: "🏆",
  color: "bg-peach",           // Tailwind classes for the card
  textColor: "text-plum",
  borderColor: "border-peach",
  glowColor: "rgba(255, 224, 204, 0.6)",
  messages: [{ text: "I knew you could do it!" }],
}
```

### Add photos and voice notes

1. Create `public/photos/` and place images there
2. Create `public/audio/` and place audio files there
3. Reference them in your messages as `/photos/filename.jpg` and `/audio/filename.mp3`

### Set up the heart ping (optional)

To get a Discord notification when she opens the jar:

1. Go to your Discord server
2. Channel Settings > Integrations > Webhooks
3. Create a webhook and copy the URL
4. Paste it in `messages.js`:

```js
export const WEBHOOK_URL = "https://discord.com/api/webhooks/...";
```

## Deploy

Build for production:

```bash
npm run build
```

The `dist/` folder is ready to deploy to any static host:

- **Vercel** - `npx vercel`
- **Netlify** - Drag and drop the `dist` folder
- **GitHub Pages** - Push `dist` to a `gh-pages` branch

## Tech Stack

- [React 19](https://react.dev/) - UI framework
- [Vite 8](https://vite.dev/) - Build tool
- [Tailwind CSS 4](https://tailwindcss.com/) - Styling
- Web Audio API - Ambient sounds (no external audio files needed)

## Project Structure

```
src/
  audio/
    engine.js             # Shared AudioContext + master gain (also the mute bus)
    sfx.js                # Synthesised one-shot UI sound effects
    ambient.js            # The 7 looping ambient soundscapes
  components/
    JarSvg.jsx            # Animated SVG jar with floating items inside
    TapHint.jsx           # "Tap the jar" prompt shown before it opens
    Greeting.jsx          # Time-based greeting with shimmer text
    MoodTags.jsx          # Mood category grid with bounce-in cards
    MessageModal.jsx      # Message dialog: open/close, shuffle, header/footer
    MessageBody.jsx       # Photo, letter and sticky note for one message
    VoiceNote.jsx         # Voice-note player with waveform
    SoundControls.jsx     # Top-right pill holding the two sound buttons
    SoundToggle.jsx       # Global mute switch
    AmbientToggle.jsx     # Ambient sound picker
    HeartPing.jsx         # "I was here" button with Discord webhook
    Countdown.jsx         # Live countdown timer
    FloatingParticles.jsx # Background hearts and sparkles
    ConfettiBurst.jsx     # Confetti explosion on jar open
    icons.jsx             # Small inline SVG icons
  hooks/
    useSound.js           # Sound effects + mute state
    useAmbientSound.js    # Which ambient bed is playing
    useModalA11y.js       # Focus trap, Escape to close, scroll lock
    useDismiss.js         # Close a popover on outside click or Escape
    useTimers.js          # setTimeout that is cleared on unmount
    usePrefersReducedMotion.js
  lib/
    random.js             # Seeded randomness for decorative elements
  data/
    messages.js           # All your messages and configuration
  index.css               # Theme tokens, focus-ring utility, animations, reduced-motion rules
  App.jsx                 # Main app layout
public/
  photos/                 # Your photos go here (create it)
  audio/                  # Your voice notes go here (create it)
```

## Sound

Every sound is generated in the browser with the Web Audio API — there are no
audio files to download, and nothing to configure.

Sound is on by default but never plays until you interact with the page (browsers
require a gesture before audio can start). The speaker button in the top-right
mutes everything, and the choice is remembered in `localStorage`.

## License

Made with love. Use it however you want.
