import { ActionLink, Reveal, Section, Text } from '../ds';

export default function Blog() {
  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <Section as="main" id="main-content" className="min-h-[100svh] pb-24 pt-36 sm:pb-32 sm:pt-44 lg:pb-40">
      <section aria-labelledby="blog-title">
        <Reveal trigger="mount" y={0} className="border-b border-border pb-10 sm:pb-14">
          <h1
            id="blog-title"
            className="text-mega font-medium leading-[0.82] tracking-[-0.07em] text-text-primary"
          >
            Notes<span className="text-accent">.</span>
          </h1>
        </Reveal>

        <div className="grid gap-10 border-b border-border py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <p className="max-w-xl text-subtitle font-medium leading-[1] tracking-[-0.05em] text-text-primary">
            Nothing published yet.
          </p>
          <div className="lg:border-l lg:border-border lg:pl-10">
            <Text size="lead" className="max-w-md">
              The open-source archive is the current record.
            </Text>
            <div className="mt-7 flex flex-wrap gap-x-8 gap-y-4">
              <ActionLink to="/pull-requests" tone="accent">
                Browse the archive
              </ActionLink>
              <ActionLink to="/#work">Selected work</ActionLink>
            </div>
          </div>
        </div>
      </section>
      </Section>
    </div>
  );
}
