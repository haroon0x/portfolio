import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import DitherField from '../components/DitherField';
import { ActionLink, Heading, MonoLabel, Reveal, Section, Text } from '../ds';
import { POSTS } from '../data/posts';

export default function Blog() {
  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <Section as="main" id="main-content" className="min-h-[100svh] pb-24 pt-36 sm:pb-32 sm:pt-44 lg:pb-40">
        <section aria-labelledby="blog-title">
          <Reveal trigger="mount" y={24}>
            <MonoLabel as="p" tracking="widest">
              Writing / {String(POSTS.length).padStart(2, '0')} {POSTS.length === 1 ? 'essay' : 'essays'}
            </MonoLabel>
            <Heading level={1} size="display" id="blog-title" className="mt-6 max-w-4xl">
              Notes on AI, taste, and what sits under the demo.
            </Heading>
            <Text size="lead" tone="secondary" className="mt-8 max-w-2xl">
              Occasional writing on systems, judgment, and the engineering choices behind the work.
            </Text>
          </Reveal>

          <div className="mt-14 border-t border-border sm:mt-20">
            {POSTS.map((post, index) => (
              <Reveal key={post.slug} as="article" amount={0.15} y={12} delay={index * 0.05}>
                <Link
                  to={`/blog/${post.slug}`}
                  className="group grid gap-4 border-b border-border py-8 focus-visible:outline-offset-4 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:items-start sm:gap-8 sm:py-10"
                >
                  <MonoLabel as="p" size="sm" tracking="wide" className="flex flex-wrap gap-x-2 gap-y-1 sm:block">
                    <time dateTime={post.dateISO}>{post.dateLabel}</time>
                    <span className="text-text-muted sm:mt-2 sm:block">{post.readingMinutes} min read</span>
                  </MonoLabel>
                  <div className="min-w-0">
                    <Heading
                      level={2}
                      size="section"
                      className="max-w-2xl text-text-primary transition-colors duration-300 group-hover:text-accent"
                    >
                      {post.title}
                    </Heading>
                    <Text size="base" tone="secondary" className="mt-3 max-w-2xl">
                      {post.summary}
                    </Text>
                    <span className="mt-5 inline-flex items-center gap-2 font-mono text-label uppercase tracking-label text-text-secondary transition-colors duration-300 group-hover:text-accent">
                      Read essay
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="hidden h-4 w-4 text-text-muted transition-[color,transform] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent sm:block"
                  />
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal amount={0.15} y={12}>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
              <ActionLink to="/#work" hover="accent">
                Read the case studies
              </ActionLink>
              <ActionLink to="/pull-requests" hover="accent">
                Browse the open-source archive
              </ActionLink>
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
