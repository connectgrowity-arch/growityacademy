/**
 * SEO, Schema.org JSON-LD, Sitemap.xml, Robots.txt, and WordPress WXR XML Export utilities.
 */

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeBaseUrl(settings, req) {
  if (req && req.headers && req.headers.host) {
    const proto = req.headers['x-forwarded-proto'] || 'http';
    return `${proto}://${req.headers.host}`;
  }
  return String((settings && settings.baseUrl) || 'https://academy.growity.in').replace(/\/+$/, '');
}

function resolveRouteSeo(routePath, db, baseUrl) {
  const settings = db.settings || {};
  const seo = settings.seo || {};
  const pages = db.pages || {};
  const cleanPath = routePath === '/' ? '/' : routePath.replace(/\/+$/, '');

  let title = seo.defaultTitle || settings.siteTitle;
  let description = seo.defaultDescription || '';
  let keywords = seo.defaultKeywords || '';
  let ogType = 'website';
  let canonical = `${baseUrl}${cleanPath === '/' ? '/' : cleanPath}`;
  let activeView = 'home';
  let activePost = null;

  if (cleanPath === '/' || cleanPath === '/home') {
    const p = pages.home || {};
    title = p.seoTitle || title;
    description = p.seoDescription || description;
    activeView = 'home';
    canonical = `${baseUrl}/`;
  } else if (cleanPath === '/courses') {
    const p = pages.courses || {};
    title = p.seoTitle || `Courses | ${settings.siteTitle}`;
    description = p.seoDescription || description;
    activeView = 'courses';
  } else if (cleanPath === '/why-academy') {
    const p = pages['why-academy'] || {};
    title = p.seoTitle || `Why Growity Academy | ${settings.siteTitle}`;
    description = p.seoDescription || description;
    activeView = 'why-academy';
  } else if (cleanPath === '/contact') {
    const p = pages.contact || {};
    title = p.seoTitle || `Contact | ${settings.siteTitle}`;
    description = p.seoDescription || description;
    activeView = 'contact';
  } else if (cleanPath === '/blog') {
    const p = pages.blog || {};
    title = p.seoTitle || `Blog | ${settings.siteTitle}`;
    description = p.seoDescription || description;
    activeView = 'blog';
  } else if (cleanPath.startsWith('/blog/')) {
    const slug = decodeURIComponent(cleanPath.slice('/blog/'.length));
    const post = (db.posts || []).find((x) => x.slug === slug && x.status === 'published');
    if (post) {
      activeView = 'blog';
      activePost = post;
      ogType = 'article';
      title = post.seoTitle || `${post.title} | ${settings.siteTitle}`;
      description = post.seoDescription || post.excerpt || description;
      if (Array.isArray(post.tags) && post.tags.length) {
        keywords = post.tags.join(', ');
      }
    } else {
      activeView = 'blog';
    }
  }

  const orgSchema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: settings.siteTitle || 'Growity Academy',
    description: seo.defaultDescription,
    url: baseUrl,
    telephone: settings.displayPhone || '+91 79070 01715',
    email: settings.email || 'connect.growity@gmail.com',
    sameAs: [settings.linkedinUrl, settings.instagramUrl, settings.facebookUrl].filter(Boolean),
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.addressStreet || 'Kalpetta',
      addressLocality: settings.addressLocality || 'Wayanad',
      addressRegion: settings.addressRegion || 'Kerala',
      addressCountry: settings.addressCountry || 'IN'
    },
    areaServed: ['Wayanad', 'Kalpetta', 'Kerala', 'India']
  };

  const schemas = [orgSchema];

  if (activeView === 'home' || activeView === 'courses') {
    if (Array.isArray(db.faqs) && db.faqs.length) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: db.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer
          }
        }))
      });
    }
  }

  if (activeView === 'courses' && Array.isArray(db.courses)) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Growity Academy Courses',
      itemListElement: db.courses.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'Course',
          name: c.title,
          description: c.description,
          provider: {
            '@type': 'EducationalOrganization',
            name: settings.siteTitle || 'Growity Academy',
            sameAs: baseUrl
          }
        }
      }))
    });
  }

  if (activePost) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: activePost.title,
      description,
      author: {
        '@type': 'Person',
        name: activePost.author || 'Growity Editorial Team'
      },
      publisher: {
        '@type': 'Organization',
        name: settings.siteTitle || 'Growity Academy'
      },
      datePublished: activePost.publishedAt,
      dateModified: activePost.updatedAt || activePost.publishedAt,
      mainEntityOfPage: canonical
    });
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${baseUrl}/blog` },
        { '@type': 'ListItem', position: 3, name: activePost.title, item: canonical }
      ]
    });
  }

  const ogImageUrl = (seo.ogImage || '/assets/logo-dark.png').startsWith('http')
    ? seo.ogImage
    : `${baseUrl}${seo.ogImage || '/assets/logo-dark.png'}`;

  const robotsContent = seo.robotsIndex === false ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';

  const metaHtml = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<meta name="keywords" content="${escapeHtml(keywords)}">`,
    `<meta name="robots" content="${robotsContent}">`,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    seo.gscVerification ? `<meta name="google-site-verification" content="${escapeHtml(seo.gscVerification)}">` : '',
    `<meta property="og:type" content="${ogType}">`,
    `<meta property="og:site_name" content="${escapeHtml(settings.siteTitle || 'Growity Academy')}">`,
    `<meta property="og:locale" content="en_IN">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(ogImageUrl)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">`,
    ...schemas.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`)
  ].filter(Boolean).join('\n');

  return {
    title,
    description,
    canonical,
    activeView,
    activePost,
    metaHtml
  };
}

function generateSitemapXml(db, baseUrl) {
  const staticUrls = [
    { loc: `${baseUrl}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${baseUrl}/courses`, priority: '0.9', changefreq: 'weekly' },
    { loc: `${baseUrl}/why-academy`, priority: '0.8', changefreq: 'monthly' },
    { loc: `${baseUrl}/blog`, priority: '0.8', changefreq: 'daily' },
    { loc: `${baseUrl}/contact`, priority: '0.8', changefreq: 'monthly' }
  ];

  const postUrls = (db.posts || [])
    .filter((p) => p.status === 'published' && p.slug)
    .map((p) => ({
      loc: `${baseUrl}/blog/${encodeURIComponent(p.slug)}`,
      lastmod: (p.updatedAt || p.publishedAt || new Date().toISOString()).split('T')[0],
      priority: '0.7',
      changefreq: 'weekly'
    }));

  const urls = [...staticUrls, ...postUrls].map((u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function generateRobotsTxt(db, baseUrl) {
  const allow = (db.settings && db.settings.seo && db.settings.seo.robotsIndex === false) ? 'Disallow: /' : 'Allow: /';
  return `User-agent: *
