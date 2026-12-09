# Open When... Jar

A digital "Open When" letter jar for your long-distance partner. Tap the jar, pick a mood, and read a heartfelt message written just for them. Built with React, Tailwind CSS, and a lot of love.

## Features

- **Interactive jar** - Tap to open with lid animation, confetti burst, and glowing pulse
- **10 mood categories** - "Open when you need a hug", "...you're feeling sad", "...you need a laugh", and more
- **Multiple messages per mood** - Shuffle through them at random, letters she hasn't seen first, never the same one twice in a row. Hearts under each letter show how many are left to find, and a little note says so when she has read them all
- **New letters stand out** - Add a letter to a mood she has finished and its card gets a "အသစ်" ("new") marker until she reads it
- **In Myanmar (Burmese)** - Every word in the app, the sample letters and the screen-reader labels, set in Padauk (bundled, so it looks the same on every phone and works offline). English names and digits keep the handwriting fonts
- **Photo & voice note support** - Attach photos and audio recordings to any message
- **Ambient sounds** - 7 built-in sounds: Rain, Ocean Waves, Music (soft lo-fi chords), Lullaby (music box), Fireplace, Bird Song, and Wind Chimes
- **Interactive sound effects** - Every tap responds: the jar opens with a sparkle arpeggio, mood cards pop, pages riffle when you shuffle. All synthesised in-browser, with a mute switch that remembers your choice
- **"I Was Here" heart ping** - Send a notification to your partner via Discord webhook (the button appears once a webhook is set, and says so if a send fails)
- **Countdown timer** - Live countdown to your next date or anniversary
- **Time-based greetings** - Morning, afternoon, evening, and late-night greetings, with the page's light shifting to match; the line under each greeting changes every visit, and special days (her birthday, Valentine's Day) get their own greeting, and so does every 100th day together and each anniversary
- **Dark mode** - Follows the phone's setting: a warm night version of each sky, with the letters still on light paper
- **Floating particles** - Hearts, butterflies and sparkles drift across the background; stars and moons at night
- **Cute animations** - Shimmer text, bouncy cards, breathing glow, staggered entrances
- **Mobile-first** - Fluid type and layout from small phones to large monitors, including landscape and notched screens
- **Add to Home Screen** - Installs like an app, opening full-screen with its own jar icon
- **Works offline** - After one visit the app, letters and fonts open with no signal; photos and voice notes once they have been seen. A new version you publish shows up the next time it is opened online
- **Accessible** - Full keyboard support, screen-reader labelling, and it respects "reduce motion"

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Customize It

All personalization lives in a single file: **`src/data/messages.js`**

The app is in Burmese, so write your letters in Burmese too. Type them in **Unicode, not Zawgyi**: Zawgyi text shows as jumbled letters. While you run `npm run dev`, the browser console warns about any text that looks like Zawgyi.

The letters call her **မမ** ("you") and the writer **ခိုင်** ("I"): ခိုင့် for "my" or "me", ခိုင်တို့ for "we". Keep to these in new letters (not မင်း and ကိုယ်).

### Set her name

It ends the greeting at the top, as in "မင်္ဂလာနံနက်ခင်းပါ Babe". A Burmese name works as well as an English one.

```js
export const PARTNER_NAME = "Babe";
```

### Set your countdown date

The label shows under the countdown. On the day itself the countdown says "ဒီနေ့ပဲ ရောက်ပြီ ✨"; once the date has passed, or with `""`, there is no countdown.

```js
export const COUNTDOWN_DATE = "2027-02-14";
export const COUNTDOWN_LABEL = "ခိုင်တို့ရဲ့ နောက်ထပ် ခရီးစဉ်အထိ ✨"; // "until our next adventure"
```

### Set the day you got together

With this set, the greeting celebrates on its own: every 100th day together ("ရက် ၁၀၀ ပြည့်ပြီ", day 200, … day 1000) and each anniversary ("၁ နှစ်ပြည့် မင်္ဂလာပါ"). Write it as year-month-day; leave it `""` to turn this off. If you got together on 29 February, the anniversary falls on the 28th in other years.

```js
export const TOGETHER_SINCE = "2024-03-21";
```

A day in `SPECIAL_DAYS` (below) wins if the two fall on the same date.

### Add special days

On these days, every year, the greeting at the top says something special all day. Valentine's Day is set up already; add her birthday and other days as month-day (`"MM-DD"`). The `subtitle` is optional: without it, the usual line shows.

