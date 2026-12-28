/**
 * Single source of truth for the promo: brand, copy, colors, timing and sound cues.
 * To make a video for another product, edit this file, then run `npm run audio`.
 *
 * Keep this file free of imports: scripts/make-audio.mjs loads it directly in Node.
 */

export const BPM = 120;
export const BEAT = 60 / BPM; // 0.5s. Every cut lands on a bar (4 beats = 2s).
export const FPS = 60;
export const WIDTH = 1920;
export const HEIGHT = 1080;
export const DURATION = 30;

export const COLOR = {
  bg: "#F5F5F5",
  ink: "#111111",
  accent: "#F2570F",
  white: "#FFFFFF",
  muted: "#6F6F6F",
  line: "rgba(17,17,17,0.09)",
  skeleton: "#ECECEB",
  night: "#0A0A0C",
  nightCard: "#17171A",
};

export const COPY = {
  brand: "postnook",
  url: "postnook.example",
  cta: "plan your week",
  hook: {
    typed: "what do",
    rest: " i post",
    swaps: ["today?", "tomorrow?", "thursday?"],
  },
  composerPlaceholder: "What's happening?",
  app: {
    nav: ["calendar", "drafts", "queue", "replies"],
    newPost: "new post",
    title: "this week",
    empty: "nothing scheduled yet",
  },
  studio: {
    lead: "make it",
    swaps: ["clear.", "sharp.", "yours."],
    // The part between * is highlighted.
    post: [
      "small teams ship faster when ",
      "nobody has to ask",
      " what's next.",
    ],
    schedule: "Schedule",
    scheduled: "Scheduled",
    post_: "Post",
    slots: ["wed 5:30 pm", "thu 9:00 am", "thu 1:15 pm"],
  },
  week: {
    title: ["your", "week,", "handled."],
    days: ["mon", "tue", "wed", "thu"],
    // hour is 24h and sets the vertical position. The last post is the hero.
    posts: [
      {
        day: 0,
        hour: 9.5,
        time: "9:30 am",
        text: "what we learned from 40 support calls",
      },
      {
        day: 1,
        hour: 11,
        time: "11:00 am",
        text: "a changelog people actually read",
      },
      {
        day: 2,
        hour: 10,
        time: "10:00 am",
        text: "our pricing page, before and after",
      },
      {
        day: 0,
        hour: 14,
        time: "2:00 pm",
        text: "one chart that changed our roadmap",
      },
      { day: 1, hour: 15, time: "3:00 pm", text: "hiring: our first designer" },
      {
        day: 2,
        hour: 14.5,
        time: "2:30 pm",
        text: "things we said no to this month",
      },
      {
        day: 3,
        hour: 14.5,
        time: "2:30 pm",
        text: "ask us anything about week one",
      },
      {
        day: 3,
        hour: 9,
        time: "9:00 am",
        text: "small teams ship faster when nobody has to ask",
      },
    ],
  },
  night: {
    title: ["build connections,", "not impressions."],
    author: "maya",
    post: "shipped my first api today. terrified.",
    reply: "congrats! what broke first?",
    answer: "the docs. always the docs.",
    send: "Reply",
  },
  end: {
    tagline: ["automate the busywork.", "keep the writing human."],
    // These recap what happens in the video. Replace with real, sourced numbers.
    stats: [
      { value: 4, label: "days planned" },
      { value: 8, label: "posts queued" },
      { value: 1, label: "real conversation" },
    ],
  },
};

export type SceneId = "hook" | "app" | "studio" | "week" | "night" | "end";

export const SCENES: {
  id: SceneId;
  from: number;
  to: number;
  label: string;
  dark: boolean;
}[] = [
  { id: "hook", from: 0, to: 4, label: "the blank box", dark: true },
  { id: "app", from: 4, to: 8, label: "the empty week", dark: false },
  { id: "studio", from: 8, to: 14, label: "the draft", dark: false },
  { id: "week", from: 14, to: 18, label: "the calendar", dark: false },
  { id: "night", from: 18, to: 24, label: "the reply", dark: true },
  { id: "end", from: 24, to: 30, label: "the end card", dark: false },
];

