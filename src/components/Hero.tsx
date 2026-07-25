import { useReducedMotion } from 'framer-motion';
import AsciiHands from './AsciiHands';
import { ActionLink, Heading, MonoLabel, Reveal, Section, Text } from '../ds';

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const scrollToWork = () => {
    document.getElementById('work')?.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <Section id="hero" className="relative flex min-h-[100svh] items-center pt-28 sm:pt-32">
      <div className="w-full border-b border-border pb-14 pt-10 sm:pb-20 lg:pb-24 lg:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(30rem,1.05fr)] lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-8 xl:gap-x-12">
          <Reveal trigger="mount" y={0} duration={0.8} delay={0.15} className="lg:col-start-1 lg:row-start-1">
            <Heading level={1} size="hero" uppercase className="max-w-5xl">
              Building ambitious systems, end to end.
            </Heading>
          </Reveal>
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <AsciiHands onExplore={scrollToWork} />
          </div>
          <Reveal trigger="mount" y={0} duration={0.8} delay={0.12} className="lg:col-start-1 lg:row-start-2">
            <div className="grid gap-8 border-t border-border pt-7 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-10">
              <Text size="lead" className="max-w-xl">
                I&apos;m Muhammed Haroon, an independent engineer focused on turning difficult ideas into reliable products.
              </Text>
              <MonoLabel
                size="sm"
                tracking="wide"
                tone="secondary"
                className="flex items-center gap-3 sm:justify-end"
              >
                <span className="h-2 w-2 rounded-full bg-accent" />
                Available for work
              </MonoLabel>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <ActionLink onClick={scrollToWork} tone="accent" arrow="down" underline className="gap-3">
                Explore selected work
              </ActionLink>
              <ActionLink href="https://github.com/haroon0x">GitHub</ActionLink>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
