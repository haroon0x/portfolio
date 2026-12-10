import DitherField from '../components/DitherField';
import { ActionLink, Heading, MonoLabel, Reveal, Section, Text } from '../ds';

const SOURCE_URL = 'https://x.com/haroon0x/status/2129614693480481109';

type Block =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'quote'; attribution: string; text: string };

const BLOCKS: Block[] = [
  {
    type: 'paragraph',
    text: 'this whole blog revolves around one question: can taste be distilled by an llm?',
  },
  {
    type: 'paragraph',
    text: 'if an llm learned from everything Shakespeare ever wrote, could it make the choices he would have made on a blank page, or would it just know how to sound like him?',
  },
  {
    type: 'paragraph',
    text: 'Will it be able to think as Marcus Aurelius if we somehow train it on enough data or some magic taste distillation process on the exhaustive data of marcus aurelius. We would think that at some point it will be generating (mimicking) just as marcus aurelius would do. but to say that that is what marcus aurelius would himself would think for the given context would be false.',
  },
  {
    type: 'paragraph',
    text: 'I never thought I would ever write a blog or something like this. This is not being written for the sake of writing. It is something that happened, or formulated, along the way. Something that came about naturally.',
  },
  { type: 'heading', text: 'Taste, what is it?' },
  { type: 'paragraph', text: 'Oxford defines taste as:' },
  {
    type: 'quote',
    attribution: 'Oxford',
    text: '“a person’s ability to choose things that people recognize as being of good quality or appropriate.”',
  },
  { type: 'paragraph', text: 'Collins English Dictionary:' },
  {
    type: 'quote',
    attribution: 'Collins English Dictionary',
    text: '“the ability to make discerning judgments about aesthetic, artistic, and intellectual matters”',
  },
  {
    type: 'paragraph',
    text: 'But where does that ability come from? And if we can reproduce someone’s choices, have we reproduced the taste that produced them?',
  },
  {
    type: 'paragraph',
    text: 'We can have preferences about almost anything, but I don’t think we have taste in everything we do. Maybe taste is a kind of gift, like intelligence or creativity, that shows up in the way someone works at their craft.',
  },
  {
    type: 'paragraph',
    text: 'Saying that a person has taste in everything is too broad and a person can have a preference in anything. Preference is more what a person likes and taste involves lot a judgement and good outcome/result',
  },
  {
    type: 'paragraph',
    text: 'if you can replicate the patterns of a person, have you replicated the taste?',
  },
  {
    type: 'paragraph',
    text: 'If judgement also comes in there. now back to the thought experiment - now can an llm or person have the judgement or that taste that Shakespeare has or can it be replicated in some way?',
  },
  {
    type: 'paragraph',
    text: "i don't think so, but i'm okay leaving the question open. if you read all this till now my intention was to just make you ponder and think that's all yk.",
  },
  {
    type: 'paragraph',
    text: "i don't want my answer to be the one you walk away with just because i wrote this.",
  },
];

export default function Blog() {
  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <Section as="main" id="main-content" className="min-h-[100svh] pb-24 pt-36 sm:pb-32 sm:pt-44 lg:pb-40">
        <section aria-labelledby="blog-title">
          <Reveal trigger="mount" y={24}>
            <MonoLabel as="p" tracking="widest">
              Notes / 01 entry
            </MonoLabel>
            <Heading level={1} size="display" id="blog-title" className="mt-6 max-w-4xl">
              can an llm learn someone’s taste?
            </Heading>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-y border-border py-4">
              <p className="font-mono text-label uppercase tracking-label-wide text-text-secondary">
                Haroon <span className="text-text-muted">· Dec 6, 2026 · 2 min read</span>
              </p>
              <ActionLink href={SOURCE_URL} size="sm" tone="accent">
                Read on X
              </ActionLink>
            </div>
          </Reveal>

          <article className="mx-auto mt-12 max-w-[42rem] sm:mt-16">
            {BLOCKS.map((block, index) => (
              <Reveal key={index} amount={0.15} y={12} delay={Math.min(index * 0.03, 0.2)}>
                {block.type === 'paragraph' && (
                  <Text
                    size="lead"
                    className={
                      index === 0
                        ? 'mt-0 first-letter:float-left first-letter:mr-3 first-letter:font-heading first-letter:text-6xl first-letter:font-medium first-letter:leading-[0.85] first-letter:text-accent'
                        : 'mt-7'
                    }
                  >
                    {block.text}
                  </Text>
                )}
                {block.type === 'heading' && (
                  <h2 className="mt-14 font-heading text-3xl font-medium tracking-[-0.03em] text-text-primary sm:text-4xl">
                    {block.text}
                  </h2>
                )}
                {block.type === 'quote' && (
                  <figure className="mt-8 border-l-2 border-accent pl-6 sm:pl-8">
                    <blockquote className="font-heading text-xl font-medium leading-snug tracking-[-0.02em] text-text-primary sm:text-2xl">
                      {block.text}
                    </blockquote>
                    <figcaption className="mt-3 font-mono text-label uppercase tracking-label-wide text-text-muted">
                      {block.attribution}
                    </figcaption>
                  </figure>
                )}
              </Reveal>
            ))}

            <Reveal amount={0.15} y={12}>
              <p className="mt-14 font-heading text-2xl font-medium tracking-[-0.02em] text-text-primary">Haroon</p>
              <p className="mt-3 font-mono text-xs leading-5 text-text-muted">
                ~ ai dev | prev building @willainotice, prev @ brace.so · open to work if u'r founder who alr suspects
                i'm good then send me a problem to build
              </p>
            </Reveal>
          </article>

          <Reveal amount={0.15} y={12}>
            <div className="mx-auto mt-16 flex max-w-[42rem] flex-wrap gap-x-8 gap-y-4 border-t border-border pt-8">
              <ActionLink href={SOURCE_URL} tone="accent">
                Originally published on X
              </ActionLink>
              <ActionLink to="/pull-requests">Browse the archive</ActionLink>
            </div>
          </Reveal>

          <Reveal amount={0.15} y={16} className="mt-16">
            <div aria-hidden="true" className="h-[clamp(5rem,10vw,8rem)] border border-border">
              <DitherField scene="stars" palette="mono" pixelSize={3} speed={1.2} levels={3} fps={30} />
            </div>
          </Reveal>
        </section>
      </Section>
    </div>
  );
}
