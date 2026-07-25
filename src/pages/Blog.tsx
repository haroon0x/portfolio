import { ActionLink, Heading, MonoLabel, Reveal, Section, Text } from '../ds';

export default function Blog() {
  return (
    <Section as="main" id="main-content" className="min-h-[100svh] px-4 pb-24 pt-36 sm:pb-32 sm:pt-44 lg:pb-40">
      <section aria-labelledby="blog-title">
        <Reveal trigger="mount" y={0} className="grid gap-10 border-b border-border pb-14 sm:pb-20 lg:grid-cols-[minmax(0,1.45fr)_minmax(20rem,0.55fr)] lg:items-end lg:gap-20">
          <div>
            <MonoLabel as="p" size="xs" tracking="widest" tone="accent" className="mb-7">
              Writing / 00
            </MonoLabel>
            <Heading level={1} size="mega" uppercase id="blog-title" className="[word-spacing:0.12em]">
              Notes from the work.
            </Heading>
          </div>
          <Text size="lead" className="max-w-lg">
            Technical essays, build notes, and the decisions behind systems that have to survive contact with the real world.
          </Text>
        </Reveal>

        <Reveal trigger="mount" y={0} delay={0.1} className="grid gap-10 border-b border-border py-14 sm:py-20 lg:grid-cols-[5rem_minmax(0,0.8fr)_minmax(20rem,1.2fr)] lg:gap-12">
          <MonoLabel size="md" tracking="base" numeric>
            00
          </MonoLabel>
          <div>
            <MonoLabel as="p" size="xs" tracking="wide">
              Publication status
            </MonoLabel>
            <Heading level={2} size="subtitle" className="mt-4 [word-spacing:0.1em]">
              No published notes yet.
            </Heading>
          </div>
          <div className="lg:border-l lg:border-border lg:pl-10">
            <Text size="lead" className="max-w-2xl">
              This space is ready, but the writing is not being backfilled for appearances. Entries will arrive when there is something useful and complete to say.
            </Text>
            <Text tone="muted" className="mt-5 max-w-2xl">
              Until then, the open-source archive is the working record: shipped code, review history, and engineering decisions in public.
            </Text>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
              <ActionLink to="/pull-requests" tone="accent">
                Browse open-source work
              </ActionLink>
              <ActionLink to="/#work">Selected projects</ActionLink>
            </div>
          </div>
        </Reveal>
      </section>
    </Section>
  );
}