```js
export const SPECIAL_DAYS = [
  { date: "02-14", title: "ချစ်သူများနေ့ မင်္ဂလာပါ", subtitle: "ဒီနေ့ရော နေ့တိုင်းရော ခိုင် မမကို ချစ်တယ် 💝" },
  { date: "07-23", title: "မွေးနေ့ မင်္ဂလာပါ", subtitle: "ကမ္ဘာပေါ် ရောက်လာပေးလို့ ကျေးဇူးပါ မမ 🎂" }, // her birthday
];
```

An entry with a date that is not a real month-day is skipped; while you run `npm run dev`, the browser console says which one.

### Add your own messages

Each category has a `messages` array. Add as many as you want; a letter added later is the next one she gets in that mood:

```js
{
  text: "မမကို အရမ်း သတိရတယ်။",        // the letter ("I miss you so much.")
  photo: "/photos/your-photo.jpg",   // optional
  audio: "/audio/your-voice.mp3",    // optional
  note: "မမအတွက် အမြဲ ရှိနေမယ်။",        // optional post-it ("I'll always be here for you.")
}
```

### Add a new mood

Add an entry to `categories`. The card shows the `label`; the letter's header puts "ဖွင့်ဖတ်ရန်…" ("open when…") above it, so end it the way the others do, with "…တဲ့အခါ" ("when…"):

```js
{
  id: "proud",
  label: "အောင်မြင်မှု ရလာတဲ့အခါ",   // "when you did something amazing"
  emoji: "🏆",
  color: "bg-peach",           // Tailwind classes for the card
  textColor: "text-plum-deep",
  borderColor: "border-peach",
  glowColor: "rgba(255, 224, 204, 0.6)",
  messages: [{ text: "မမ လုပ်နိုင်မယ်ဆိုတာ ခိုင် သိသားပဲ!" }], // "I knew you could do it!"
}
```

### Change the greeting lines

The line under the greeting is picked at random from four per part of the day, in `GREETINGS` in `src/components/sections/Greeting.jsx`. Add or change lines there; keep each short enough for one line on a laptop.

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

The "I was here" button ("ဒီကို ရောက်ခဲ့တယ်") only shows up once this is set. While sending it says "ခိုင့်ဆီ ပို့နေတယ်…", and "ရောက်နေတာ ခိုင် သိသွားပြီ!" ("ခိုင် knows you're here!") only after Discord accepts the message; if the send fails (no signal, say), it says "မပို့နိုင်ဘူး · ထပ်စမ်းပါ" and can be tapped again. The Discord message itself is in Burmese, with the time shown in your own time zone.

## Privacy

This is a static site: everything in `messages.js` is sent to every visitor's browser. In practice:

- **Anyone with the link can read every letter**, not only the ones they open. Share the link only with the person it's for.
- **The webhook URL is readable too.** Someone with the link could post into your Discord channel with it. If that ever happens, delete the webhook in Discord (Channel Settings > Integrations > Webhooks) and paste a new one into `messages.js`.
- **Her browser remembers which letters she has read**, so unread ones come first; a letter you add later is the next one she gets in that mood. This stays on her device (`localStorage`), like the sound setting.
- **Search engines are asked not to list it** (a `robots` meta tag in `index.html`), so the page stays out of search results even if the link turns up somewhere public.

## Deploy

Build for production:

```bash
npm run build
```

The `dist/` folder is ready to deploy to any static host:

- **Vercel** - `npx vercel`
- **Netlify** - Drag and drop the `dist` folder
- **GitHub Pages** - Push `dist` to a `gh-pages` branch

The build uses relative paths, so it works at a domain's root or in a folder: a GitHub Pages project site at `username.github.io/repo-name/` keeps its icons, offline mode and Add to Home Screen. Keep writing photo and voice note paths as `/photos/...` and `/audio/...`; they are read relative to wherever the site lives.

**Link preview:** when the link is shared in Messenger, Viber, Telegram and similar apps, they show a card with the title and a short line from `index.html` (generic on purpose, since a forwarded link shows it too). For a picture on the card, add an `og:image` tag with the full address of an icon once you know where the site lives; the comment in `index.html` shows the line.

## Tech Stack

