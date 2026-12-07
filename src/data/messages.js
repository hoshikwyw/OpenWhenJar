// ============================================================
// 🫙 CUSTOMIZE THIS FILE WITH YOUR OWN MESSAGES & MEDIA
// ============================================================
// Each category has multiple messages so she gets a different
// one each time she clicks. Add as many as you like!
//
// For photos: place images in /public/photos/ and reference
// them as "/photos/your-image.jpg"
//
// For voice notes: place audio in /public/audio/ and reference
// them as "/audio/your-note.mp3"
// ============================================================

export const PARTNER_NAME = "Babe"; // Her name for greetings

// Anniversary or next meetup date (YYYY-MM-DD format). On the day itself it
// says "Today's the day"; afterwards, or left as "", there is no countdown.
export const COUNTDOWN_DATE = "2025-08-14";
export const COUNTDOWN_LABEL = "until our next adventure ✨";

// Discord webhook URL for the "I Was Here" heart ping
// Set up: Discord Server → Channel Settings → Integrations → Webhooks
// The heart button only appears once this is set.
export const WEBHOOK_URL = "";

// Each category:
//   id          Unique key
//   label       Finishes the sentence "Open when..." — e.g. "you need a hug"
//   emoji       Shown on the card and in the message header
//   color, textColor, borderColor   Tailwind classes for the card
//   glowColor   CSS colour for the glow around the selected card
//   messages    { text, note?, photo?, audio? }[]
//               text and note keep their line breaks: write \n, or use a
//               `backtick string` across several lines, for paragraphs.
export const categories = [
  {
    id: "hug",
    label: "you need a hug",
    emoji: "🤗",
    color: "bg-blush",
    textColor: "text-plum-deep",
    borderColor: "border-blush",
    glowColor: "rgba(244, 182, 194, 0.6)",
    messages: [
      {
        text: "I wish I could wrap my arms around you right now. Close your eyes and imagine me holding you tight. I'm always just a heartbeat away. 💕",
        // photo: "/photos/hug-memory.jpg",
        // audio: "/audio/hug-note.mp3",
        note: "You are my favorite place to be.",
      },
      {
        text: "If I could, I'd teleport to you in a second. Until then, wrap yourself in the coziest blanket and pretend it's me. I'm sending all my warmth your way.",
        note: "Distance means nothing when someone means everything.",
      },
      {
        text: "Here's a virtual hug that lasts forever. No matter what happened today, you are loved beyond measure. I promise.",
        note: "You're my person, always.",
      },
    ],
  },
  {
    id: "sad",
    label: "you're feeling sad",
    emoji: "🌧️",
    color: "bg-lavender",
    textColor: "text-plum-deep",
    borderColor: "border-lavender",
    glowColor: "rgba(232, 213, 224, 0.6)",
    messages: [
      {
        text: "Hey, it's okay to feel sad. You don't have to be strong all the time. Let it out, and know that tomorrow will be brighter. I believe in you more than anyone.",
        note: "Even rainy days end with rainbows.",
      },
      {
        text: "Whatever is weighing on your heart right now, I want you to know — you're not alone in this. I'm here, even when I'm not physically there.",
        note: "This too shall pass, my love.",
      },
      {
        text: "Remember that time we laughed so hard we cried? Hold onto those moments. There are so many more to come. Your sadness is temporary, but my love for you is not.",
        note: "You deserve all the happiness in the world.",
      },
    ],
  },
  {
    id: "laugh",
    label: "you need a laugh",
    emoji: "😂",
    color: "bg-peach",
    textColor: "text-plum-deep",
    borderColor: "border-peach",
    glowColor: "rgba(255, 224, 204, 0.6)",
    messages: [
      {
        text: "Why don't scientists trust atoms? Because they make up everything! 😄 ...Just like how I make up excuses to talk about you to my friends.",
        note: "You're the reason I smile like an idiot at my phone.",
      },
      {
        text: "I asked Google 'how to make my girlfriend laugh' and it said 'just be yourself.' So clearly, Google doesn't know me very well. 🤪",
        note: "But honestly, your laugh is my favorite sound.",
      },
      {
        text: "Fun fact: You've been scientifically proven to be the cutest human alive. Source? Me. The study? Every time I look at you. Peer reviewed? By my heart. 🔬💕",
        note: "I'm not funny, you just love me enough to laugh.",
      },
    ],
  },
  {
    id: "miss",
    label: "you miss me",
    emoji: "💭",
    color: "bg-[#FFD4A8]",
    textColor: "text-plum-deep",
    borderColor: "border-gold",
    glowColor: "rgba(212, 165, 116, 0.6)",
    messages: [
      {
        text: "I miss you too. Right now, at this very second, I promise you I'm thinking about you. We might be apart, but you're always with me in my thoughts.",
        note: "You carry my heart. You carry it in your heart.",
      },
      {
        text: "The distance between us is just a test to see how far love can travel. And ours? It could circle the whole world and still have room to grow.",
        note: "Every moment apart makes the next one together sweeter.",
      },
      {
        text: "Look at the moon tonight. I'll look at it too. Same moon, same sky — not so far apart after all, are we? 🌙",
        note: "Counting down the moments until I see your face again.",
      },
    ],
  },
  {
    id: "stressed",
    label: "you're stressed",
    emoji: "😮‍💨",
    color: "bg-sage",
    textColor: "text-plum-deep",
    borderColor: "border-sage",
    glowColor: "rgba(181, 197, 163, 0.6)",
    messages: [
      {
        text: "Take a deep breath. In... and out. One more time. You are doing so much better than you think. I'm so proud of how hard you work, but please don't forget to take care of yourself.",
        note: "You can't pour from an empty cup. Rest, my love.",
      },
      {
        text: "Here's your permission slip to take a break. Signed by me. Put down the work, make some tea, and just breathe for five minutes. The world can wait.",
        note: "You are more important than any deadline.",
      },
      {
        text: "Stress is just your brain telling you that you care. But remember — no amount of work is worth your peace. I'm cheering for you, always.",
        note: "One step at a time. You've got this.",
      },
    ],
  },
  {
    id: "love",
    label: "you're feeling lovey-dovey",
    emoji: "💗",
    color: "bg-dusty-rose",
    textColor: "text-night",
    borderColor: "border-dusty-rose",
    glowColor: "rgba(212, 129, 138, 0.6)",
    messages: [
      {
        text: "You know what I love about you? Everything. Your laugh, your kindness, the way your eyes light up when you talk about something you love. You are my whole world.",
        note: "Falling in love with you is the best thing I ever did.",
      },
      {
        text: "If I had to choose between breathing and loving you, I'd use my last breath to say 'I love you.' ...Okay that's dramatic, but you get it. 💕",
        note: "You are the poem I never knew how to write.",
      },
      {
        text: "Every love song makes sense because of you. Every sunset is more beautiful because I imagine watching it with you. You turned my world into poetry.",
        note: "I loved you yesterday. I love you still. I always have. I always will.",
      },
    ],
  },
  {
    id: "angry",
    label: "we just had a fight",
    emoji: "🫂",
    color: "bg-taupe",
    textColor: "text-plum-deep",
    borderColor: "border-taupe",
    glowColor: "rgba(184, 169, 160, 0.6)",
    messages: [
      {
        text: "Hey. I know things feel rough right now, but I want you to know — nothing we argue about will ever change how I feel about you. You are my priority, always.",
        note: "We're on the same team. Always.",
      },
      {
        text: "I'm sorry if I hurt you. I never want to be the reason for your tears. Let's take a breath, and when we're ready, let's talk it out. I choose you, even on hard days.",
        note: "Love isn't the absence of storms, it's the strength to weather them together.",
      },
      {
        text: "Remember: it's not me vs. you. It's us vs. the problem. I love you too much to let anything come between us. Let's fix this, together. 🤝",
        note: "Every couple fights. Great couples fight for each other.",
      },
    ],
  },
  {
    id: "bored",
    label: "you're bored",
    emoji: "🎲",
    color: "bg-[#C5B4E3]",
    textColor: "text-plum-deep",
    borderColor: "border-[#C5B4E3]",
    glowColor: "rgba(197, 180, 227, 0.6)",
    messages: [
      {
        text: "Bored? Let's play a game! Think of 5 things you love about me. Then text me your list and I'll send you mine. Ready? Go! 😏",
        note: "Bet I can write a longer list than you. 😘",
      },
      {
        text: "Challenge: Go to your gallery and find the most embarrassing photo of us. Send it to me. Winner gets to choose what we watch next movie night! 📸",
        note: "I already know which one I'd pick... 😂",
      },
      {
        text: "Here's a playlist of songs that remind me of you. Put them on, close your eyes, and dance like nobody's watching. You'll thank me later. 🎵",
        note: "Life is too short to be bored. And too short to not dance.",
      },
    ],
  },
  {
    id: "confident",
    label: "you need confidence",
    emoji: "👑",
    color: "bg-gold",
    textColor: "text-plum-deep",
    borderColor: "border-gold",
    glowColor: "rgba(212, 165, 116, 0.6)",
    messages: [
      {
        text: "Listen to me: You are incredible. You are smart, talented, beautiful, and capable of anything you set your mind to. Don't let anyone — including yourself — tell you otherwise.",
        note: "You were born to stand out, not fit in. 👑",
      },
      {
        text: "Remember all those times you thought you couldn't do it, but you did? That's proof that you're stronger than you think. Go crush it, my queen.",
        note: "She believed she could, so she did.",
      },
      {
        text: "If you could see yourself through my eyes, you'd never doubt yourself again. You are a force of nature, and the world is lucky to have you.",
        note: "Confidence looks good on you. But then again, everything does.",
      },
    ],
  },
  {
    id: "sleep",
    label: "you can't sleep",
    emoji: "🌙",
    color: "bg-night",
    textColor: "text-lavender",
    borderColor: "border-night",
    glowColor: "rgba(45, 36, 56, 0.6)",
    messages: [
      {
        text: "Can't sleep? Close your eyes and imagine we're lying under the stars together. I'm right there next to you, whispering that everything is going to be okay. Sweet dreams, my love. 🌟",
        note: "I'll meet you in dreamland. Save me a spot.",
      },
      {
        text: "Count the reasons you're loved instead of sheep. Here, I'll start: 1. Your smile. 2. Your heart. 3. Your laugh. 4. Everything else about you. ...that should keep you busy. 😴",
        note: "The moon is jealous of how bright you shine.",
      },
      {
        text: "The night is quiet, but my love for you is loud. Rest easy knowing that someone out there thinks you're the most amazing person in the world. Goodnight, beautiful. 💫",
        note: "Tomorrow is a new adventure. Rest up for it.",
      },
    ],
  },
];