/** Scene-local times, in seconds. */
export const T = {
  hook: { type: 0.3, rest: 1.1, swaps: [1.5, 2.25, 3.0], dive: 3.35 },
  app: { nav: 0.12, cells: 0.75, title: 1.75, cursor: 1.6, click: 3.0 },
  studio: {
    type: 0.4,
    swaps: [1.0, 1.75, 2.5],
    highlight: 2.75,
    cursor: 2.7,
    click: 3.5,
    closeUp: 4.0,
    pick: 5.0,
  },
  week: { title: 0, posts: 0.5, step: 0.2, hero: 2.0, ticks: 2.4 },
  night: {
    shrink: 1.55,
    post: 1.75,
    type: 2.6,
    send: 4.0,
    like: 4.5,
    answer: 5.0,
  },
  end: { logo: 0, tagline: [0.5, 1.0], tiles: 2.0, cta: 3.0, click: 4.0 },
};

export const CPS = { hook: 16, post: 32, reply: 25 };

/** When each character appears. Slightly uneven, so it reads as a person typing. */
export const typeTimes = (
  text: string,
  start: number,
  cps: number,
): number[] => {
  let t = start;
  return text.split("").map((ch, i) => {
    const at = t;
    const n = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
    t += (1 / cps) * (0.6 + n * 0.8) * (ch === " " ? 1.25 : 1);
    return at;
  });
};

export type Cue = {
  at: number;
  type:
    | "key"
    | "click"
    | "whoosh"
    | "swap"
    | "pop"
    | "riser"
    | "impact"
    | "chime";
  gain?: number;
};

const sceneStart = (id: SceneId) => SCENES.find((s) => s.id === id)!.from;
const keys = (id: SceneId, text: string, start: number, cps: number): Cue[] =>
  typeTimes(text, start, cps)
    .filter((_, i) => text[i] !== " ")
    .map((at) => ({ at: sceneStart(id) + at, type: "key" }));
const at = (id: SceneId, local: number, type: Cue["type"], gain = 1): Cue => ({
  at: sceneStart(id) + local,
  type,
  gain,
});

export const CUES: Cue[] = [
  ...keys("hook", COPY.hook.typed, T.hook.type, CPS.hook),
  ...keys("hook", COPY.hook.rest, T.hook.rest, CPS.hook),
  ...T.hook.swaps.map((s) => at("hook", s, "swap")),
  at("app", 0, "riser"),
  at("app", 0, "impact", 0.7),
  ...Array.from({ length: 8 }, (_, i) =>
    at("app", T.app.cells + i * 0.125, "pop", 0.35),
  ),
  at("app", T.app.click, "click"),
  at("studio", 0, "whoosh"),
  at("studio", 0, "impact", 0.8),
  ...keys("studio", COPY.studio.post.join(""), T.studio.type, CPS.post),
  ...T.studio.swaps.map((s) => at("studio", s, "swap")),
  at("studio", T.studio.click, "click"),
  at("studio", T.studio.closeUp, "whoosh", 0.7),
  at("studio", T.studio.pick, "click"),
  at("studio", T.studio.pick + 0.06, "chime", 0.8),
  at("week", 0, "whoosh"),
  ...Array.from({ length: 7 }, (_, i) =>
    at("week", T.week.posts + i * T.week.step, "pop", 0.6),
  ),
  at("week", T.week.hero, "impact", 0.8),
  at("night", 0, "whoosh"),
  at("night", T.night.shrink, "whoosh", 0.4),
  ...keys("night", COPY.night.reply, T.night.type, CPS.reply),
  at("night", T.night.send, "click"),
  at("night", T.night.send, "whoosh", 0.8),
  at("night", T.night.like, "pop"),
  at("night", T.night.answer, "chime", 0.7),
  at("end", 0, "riser", 0.8),
  at("end", 0, "impact"),
  ...T.end.tagline.map((s) => at("end", s, "swap", 0.7)),
  ...[0, 1, 2].map((i) => at("end", T.end.tiles + i * 0.25, "pop", 0.7)),
  at("end", T.end.cta, "pop", 0.8),
  at("end", T.end.click, "click"),
];
