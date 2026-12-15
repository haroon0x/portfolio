import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ActionLink, Heading, MonoLabel, Reveal, Section, Text } from '../ds';
import { getPost, POSTS } from '../data/posts';
import NotFound from './NotFound';

export default function BlogPost() {
  const { slug } = useParams();
  const post = getPost(slug);

  if (!post) return <NotFound />;

  const postIndex = POSTS.findIndex((item) => item.slug === post.slug);

  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <Section as="main" id="main-content" className="min-h-[100svh] pb-24 pt-32 sm:pb-32 sm:pt-40 lg:pb-40">
        <section aria-labelledby="post-title">
          <Reveal trigger="mount" y={20}>
            <Link
              to="/blog"
              className="inline-flex min-h-11 items-center gap-2 font-mono text-label uppercase tracking-label text-text-secondary transition-colors duration-fast hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All notes
            </Link>
            <MonoLabel as="p" tracking="widest" className="mt-8">
              Notes / {String(postIndex + 1).padStart(2, '0')}
            </MonoLabel>
            <Heading level={1} size="display" id="post-title" className="mt-6 max-w-5xl">
              {post.title}
            </Heading>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-y border-border py-4">
              <p className="font-mono text-label uppercase tracking-label-wide text-text-secondary">
                Haroon{' '}
                <span className="text-text-muted">
                  · <time dateTime={post.dateISO}>{post.dateLabel}</time> · {post.readingMinutes} min read
                </span>
              </p>
              <ActionLink href={post.sourceUrl} size="sm" tone="accent">
                Read on X
              </ActionLink>
            </div>
          </Reveal>

          <article className="mx-auto mt-12 max-w-[42rem] sm:mt-16">
            {post.blocks.map((block, index) => (
              <Reveal key={`${block.type}-${index}`} amount={0.15} y={12} delay={Math.min(index * 0.03, 0.2)}>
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
              <div className="mt-14 border-t border-border pt-8">
                <p className="font-heading text-2xl font-medium tracking-[-0.02em] text-text-primary">Haroon</p>
                <p className="mt-3 max-w-md text-sm leading-6 text-text-muted">{post.bio}</p>
              </div>
            </Reveal>
          </article>

          <Reveal amount={0.15} y={12}>
            <div className="mx-auto mt-16 flex max-w-[42rem] flex-wrap gap-x-8 gap-y-4 border-t border-border pt-8">
              <ActionLink to="/blog" arrow="none">
                ← All notes
              </ActionLink>
              <ActionLink href={post.sourceUrl} tone="accent">
                Originally published on X
              </ActionLink>
              <ActionLink to="/pull-requests">Browse the archive</ActionLink>
            </div>
          </Reveal>
        </section>
      </Section>
    </div>
  );
}
