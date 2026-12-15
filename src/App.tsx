import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'framer-motion';
import ScrollProgress from './components/ScrollProgress';
import AppErrorBoundary from './components/AppErrorBoundary';
import Header from './components/Header';
import Footer from './components/Footer';
import SoundProvider from './components/SoundProvider';
import Home from './pages/Home';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import CaseStudy from './pages/CaseStudy';
import PullRequests from './pages/PullRequests';
import NotFound from './pages/NotFound';
import type { PRData } from './data/prData';
import routeManifest from './data/route-manifest.json';

const SITE_ORIGIN = routeManifest.siteOrigin;

type SchemaType = 'ProfilePage' | 'Blog' | 'BlogPosting' | 'CollectionPage' | 'TechArticle' | 'WebPage';

interface RouteMetadata {
  title: string;
  description: string;
  schemaType: SchemaType;
  robots: string;
  headline?: string;
  datePublished?: string;
  about?: string;
}

const PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': `${SITE_ORIGIN}/#person`,
  name: 'Muhammed Haroon',
  alternateName: 'haroon0x',
  url: `${SITE_ORIGIN}/`,
  jobTitle: 'AI Engineer',
  sameAs: [
    'https://github.com/haroon0x',
    'https://linkedin.com/in/muhammed-haroon-0399962b8',
    'https://x.com/haroon0x',
  ],
  knowsAbout: [
    'Artificial intelligence',
    'Machine learning',
    'Developer tools',
    'Distributed systems',
    'Open-source software',
  ],
};

const WEBSITE_SCHEMA = {
  '@type': 'WebSite',
  '@id': `${SITE_ORIGIN}/#website`,
  url: `${SITE_ORIGIN}/`,
  name: 'Muhammed Haroon',
  description: 'Muhammed Haroon is an AI engineer in India building on-device memory, retrieval, and agent infrastructure.',
  publisher: { '@id': `${SITE_ORIGIN}/#person` },
  inLanguage: 'en',
};

const ROUTE_METADATA = Object.fromEntries(
  routeManifest.routes.map((route) => [
    route.pathname,
    { ...route, robots: routeManifest.indexableRobots } as RouteMetadata,
  ]),
) as Record<string, RouteMetadata>;

const NOT_FOUND_METADATA: RouteMetadata = {
  title: 'Page Not Found | Muhammed Haroon',
  description: "The requested page could not be found on Muhammed Haroon's portfolio.",
  schemaType: 'WebPage',
  robots: 'noindex, nofollow',
};

function createStructuredData(pathname: string, metadata: RouteMetadata) {
  const url = new URL(pathname, SITE_ORIGIN).href;
  const page: Record<string, unknown> = {
    '@type': metadata.schemaType,
    '@id': `${url}#webpage`,
    url,
    name: metadata.title,
    description: metadata.description,
    isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    inLanguage: 'en',
  };

  if (metadata.schemaType === 'ProfilePage') {
    page.mainEntity = { '@id': `${SITE_ORIGIN}/#person` };
  } else if (metadata.schemaType === 'TechArticle') {
    page.headline = metadata.headline ?? metadata.title;
    page.author = { '@id': `${SITE_ORIGIN}/#person` };
    page.about = { '@type': 'SoftwareSourceCode', name: metadata.about ?? metadata.headline ?? metadata.title };
  } else if (metadata.schemaType === 'BlogPosting') {
    page.headline = metadata.headline ?? metadata.title;
    page.datePublished = metadata.datePublished;
    page.author = { '@id': `${SITE_ORIGIN}/#person` };
    page.about = { '@id': `${SITE_ORIGIN}/#person` };
  } else if (metadata.schemaType !== 'WebPage') {
    page.author = { '@id': `${SITE_ORIGIN}/#person` };
    page.about = { '@id': `${SITE_ORIGIN}/#person` };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [PERSON_SCHEMA, WEBSITE_SCHEMA, page],
  };
}

function RouteScrollManager() {
  const { pathname, hash } = useLocation();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (hash) return undefined;
    const timer = window.setTimeout(
      () => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      },
      shouldReduceMotion ? 0 : 150,
    );
    return () => window.clearTimeout(timer);
  }, [pathname, hash, shouldReduceMotion]);

  return null;
}

function RouteMetadataManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalizedPathname = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    const metadata = ROUTE_METADATA[normalizedPathname] ?? NOT_FOUND_METADATA;
    const pageUrl = new URL(normalizedPathname, SITE_ORIGIN).href;
    const updateMeta = (selector: string, content: string) => {
      document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content);
    };

    document.title = metadata.title;
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', pageUrl);
    updateMeta('meta[name="description"]', metadata.description);
    updateMeta('meta[property="og:title"]', metadata.title);
    updateMeta('meta[property="og:description"]', metadata.description);
    updateMeta('meta[property="og:url"]', pageUrl);
    updateMeta('meta[name="twitter:title"]', metadata.title);
    updateMeta('meta[name="twitter:description"]', metadata.description);
    updateMeta('meta[name="robots"]', metadata.robots);
    const structuredData = document.querySelector<HTMLScriptElement>('#structured-data');
    if (structuredData) {
      structuredData.textContent = JSON.stringify(createStructuredData(normalizedPathname, metadata)).replaceAll('<', '\\u003c');
    }
  }, [pathname]);

  return null;
}

function AnimatedRoutes({ initialPRData }: { initialPRData?: PRData }) {
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();
  const enterTransition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.22, delay: 0.14, ease: [0.16, 1, 0.3, 1] as const };
  const exitTransition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.15, ease: [0.7, 0, 0.84, 0] as const };
  const wipeTransition = shouldReduceMotion
    ? { duration: 0 }
    : {
        duration: 0.36,
        times: [0, 0.42, 1],
        ease: [
          [0.76, 0, 0.24, 1],
          [0.16, 1, 0.3, 1],
        ] as const,
      };

  return (
    <>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={location.pathname}
          initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10, transition: exitTransition }}
          transition={enterTransition}
        >
          <Routes location={location}>
            <Route path="/" element={<Home initialData={initialPRData} />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="/work/:slug" element={<CaseStudy />} />
            <Route path="/pull-requests" element={<PullRequests initialData={initialPRData} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      <motion.div
        key={`${location.pathname}-wipe`}
        aria-hidden="true"
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={{
          clipPath: shouldReduceMotion
            ? 'inset(0% 0% 100% 0%)'
            : ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 100% 0%)'],
        }}
        transition={wipeTransition}
        className="pointer-events-none fixed inset-0 z-40 bg-surface"
      />
    </>
  );
}

function AppShell({ initialPRData }: { initialPRData?: PRData }) {
  return (
    <>
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <RouteScrollManager />
      <RouteMetadataManager />
      <div className="site-shell">
        <AppErrorBoundary>
          <SoundProvider>
            <MotionConfig reducedMotion="user">
              <div className="min-h-[100dvh] text-text-primary">
                <ScrollProgress />
                <Header />
                <AnimatedRoutes initialPRData={initialPRData} />
                <Footer />
              </div>
            </MotionConfig>
          </SoundProvider>
        </AppErrorBoundary>
      </div>
    </>
  );
}

export function AppContent({ initialPRData }: { initialPRData?: PRData }) {
  return <AppShell initialPRData={initialPRData} />;
}

function App({ initialPRData }: { initialPRData?: PRData }) {
  return (
    <Router>
      <AppContent initialPRData={initialPRData} />
    </Router>
  );
}

export default App;
