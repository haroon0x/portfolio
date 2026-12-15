export type PostBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; attribution: string; text: string };

export interface Post {
  slug: string;
  order: string;
  title: string;
  summary: string;
  dateLabel: string;
  dateISO: string;
  readingMinutes: number;
  sourceUrl: string;
  bio: string;
  blocks: PostBlock[];
}

export const POSTS: Post[] = [
  {
    slug: 'can-an-llm-learn-someones-taste',
    order: '01',
    title: 'Can an LLM learn someone’s taste?',
    summary:
      'If a model imitates Shakespeare’s choices, has it learned his taste? Notes on preference, judgment, and what patterns cannot reproduce.',
    dateLabel: 'Dec 6, 2026',
    dateISO: '2026-12-06',
    readingMinutes: 2,
    sourceUrl: 'https://x.com/haroon0x/status/2129614693480481109',
    bio: 'Haroon is an AI engineer building memory, retrieval, and agent systems. Previously at Notice AI and Brace.',
    blocks: [
      {
        type: 'paragraph',
        text: 'This essay revolves around one question: can taste be distilled by an LLM?',
      },
      {
        type: 'paragraph',
        text: 'If an LLM learned from everything Shakespeare ever wrote, could it make the choices he would have made on a blank page, or would it only know how to sound like him?',
      },
      {
        type: 'paragraph',
        text: 'The same question applies to Marcus Aurelius. Train a model on enough of his writing, or run it through some magic taste-distillation process, and at some point it will generate sentences that read like his. But calling that what Marcus Aurelius himself would think in a given context would be false.',
      },
      {
        type: 'paragraph',
        text: 'I never expected to write a blog. This is not writing for the sake of writing. It is something that took shape along the way, naturally.',
      },
      { type: 'heading', text: 'What is taste?' },
      { type: 'paragraph', text: 'Oxford defines taste as:' },
      {
        type: 'quote',
        attribution: 'Oxford',
        text: '“a person’s ability to choose things that people recognize as being of good quality or appropriate.”',
      },
      { type: 'paragraph', text: 'Collins English Dictionary calls it:' },
      {
        type: 'quote',
        attribution: 'Collins English Dictionary',
        text: '“the ability to make discerning judgments about aesthetic, artistic, and intellectual matters.”',
      },
      {
        type: 'paragraph',
        text: 'Where does that ability come from? And if we can reproduce someone’s choices, have we reproduced the taste that produced them?',
      },
      {
        type: 'paragraph',
        text: 'We can have preferences about almost anything, but I do not think we have taste in everything we do. Maybe taste is closer to a gift, like intelligence or creativity: something that shows up in how a person works at their craft.',
      },
      {
        type: 'paragraph',
        text: 'Saying that someone has taste in everything is too broad. Anyone can have a preference. Preference is what a person likes; taste also involves judgment and a good outcome.',
      },
      {
        type: 'paragraph',
        text: 'So if you can replicate a person’s patterns, have you replicated their taste?',
      },
      {
        type: 'paragraph',
        text: 'If judgment is part of it, the question becomes sharper: can an LLM, or another person, have Shakespeare’s judgment, or can it be replicated in some way?',
      },
      {
        type: 'paragraph',
        text: 'I do not think so, but I am comfortable leaving the question open. If you read this far, my intention was simply to make you pause and think.',
      },
      {
        type: 'paragraph',
        text: 'I do not want my answer to be the one you walk away with just because I wrote it.',
      },
    ],
  },
];

export function getPost(slug: string | undefined) {
  return POSTS.find((post) => post.slug === slug);
}
