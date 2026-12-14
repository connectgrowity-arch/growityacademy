/**
 * Builds a complete static version of the Growity Academy website
 * in the repository root for GitHub Pages deployment (academy.growity.in).
 */

const fs = require('fs');
const path = require('path');
const { createDefaultData } = require('./lib/default-data');
const {
  escapeHtml,
  resolveRouteSeo,
  generateSitemapXml,
  generateRobotsTxt
} = require('./lib/seo');

const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DB_PATH = path.join(ROOT_DIR, 'data', 'db.json');

function loadData() {
  if (fs.existsSync(DB_PATH)) {
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  }
  return createDefaultData();
}

function buildPublicBootstrap(db) {
  const s = db.settings || {};
  return {
    staticMode: true,
    settings: {
      siteTitle: s.siteTitle,
      tagline: s.tagline,
      baseUrl: s.baseUrl,
      whatsappNumber: s.whatsappNumber,
      displayPhone: s.displayPhone,
      email: s.email,
      websiteUrl: s.websiteUrl || s.baseUrl,
      linkedinUrl: s.linkedinUrl,
      instagramUrl: s.instagramUrl,
      facebookUrl: s.facebookUrl,
      location: s.location,
      agencyText: s.agencyText,
      footerTagline: s.footerTagline,
      defaultTheme: s.defaultTheme,
      announcementBar: s.announcementBar,
      seo: {
        titleTemplate: s.seo && s.seo.titleTemplate,
        defaultTitle: s.seo && s.seo.defaultTitle,
        defaultDescription: s.seo && s.seo.defaultDescription,
        ga4Id: s.seo && s.seo.ga4Id,
        metaPixelId: s.seo && s.seo.metaPixelId
      },
      crmPublic: {
        autoOpenWhatsApp: !(s.crm && s.crm.autoOpenWhatsApp === false)
      }
    },
    pages: db.pages || {},
    courses: db.courses || [],
    stats: db.stats || [],
    modules: db.modules || [],
    faqs: db.faqs || [],
    testimonials: db.testimonials || [],
    posts: (db.posts || []).filter((p) => p.status === 'published')
  };
}

function buildTrackingScripts(seo) {
  const parts = [];
  if (seo && seo.ga4Id) {
    const id = escapeHtml(seo.ga4Id.trim());
    parts.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');</script>`);
  }
  if (seo && seo.metaPixelId) {
    const pid = escapeHtml(seo.metaPixelId.trim());
    parts.push(`<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pid}');fbq('track','PageView');</script>`);
  }
  return parts.join('\n');
}

function buildStaticSnapshot(db, routeInfo) {
  const p = db.pages || {};
  if (routeInfo.activePost) {
    const post = routeInfo.activePost;
    return `<article class="ssr-article" data-ssr="true"><h1>${escapeHtml(post.title)}</h1><p>${escapeHtml(post.excerpt || '')}</p><div>${post.content || ''}</div></article>`;
  }
  if (routeInfo.activeView === 'courses') {
    const cp = p.courses || {};
    return `<section data-ssr="true"><h1>${escapeHtml(cp.heading)}</h1><p>${escapeHtml(cp.lead)}</p></section>`;
  }
  if (routeInfo.activeView === 'why-academy') {
    const wp = p['why-academy'] || {};
    return `<section data-ssr="true"><h1>${escapeHtml(wp.heading)}</h1><p>${escapeHtml(wp.lead)}</p></section>`;
  }
  if (routeInfo.activeView === 'blog') {
    const bp = p.blog || {};
    return `<section data-ssr="true"><h1>${escapeHtml(bp.heading)}</h1><p>${escapeHtml(bp.lead)}</p></section>`;
  }
  if (routeInfo.activeView === 'contact') {
    const ct = p.contact || {};
    return `<section data-ssr="true"><h1>${escapeHtml(ct.heading)}</h1><p>${escapeHtml(ct.lead)}</p></section>`;
  }
  const hp = p.home || {};
  return `<section data-ssr="true"><h1>${escapeHtml(hp.heroPrefix)} ${escapeHtml((hp.rotatingWords || [])[0] || 'AI digital marketing')}. ${escapeHtml(hp.heroHighlight)}</h1><p>${escapeHtml(hp.heroLead)}</p></section>`;
}

