const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const distPath = path.join(__dirname, '../dist');
const sourcePath = path.join(distPath, 'index.html');
const serverEntryPath = path.join(__dirname, '../dist-ssr/entry-server.js');
const prDataPath = path.join(__dirname, '../public/pr-data.json');
const routeManifest = require('../src/data/route-manifest.json');
const siteOrigin = routeManifest.siteOrigin;
const routes = routeManifest.routes.map((route) => ({
  ...route,
  canonical: new URL(route.pathname, siteOrigin).href,
  robots: routeManifest.indexableRobots,
}));

const personSchema = {
  '@type': 'Person',
  '@id': `${siteOrigin}/#person`,
  name: 'Muhammed Haroon',
  alternateName: 'haroon0x',
  url: `${siteOrigin}/`,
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

const websiteSchema = {
  '@type': 'WebSite',
  '@id': `${siteOrigin}/#website`,
  url: `${siteOrigin}/`,
  name: 'Muhammed Haroon',
  description: 'Muhammed Haroon is an AI engineer in India building on-device memory, retrieval, and agent infrastructure.',
  publisher: { '@id': `${siteOrigin}/#person` },
  inLanguage: 'en',
};

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function replaceRequired(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`Missing ${label} in built index.html`);
  return html.replace(pattern, replacement);
}

function buildStructuredData(route) {
  const page = {
    '@type': route.schemaType,
    '@id': `${route.canonical}#webpage`,
    url: route.canonical,
    name: route.title,
    description: route.description,
    isPartOf: { '@id': `${siteOrigin}/#website` },
    inLanguage: 'en',
  };

  if (route.schemaType === 'ProfilePage') {
    page.mainEntity = { '@id': `${siteOrigin}/#person` };
  } else if (route.schemaType === 'TechArticle') {
    page.headline = route.headline ?? route.title;
    page.author = { '@id': `${siteOrigin}/#person` };
    page.about = { '@type': 'SoftwareSourceCode', name: route.about ?? route.headline ?? route.title };
  } else if (route.schemaType === 'BlogPosting') {
    page.headline = route.headline ?? route.title;
    page.datePublished = route.datePublished;
    page.author = { '@id': `${siteOrigin}/#person` };
    page.about = { '@id': `${siteOrigin}/#person` };
  } else {
    page.author = { '@id': `${siteOrigin}/#person` };
    page.about = { '@id': `${siteOrigin}/#person` };
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [personSchema, websiteSchema, page],
  }).replaceAll('<', '\\u003c');
}

function buildRouteHtml(source, route, content, prData) {
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);
  const canonical = escapeHtml(route.canonical);
  const robots = escapeHtml(route.robots);
  // Hydration data powers the home-page proof strip and the
  // pull-requests archive; embed it on every route so SSR counts
  // render immediately instead of flashing "--" placeholders.
  const serializedPRData = JSON.stringify(prData).replaceAll('<', '\\u003c');
  let html = source;

  html = replaceRequired(html, /<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`, 'title');
  html = replaceRequired(html, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${description}" />`, 'description');
  html = replaceRequired(html, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${canonical}" />`, 'canonical');
  html = replaceRequired(html, /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i, `<meta name="robots" content="${robots}" />`, 'robots');
  html = replaceRequired(html, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${title}" />`, 'Open Graph title');
  html = replaceRequired(html, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${description}" />`, 'Open Graph description');
  html = replaceRequired(html, /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${canonical}" />`, 'Open Graph URL');
  html = replaceRequired(html, /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${title}" />`, 'Twitter title');
  html = replaceRequired(html, /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${description}" />`, 'Twitter description');
  html = replaceRequired(html, /<script\s+id="structured-data"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i, `<script id="structured-data" type="application/ld+json">${buildStructuredData(route)}</script>`, 'structured data');
  html = replaceRequired(html, /<div\s+id="root"><\/div>/i, `<div id="root">${content}</div>`, 'root');
  html = replaceRequired(html, /<script\s+id="pr-data"\s+type="application\/json"><\/script>/i, `<script id="pr-data" type="application/json">${serializedPRData}</script>`, 'pull request data');

  return html;
}

async function main() {
  const { render } = await import(pathToFileURL(serverEntryPath).href);
  const source = fs.readFileSync(sourcePath, 'utf8');
  const prData = JSON.parse(fs.readFileSync(prDataPath, 'utf8'));

  for (const route of routes) {
    const content = render(route.pathname, prData);
    const outputPath = path.join(distPath, route.output);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    fs.writeFileSync(outputPath, buildRouteHtml(source, route, content, prData));
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
