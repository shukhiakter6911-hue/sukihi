export type BlogCategory =
  | 'Stories'
  | 'Essays'
  | 'Travel'
  | 'Culture'
  | 'Technology';

export const BLOG_CATEGORIES: BlogCategory[] = [
  'Stories',
  'Essays',
  'Travel',
  'Culture',
  'Technology',
];

export interface BlogPost {
  id: string;
  title: string;
  subtitle: string;
  category: BlogCategory;
  author: string;
  content: string;
  coverImage: string;
  readTime: number;
  likes: number;
  views: number;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BlogPostInput {
  title: string;
  subtitle: string;
  category: BlogCategory;
  author: string;
  content: string;
  coverImage: string;
  featured: boolean;
}

export interface BlogComment {
  id: string;
  author: string;
  text: string;
  createdAt: Date;
}

export interface CoverPreset {
  label: string;
  url: string;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    label: 'Morning Desk',
    url: '/src/assets/images/hero_morning_tea_desk_1798538764002.jpg',
  },
  {
    label: 'Monsoon River',
    url: '/src/assets/images/story_monsoon_river_1798538766651.jpg',
  },
  {
    label: 'Quiet Bookshop',
    url: '/src/assets/images/story_old_bookshop_1798538767357.jpg',
  },
  {
    label: 'Stoneware Studio',
    url: '/src/assets/images/story_craft_ceramic_1798538766073.jpg',
  },
  {
    label: 'Minimal Workspace',
    url: '/src/assets/images/story_minimal_workspace_1798538766154.jpg',
  },
];

export const FIELD_LIMITS = {
  titleMax: 160,
  subtitleMax: 280,
  authorMax: 80,
  contentMax: 30000,
  commentAuthorMax: 80,
  commentTextMax: 1200,
  coverImageMax: 1000,
  emailMax: 180,
};

export function estimateReadTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function formatDisplayDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function containsBengali(text: string): boolean {
  return /[\u0980-\u09FF]/.test(text);
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/src/assets/images/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function extractExcerpt(content: string, maxLength = 155): string {
  const plain = content
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/\n+/g, ' ')
    .trim();
  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}…`;
}

export const STARTER_POSTS: BlogPostInput[] = [
  {
    title: 'The Quiet Architecture of Morning Rituals',
    subtitle:
      'Why the first thirty minutes before opening a screen decide the rhythm, clarity, and patience of an entire day.',
    category: 'Essays',
    author: 'Sukhi Akter',
    coverImage: '/src/assets/images/hero_morning_tea_desk_1798538764002.jpg',
    featured: true,
    content: `There is a brief window just after sunrise when the house feels entirely unfinished. Light settles diagonally across the wooden table, a kettle begins to murmur from the kitchen, and the day has not yet arranged itself into deadlines or unread notifications.

For years I treated those minutes as a brief waiting room before real work began. I reached for my phone before my feet touched the floor, letting a hundred distant voices decide what deserved my attention before I had even heard my own thoughts.

## Making Room for Stillness

Slow mornings are not about elaborate routines or aesthetic perfection. They are simply a quiet agreement to arrive in your own life before inviting the world inside. One cup of warm tea, a plain notebook, and a pen that moves slower than your mind are usually enough.

> When you write by hand before looking at a screen, you stop performing for an audience and start listening to what actually matters.

Notice how differently a problem behaves on paper. A vague anxiety that felt sprawling at midnight shrinks into three ordinary sentences by morning light. A half-formed idea suddenly reveals the next honest step.

## What Stays With You

Over time, these small mornings accumulate into a quieter posture toward the rest of the day. You interrupt fewer conversations. You read paragraphs all the way to the end. And even when the afternoon turns crowded, you still remember the calm room where the day began.`,
  },
  {
    title: 'বর্ষার সকালে নদীর পাড়ে কিছু নীরব মুহূর্ত',
    subtitle:
      'মেঘলা আকাশ, হালকা কুয়াশা আর কাঠের নৌকার বৈঠার শব্দ—শহরের কোলাহল থেকে দূরে এক সকালের ডায়েরি।',
    category: 'Travel',
    author: 'Sukhi Akter',
    coverImage: '/src/assets/images/story_monsoon_river_1798538766651.jpg',
    featured: false,
    content: `ভোরের আলো তখনও পুরোপুরি ফোটেনি। নদীর ওপারে সবুজ গাছপালাগুলো হালকা সাদা কুয়াশার চাদরে ঢাকা। এমন সকালে ঘাটে দাঁড়ালে মনে হয় সময় এখানে একটু ধীরে চলে।

মাঝি কোনো তাড়াহুড়ো ছাড়াই নৌকার বাঁধন খুলে দিলেন। বৈঠা পানিতে পড়ার ছলাৎ ছলাৎ শব্দ ছাড়া চারপাশে আর কোনো আওয়াজ নেই। দূরের আকাশটা রুপালি আর ধূসর রঙে মিশে আছে।

## ছোট নৌকা, বড় শান্তি

