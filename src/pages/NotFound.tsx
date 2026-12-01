import { ActionLink, Heading, MonoLabel, Section, Text } from '../ds';

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <Section as="main" id="main-content" className="flex min-h-[100svh] items-center pt-28 sm:pt-32">
      <div className="w-full border-y border-border py-14 sm:py-20">
        <MonoLabel as="p" tracking="widest">
          Error 404
        </MonoLabel>
        <Heading level={1} size="subtitle" className="mt-5 max-w-4xl">
          This page does not exist.
        </Heading>
        <Text size="lead" className="mt-8 max-w-xl">
          The address you followed is wrong, or the page it pointed to has moved.
        </Text>
        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
          <ActionLink to="/" tone="accent" underline>
            Back to the homepage
          </ActionLink>
          <ActionLink to="/pull-requests">Open-source contributions</ActionLink>
        </div>
      </div>
      </Section>
    </div>
  );
}