function renderHtmlForRoute(template, db, baseUrl, routePath, outRelPath, useExplicitRoute = true) {
  const routeInfo = resolveRouteSeo(routePath, db, baseUrl);
  const bootstrap = buildPublicBootstrap(db);
  const trackingHtml = buildTrackingScripts(db.settings && db.settings.seo);
  const snapshot = buildStaticSnapshot(db, routeInfo);

  const payload = {
    ...bootstrap,
    initialPostSlug: routeInfo.activePost ? routeInfo.activePost.slug : null,
    isAdmin: false
  };
  if (useExplicitRoute) {
    payload.initialRoute = routePath;
  }

  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c');
  const html = template
    .replace('<!--SEO_META-->', `${routeInfo.metaHtml}\n${trackingHtml}`)
    .replace('<!--CMS_BOOTSTRAP-->', `<script>window.__CMS_BOOTSTRAP__=${safeJson};</script>`)
    .replace('<!--SSR_SNAPSHOT-->', `<noscript>${snapshot}</noscript>`);

  const outFile = path.join(ROOT_DIR, outRelPath);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html, 'utf8');
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function main() {
  const db = loadData();
  const baseUrl = String((db.settings && db.settings.baseUrl) || 'https://academy.growity.in').replace(/\/+$/, '');
  const domain = baseUrl.replace(/^https?:\/\//i, '').split('/')[0];
  const template = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');

  // Copy static assets, CSS, and frontend JS to root for GitHub Pages
  copyDir(path.join(PUBLIC_DIR, 'assets'), path.join(ROOT_DIR, 'assets'));
  fs.mkdirSync(path.join(ROOT_DIR, 'css'), { recursive: true });
  fs.copyFileSync(path.join(PUBLIC_DIR, 'css', 'style.css'), path.join(ROOT_DIR, 'css', 'style.css'));
  fs.mkdirSync(path.join(ROOT_DIR, 'js'), { recursive: true });
  fs.copyFileSync(path.join(PUBLIC_DIR, 'js', 'site.js'), path.join(ROOT_DIR, 'js', 'site.js'));

  // Render static routes
  renderHtmlForRoute(template, db, baseUrl, '/', 'index.html', true);
  renderHtmlForRoute(template, db, baseUrl, '/', '404.html', false);
  renderHtmlForRoute(template, db, baseUrl, '/courses', path.join('courses', 'index.html'), true);
  renderHtmlForRoute(template, db, baseUrl, '/why-academy', path.join('why-academy', 'index.html'), true);
  renderHtmlForRoute(template, db, baseUrl, '/blog', path.join('blog', 'index.html'), true);
  renderHtmlForRoute(template, db, baseUrl, '/contact', path.join('contact', 'index.html'), true);

  for (const post of (db.posts || []).filter((p) => p.status === 'published' && p.slug)) {
    renderHtmlForRoute(
      template,
      db,
      baseUrl,
      `/blog/${post.slug}`,
      path.join('blog', post.slug, 'index.html'),
      true
    );
  }

  // GitHub Pages config & SEO files
  fs.writeFileSync(path.join(ROOT_DIR, 'CNAME'), `${domain}\n`, 'utf8');
  fs.writeFileSync(path.join(ROOT_DIR, '.nojekyll'), '', 'utf8');
  fs.writeFileSync(path.join(ROOT_DIR, 'sitemap.xml'), generateSitemapXml(db, baseUrl), 'utf8');
  fs.writeFileSync(path.join(ROOT_DIR, 'robots.txt'), generateRobotsTxt(db, baseUrl), 'utf8');

  console.log(`Static GitHub Pages build generated for ${baseUrl}`);
}

main();