আমরা প্রায়ই ভাবি আনন্দ মানে বড় কোনো আয়োজন বা দূরদেশের ভ্রমণ। অথচ এক কাপ গরম চা হাতে নিয়ে বৃষ্টির পরের ঠান্ডা বাতাস গায়ে মাখা—এই সাধারণ মুহূর্তগুলোই মনকে সবচেয়ে বেশি হালকা করে।

> প্রকৃতি কখনো কথা বলে না, তবু তার কাছে বসলে মনের সব অস্থির প্রশ্নগুলো ধীরে ধীরে শান্ত হয়ে যায়।

ফিরে আসার সময় খেয়াল করলাম, পুরো সকাল জুড়ে এক বারও ফোন দেখা হয়নি। ক্যামেরায় ছবি তোলার চেয়ে চোখে দেখে নেওয়া সেই দৃশ্যটাই মনে অনেক বেশি দিন থেকে যাবে।`,
  },
  {
    title: 'Notes From an Afternoon Inside a Heritage Bookshop',
    subtitle:
      'On cedar shelves, handwritten margin notes, and the unexpected comfort of rooms built purely for slow reading.',
    category: 'Culture',
    author: 'Nadia Rahman',
    coverImage: '/src/assets/images/story_old_bookshop_1798538767357.jpg',
    featured: false,
    content: `Every good independent bookshop has its own temperature and scent. Step past the heavy wooden door and the traffic noise fades into a softened hum, replaced by the quiet weight of paper, linen bindings, and teak shelving.

Unlike digital recommendations that mirror what you already clicked last week, physical shelves invite fortunate accidents. You reach for a collection of travel essays and leave with a slim poetry volume tucked beside it simply because the spine caught the afternoon light.

## The Beauty of Borrowed Time

My favorite discovery that afternoon was a weathered paperback whose previous owner had underlined a single sentence in pencil on page forty-two. No name, no date—just a quiet gesture passed forward across decades between two strangers.

> A physical book remembers the hands that held it, the rainy afternoons it waited through, and the corners folded in quiet agreement.

We spend so much energy chasing what is newest and fastest. Stepping into a room filled with patient, enduring work reminds us that good ideas do not expire after twenty-four hours.`,
  },
  {
    title: 'Handmade Imperfection and the Art of Slow Craft',
    subtitle:
      'Lessons from a local stoneware studio on patience, repetition, and allowing natural flaws to remain visible.',
    category: 'Stories',
    author: 'Tanvir Hossain',
    coverImage: '/src/assets/images/story_craft_ceramic_1798538766073.jpg',
    featured: false,
    content: `On a wide table draped in unbleached linen sit six green-glazed vessels. From across the room they look like twins, yet each carries its own gentle ridge where the potter's thumb lifted away before the kiln dried the clay.

In a world of factory symmetry, those small variations feel deeply human. When you pour tea from a mug shaped by hand, you notice the balance of the handle and the warmth moving slowly through the wall of the cup.

## Trusting the Process

Learning any craft requires sitting comfortably with early mistakes. The potter told me she still keeps her first uneven bowl on the upper shelf—not out of embarrassment, but as proof that every steady skill begins slightly off-center.

> What makes an object worth keeping for twenty years is rarely perfection; it is the care quietly pressed into it.

Whether you are baking bread, designing a website, or writing your first blog post, the courage to leave something sincere and imperfect in the world matters far more than waiting forever for flawless polish.`,
  },
  {
    title: 'Designing Calm Digital Spaces That Respect Attention',
    subtitle:
      'Why modern blogs and personal tools feel better when they trade endless popups for generous whitespace and clear type.',
    category: 'Technology',
    author: 'Rafiul Islam',
    coverImage: '/src/assets/images/story_minimal_workspace_1798538766154.jpg',
    featured: false,
    content: `Open most websites today and you are greeted by a chorus of interruptions: floating chat bubbles, newsletter modals arriving before you read a single sentence, and flashing alerts competing for a glance.

The best software feels closer to a well-lit desk. Nothing shouts for attention. Typography gives your eyes a clear path from headline to closing paragraph, and every control on the screen earns its place by helping you finish what you came to do.

## Simplicity Takes Discipline

Removing clutter is harder than adding features. Building a focused blog with clean margins, fast loading times, and real database persistence via Firestore forces honest decisions about what readers actually value.

> Calm technology leaves you feeling slightly more clear-headed when you close the tab than when you opened it.

When we treat a reader's attention as something borrowed with gratitude, the pages we build become places people genuinely enjoy returning to.`,
  },
];

export const RECOMMENDED_FIRESTORE_RULES = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Public blog posts
    match /posts/{postId} {
      allow read: if true;
      allow create, update, delete: if true;

      // Post comments subcollection
      match /comments/{commentId} {
        allow read: if true;
        allow create: if true;
        allow update, delete: if false;
      }
    }

    // Newsletter subscriptions
    match /newsletter/{subId} {
      allow create: if true;
      allow read, update, delete: if false;
    }
  }
}`;
