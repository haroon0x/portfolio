import { ActionLink, Heading, MonoLabel, Section, Text } from '../ds';

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <Section as="main" id="main-content" className="flex min-h-[100svh] items-center pt-28 sm:pt-32">
      <div className="w-full border-y border-border py-20 text-center sm:py-28">
        <MonoLabel as="p" tracking="widest">
          404: Wrong address
        </MonoLabel>
        <Heading level={1} size="display" className="mx-auto mt-5 max-w-4xl">
          This page does not exist.
        </Heading>
        <Text size="lead" className="mx-auto mt-10 max-w-xl">
          The link got you here. The page did not follow.
        </Text>
        <div className="mt-14 flex flex-wrap justify-center gap-x-8 gap-y-4">
          <ActionLink to="/" tone="accent" underline arrow="none">
            Back to the homepage
          </ActionLink>
          <ActionLink to="/pull-requests" arrow="none">
            See the open-source work instead
          </ActionLink>
        </div>
      </div>
      </Section>
    </div>
  );
}
