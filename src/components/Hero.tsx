import { useReducedMotion } from 'framer-motion';
import AsciiHands from './AsciiHands';
import { StarDoodle, SquiggleDoodle } from './Doodles';
import { ActionLink, MonoLabel, Reveal, Section, Text } from '../ds';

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
          <Reveal
            trigger="mount"
            y={0}
            duration={0.8}
            delay={0.12}
            className="order-1 lg:order-none lg:col-start-1 lg:row-span-2 lg:row-start-1"
          >
            <div className="grid gap-8 border-t border-border pt-7 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-10">
              <div className="relative">
                <Text as="h1" size="lead" className="max-w-xl pr-10">
                  I&apos;m Haroon, an engineer focused on turning difficult ideas into reliable products.
                </Text>
                <StarDoodle className="absolute -top-3 right-0 h-6 w-6 sm:right-6 sm:h-7 sm:w-7" />
              </div>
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
            <Text size="base" tone="muted" className="mt-5 max-w-xl">
              Private AI, local-first tools, and reliable backend systems — Android to Go to Python,
              with the work shared in open source.
            </Text>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <ActionLink onClick={scrollToWork} tone="accent" arrow="down" underline className="gap-3">
                Explore selected work
              </ActionLink>
              <ActionLink to="/pull-requests">Open-source contributions</ActionLink>
            </div>
            <SquiggleDoodle className="mt-6 h-3 w-40 text-accent" />
          </Reveal>
          <div className="order-2 lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <AsciiHands onExplore={scrollToWork} />
          </div>
        </div>
      </div>
    </Section>
  );
}
