/**
 * Shown in place of the whole page if something in it breaks: a gentle
 * word and a way back, rather than an empty screen.
 */
export default function PageError() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="text-6xl" aria-hidden="true">
        🫙
      </span>
      <h1 className="font-heading text-3xl leading-normal text-plum dark:text-moon text-balance">
        {/* Each phrase wraps as one piece: left to itself the browser split
            ဖွင့်မရ ("can't open") across two lines. Line heights here are
            Burmese ones (1.5 and 1.8): the defaults let marks touch between
            lines */}
        <span className="inline-block">ပုလင်းလေး</span> <span className="inline-block">ဖွင့်မရ ဖြစ်သွားတယ်</span>
      </h1>
      <p className="font-body leading-[1.8] text-ink-soft dark:text-moon-soft max-w-xs text-balance">
        ဒီစာမျက်နှာမှာ တစ်ခုခု မှားသွားတယ်။ ပြန်ဖွင့်ကြည့်ရင် များသောအားဖြင့် ပြန်ကောင်းသွားပါတယ်။
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="
          mt-2 px-5 py-2.5 rounded-full border shadow-soft font-body
          bg-white/75 text-plum border-white/70 hover:bg-white/95
          dark:bg-white/8 dark:text-moon dark:border-white/12 dark:hover:bg-white/14
          transition-colors duration-300 active:scale-95
          focus-ring focus-ring-offset
        "
      >
        ပြန်ဖွင့်ရန်
      </button>
    </main>
  );
}