${allow}
Disallow: /wp-admin
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
}

/**
 * Generates a WordPress WXR 1.2 XML export so posts and pages can be imported
 * directly into any standard WordPress installation via Tools -> Import -> WordPress.
 */
function generateWordPressWxr(db, baseUrl) {
  const siteTitle = escapeXml((db.settings && db.settings.siteTitle) || 'Growity Academy');
  const tagline = escapeXml((db.settings && db.settings.tagline) || '');
  const posts = (db.posts || []).map((p, i) => `  <item>
    <title>${escapeXml(p.title)}</title>
    <link>${escapeXml(`${baseUrl}/blog/${p.slug}`)}</link>
    <pubDate>${new Date(p.publishedAt || Date.now()).toUTCString()}</pubDate>
    <dc:creator><![CDATA[${p.author || 'admin'}]]></dc:creator>
    <guid isPermaLink="false">${escapeXml(`${baseUrl}/?p=${i + 100}`)}</guid>
    <description>${escapeXml(p.excerpt || '')}</description>
    <content:encoded><![CDATA[${p.content || ''}]]></content:encoded>
    <excerpt:encoded><![CDATA[${p.excerpt || ''}]]></excerpt:encoded>
    <wp:post_id>${i + 100}</wp:post_id>
    <wp:post_date>${new Date(p.publishedAt || Date.now()).toISOString().replace('T', ' ').slice(0, 19)}</wp:post_date>
    <wp:post_name>${escapeXml(p.slug)}</wp:post_name>
    <wp:status>${p.status === 'published' ? 'publish' : 'draft'}</wp:status>
    <wp:post_type>post</wp:post_type>
    <category domain="category" nicename="${escapeXml((p.category || 'general').toLowerCase().replace(/[^a-z0-9]+/g, '-'))}"><![CDATA[${p.category || 'General'}]]></category>
  </item>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0"
  xmlns:excerpt="http://wordpress.org/export/1.2/excerpt/"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:wfw="http://wellformedweb.org/CommentAPI/"
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:wp="http://wordpress.org/export/1.2/">
<channel>
  <title>${siteTitle}</title>
  <link>${escapeXml(baseUrl)}</link>
  <description>${tagline}</description>
  <language>en-IN</language>
  <wp:wxr_version>1.2</wp:wxr_version>
${posts}
</channel>
</rss>
`;
}

module.exports = {
  escapeHtml,
  normalizeBaseUrl,
  resolveRouteSeo,
  generateSitemapXml,
  generateRobotsTxt,
  generateWordPressWxr
};