- [React 19](https://react.dev/) - UI framework
- [Vite 8](https://vite.dev/) - Build tool
- [Tailwind CSS 4](https://tailwindcss.com/) - Styling
- Web Audio API - Ambient sounds (no external audio files needed)

## Project Structure

```
src/
  main.jsx                  # Entry point
  App.jsx                   # Page layout and the selected-mood state
  data/
    messages.js             # ✏️ All your messages and configuration
  components/
    jar/
      Jar.jsx               # The tappable jar button: glow, shadow, sparkles
      JarArtwork.jsx        # The SVG drawing: lid, glass, drifting contents
      TapHint.jsx           # "Tap the jar" prompt shown before it opens
    moods/
      MoodGrid.jsx          # Mood category cards, marked "new" for a letter not yet seen
    message/
      MessageModal.jsx      # Message dialog: open/close, shuffle, header/footer
      MessageBody.jsx       # Photo, letter and sticky note for one message
      LetterHearts.jsx      # One heart per letter: open, read, or not read yet
      VoiceNote.jsx         # Voice-note player with waveform
    sound/
      SoundControls.jsx     # Top-right pill holding the two sound buttons
      SoundToggle.jsx       # Global mute switch
      AmbientMenu.jsx       # Ambient sound picker
    sections/
      Greeting.jsx          # Time-based greeting, with a new line under it each visit
      Countdown.jsx         # Live countdown timer
      HeartPing.jsx         # "I was here" button with Discord webhook
    effects/
      FloatingParticles.jsx # Background hearts and sparkles
      ConfettiBurst.jsx     # Confetti explosion on jar open
    ui/
      ErrorBoundary.jsx     # A part that breaks closes instead of blanking the page
      PageError.jsx         # "The jar got stuck" screen, with a reload button
      icons.jsx             # Small inline SVG icons
      PhraseText.jsx        # Mood labels: wrap between phrases, not mid-word
      BurmeseText.jsx       # Burmese text that never breaks a line mid-syllable
  hooks/
    useJarReveal.js         # Jar opening sequence (lid, confetti, mood reveal)
    useSound.js             # Sound effects + mute state
    useAmbientSound.js      # Which ambient bed is playing
    useModalA11y.js         # Focus trap, Escape to close, scroll lock
    useCloseOnBack.js       # The phone's Back button closes a letter
    useDismiss.js           # Close a popover on outside click or Escape
    useTimers.js            # setTimeout that is cleared on unmount
    usePrefersReducedMotion.js
    usePeriod.js            # Part of the day; catches up when the app is reopened
  audio/                    # Plain Web Audio, no React
    engine.js               # Shared AudioContext + master gain (also the mute bus)
    sfx.js                  # Synthesised one-shot UI sound effects
    ambient.js              # The 7 looping ambient soundscapes
  lib/
    random.js               # Seeded randomness for decorative elements
    timeOfDay.js            # Parts of the day, shared by the greeting and the background
    offline.js              # Registers the offline worker (production builds only)
    assetUrl.js             # Makes "/photos/..." paths work when the site lives in a folder
    moods.js                # messages.js tidied: half-written moods are hidden, not fatal
    readLetters.js          # Remembers read letters; unread (and newly added) ones come first
    occasions.js            # What today is: a special day, an anniversary or a 100th day together
    syllables.js            # Finds Burmese syllables a line must not split (ခို / င့်)
    warnMissing.js          # Dev-time console warning for a missing photo or voice note
  styles/
    index.css               # Entry: imports Tailwind and the files below
    theme.css               # Design tokens: fonts, colours, type, shadows
    myanmar-font.css        # Padauk for Burmese text, sized to match the handwriting fonts
    base.css                # Time-of-day page background and scrollbar
    utilities.css           # focus-ring and other project utilities
    animations.css          # Keyframes and reduced-motion rules
public/
  favicon.svg               # The jar icon (browser tab)
  apple-touch-icon.png      # iPhone home-screen icon, rendered from favicon.svg
  manifest.webmanifest      # Makes it installable ("Add to Home Screen")
  sw.js                     # Offline worker: keeps a copy of the app on the device
  icon-*.png                # App icons for the manifest, rendered from favicon.svg
  photos/                   # Your photos go here (create it)
  audio/                    # Your voice notes go here (create it)
```

### Conventions

- Components live in a folder named after the feature they belong to.
- Import across folders with the `@/` alias (`@/hooks/useSound`); use `./` only
  within the same folder.
- React hooks go in `hooks/`; plain code with no React (audio, maths) goes in
  `audio/` or `lib/`.
- New animations are added as keyframes in `styles/animations.css` and
  referenced by name from components.

## Sound

Every sound is generated in the browser with the Web Audio API — there are no
audio files to download, and nothing to configure.

Sound is on by default but never plays until you interact with the page (browsers
require a gesture before audio can start). The speaker button in the top-right
mutes everything, and the choice is remembered in `localStorage`.

## License

Made with love. Use it however you want.
