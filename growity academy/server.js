/**
 * Growity Academy WordPress-Style CMS, SEO SSR Engine, and CRM Server.
 * Zero external dependencies — runs on built-in Node.js modules.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { createDefaultData } = require('./lib/default-data');
const { dispatchLeadToCRM } = require('./lib/crm');
const {
  escapeHtml,
  normalizeBaseUrl,
  resolveRouteSeo,
  generateSitemapXml,
  generateRobotsTxt,
  generateWordPressWxr
} = require('./lib/seo');

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT_DIR, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp'
};

function hashPassword(password, saltHex) {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function loadDb() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const seed = createDefaultData();
    seed.settings.admin.passwordHash = hashPassword('growity2026');
    seed.settings.admin.sessionSecret = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  const db = JSON.parse(raw);
  let dirty = false;
  if (!db.settings) {
    db.settings = createDefaultData().settings;
    dirty = true;
  }
  if (!db.settings.admin) {
    db.settings.admin = {};
    dirty = true;
  }
  if (!db.settings.admin.username) {
    db.settings.admin.username = 'admin';
    dirty = true;
  }
  if (!db.settings.admin.passwordHash) {
    db.settings.admin.passwordHash = hashPassword('growity2026');
    dirty = true;
  }
  if (!db.settings.admin.sessionSecret) {
    db.settings.admin.sessionSecret = crypto.randomBytes(32).toString('hex');
    dirty = true;
  }
  if (dirty) saveDb(db);
  return db;
}

function saveDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_PATH);
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = decodeURIComponent(v);
    }
  });
  return out;
}

function signSession(username, secret) {
  const payload = Buffer.from(JSON.stringify({
    u: username,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySession(token, secret) {
  if (!token || !secret) return null;
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch (_) {
    return null;
  }
}

function isAdminAuthenticated(req, db) {
  const cookies = parseCookies(req);
  const secret = db.settings && db.settings.admin && db.settings.admin.sessionSecret;
  return verifySession(cookies.growity_wp_session, secret);
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 2 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function buildPublicBootstrap(db) {
  const s = db.settings || {};
  return {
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

function buildSsrCrawlerSnapshot(db, routeInfo) {
  const p = db.pages || {};
  if (routeInfo.activePost) {
    const post = routeInfo.activePost;
    return `<article class="ssr-article" data-ssr="true">
      <h1>${escapeHtml(post.title)}</h1>
      <p>${escapeHtml(post.excerpt || '')}</p>
      <div>${post.content || ''}</div>
    </article>`;
  }
  if (routeInfo.activeView === 'courses') {
    const cp = p.courses || {};
    const list = (db.courses || []).map((c) => `<li><strong>${escapeHtml(c.title)}</strong>: ${escapeHtml(c.description)}</li>`).join('');
    const mods = (db.modules || []).map((m) => `<li><strong>${escapeHtml(m.t)}</strong> (${escapeHtml(m.w)}, ${escapeHtml(m.h)}): ${escapeHtml(m.i)}</li>`).join('');
    return `<section data-ssr="true"><h1>${escapeHtml(cp.heading)}</h1><p>${escapeHtml(cp.lead)}</p><ul>${list}</ul><h2>${escapeHtml(cp.flagshipHeading)}</h2><ul>${mods}</ul></section>`;
  }
  if (routeInfo.activeView === 'why-academy') {
    const wp = p['why-academy'] || {};
    const cards = (wp.cards || []).map((c) => `<li><strong>${escapeHtml(c.title)}</strong>: ${escapeHtml(c.description)}</li>`).join('');
    return `<section data-ssr="true"><h1>${escapeHtml(wp.heading)}</h1><p>${escapeHtml(wp.lead)}</p><ul>${cards}</ul></section>`;
  }
  if (routeInfo.activeView === 'blog') {
    const bp = p.blog || {};
    const items = (db.posts || [])
      .filter((x) => x.status === 'published')
      .map((x) => `<li><a href="/blog/${encodeURIComponent(x.slug)}">${escapeHtml(x.title)}</a> — ${escapeHtml(x.excerpt || '')}</li>`)
      .join('');
    return `<section data-ssr="true"><h1>${escapeHtml(bp.heading)}</h1><p>${escapeHtml(bp.lead)}</p><ul>${items}</ul></section>`;
  }
  if (routeInfo.activeView === 'contact') {
    const ct = p.contact || {};
    return `<section data-ssr="true"><h1>${escapeHtml(ct.heading)}</h1><p>${escapeHtml(ct.lead)}</p><p>${escapeHtml(db.settings.displayPhone)} — ${escapeHtml(db.settings.location)}</p></section>`;
  }
  const hp = p.home || {};
  return `<section data-ssr="true"><h1>${escapeHtml(hp.heroPrefix)} ${escapeHtml((hp.rotatingWords || [])[0] || 'AI digital marketing')}. ${escapeHtml(hp.heroHighlight)}</h1><p>${escapeHtml(hp.heroLead)}</p></section>`;
}

function servePublicSsrPage(req, res, pathname, db) {
  const templatePath = path.join(PUBLIC_DIR, 'index.html');
  let html = fs.readFileSync(templatePath, 'utf8');
  const baseUrl = normalizeBaseUrl(db.settings, req);
  const routeInfo = resolveRouteSeo(pathname, db, baseUrl);
  const bootstrap = buildPublicBootstrap(db);
  const trackingHtml = buildTrackingScripts(db.settings && db.settings.seo);
  const ssrFallback = buildSsrCrawlerSnapshot(db, routeInfo);
  const isLoggedIn = Boolean(isAdminAuthenticated(req, db));

  const safeJson = JSON.stringify({
    ...bootstrap,
    initialRoute: pathname,
    initialPostSlug: routeInfo.activePost ? routeInfo.activePost.slug : null,
    isAdmin: isLoggedIn
  }).replace(/</g, '\\u003c');

  html = html
    .replace('<!--SEO_META-->', `${routeInfo.metaHtml}\n${trackingHtml}`)
    .replace('<!--CMS_BOOTSTRAP-->', `<script>window.__CMS_BOOTSTRAP__=${safeJson};</script>`)
    .replace('<!--SSR_SNAPSHOT-->', `<noscript>${ssrFallback}</noscript>`);

  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache'
  });
  res.end(html);
}

function serveStaticFile(res, filePath) {
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(PUBLIC_DIR))) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(resolved).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = ext === '.png' || ext === '.svg' || ext === '.jpg'
    ? 'public, max-age=86400'
    : 'public, max-age=60';
  res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': cacheControl });
  fs.createReadStream(resolved).pipe(res);
}

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `post-${Date.now()}`;
}

function stripAdminSecrets(db) {
  const copy = JSON.parse(JSON.stringify(db));
  if (copy.settings && copy.settings.admin) {
    delete copy.settings.admin.passwordHash;
    delete copy.settings.admin.sessionSecret;
  }
  return copy;
}

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = reqUrl.pathname;
    const method = req.method.toUpperCase();
    const db = loadDb();
    const baseUrl = normalizeBaseUrl(db.settings, req);

    // Health check endpoint
    if (method === 'GET' && pathname === '/health') {
      sendJson(res, 200, { ok: true });
      return;
    }

    // SEO endpoints
    if (method === 'GET' && pathname === '/sitemap.xml') {
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
      res.end(generateSitemapXml(db, baseUrl));
      return;
    }

    if (method === 'GET' && pathname === '/robots.txt') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(generateRobotsTxt(db, baseUrl));
      return;
    }

    // WordPress Admin routes
    if (method === 'GET' && pathname === '/admin') {
      res.writeHead(302, { Location: '/wp-admin' });
      res.end();
      return;
    }

    if (method === 'GET' && (pathname === '/wp-admin' || pathname === '/wp-admin/')) {
      serveStaticFile(res, path.join(PUBLIC_DIR, 'wp-admin.html'));
      return;
    }

    // Static assets
    if (method === 'GET' && (pathname.startsWith('/assets/') || pathname.startsWith('/css/') || pathname.startsWith('/js/'))) {
      serveStaticFile(res, path.join(PUBLIC_DIR, pathname.slice(1)));
      return;
    }

    // Public CMS REST API + WordPress-style wp-json aliases
    if (method === 'GET' && (pathname === '/api/site' || pathname === '/wp-json/growity/v1/site')) {
      sendJson(res, 200, buildPublicBootstrap(db));
      return;
    }

    if (method === 'GET' && (pathname === '/api/posts' || pathname === '/wp-json/growity/v1/posts')) {
      const posts = (db.posts || []).filter((p) => p.status === 'published');
      sendJson(res, 200, posts);
      return;
    }

    if (method === 'GET' && pathname === '/wp-json/growity/v1/courses') {
      sendJson(res, 200, { courses: db.courses || [], modules: db.modules || [], stats: db.stats || [] });
      return;
    }

    // Public Lead Capture + CRM Sync
    if (method === 'POST' && pathname === '/api/leads') {
      const body = await readJsonBody(req);
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').trim();
      const email = String(body.email || '').trim();
      const course = String(body.course || 'AI Marketing & Automation Mastery').trim();
      const mode = String(body.mode || 'Offline — Kalpetta').trim();
      const message = String(body.message || '').trim();

      if (!name || !phone) {
        sendJson(res, 400, { ok: false, error: 'Name and phone/WhatsApp number are required.' });
        return;
      }

      const now = new Date().toISOString();
      const lead = {
        id: `lead-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        name,
        phone,
        email,
        course,
        mode,
        message,
        stage: 'New',
        sourcePage: String(body.sourcePage || '/contact'),
        utmSource: String(body.utmSource || ''),
        utmMedium: String(body.utmMedium || ''),
        utmCampaign: String(body.utmCampaign || ''),
        notes: '',
        followUpDate: '',
        createdAt: now,
        updatedAt: now
      };

      const crmSync = await dispatchLeadToCRM(lead, db.settings && db.settings.crm);
      lead.crmSync = crmSync;

      db.leads = db.leads || [];
      db.leads.unshift(lead);

      db.crmLogs = db.crmLogs || [];
      db.crmLogs.unshift({
        id: `log-${Date.now()}`,
        leadId: lead.id,
        leadName: lead.name,
        ...crmSync
      });
      if (db.crmLogs.length > 100) db.crmLogs = db.crmLogs.slice(0, 100);

      saveDb(db);
      sendJson(res, 201, { ok: true, lead, crmSync });
      return;
    }

    // Auth APIs
    if (method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJsonBody(req);
      const username = String(body.username || '').trim();
      const password = String(body.password || '');
      const admin = db.settings.admin;

      if (username !== admin.username || !verifyPassword(password, admin.passwordHash)) {
        sendJson(res, 401, { ok: false, error: 'Invalid username or password.' });
        return;
      }

      const token = signSession(admin.username, admin.sessionSecret);
      const cookie = `growity_wp_session=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`;
      sendJson(res, 200, { ok: true, username: admin.username }, { 'Set-Cookie': cookie });
      return;
    }

    if (method === 'POST' && pathname === '/api/auth/logout') {
      const cookie = 'growity_wp_session=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0';
      sendJson(res, 200, { ok: true }, { 'Set-Cookie': cookie });
      return;
    }

    if (method === 'GET' && pathname === '/api/auth/me') {
      const session = isAdminAuthenticated(req, db);
      if (!session) {
        sendJson(res, 401, { ok: false });
        return;
      }
      sendJson(res, 200, { ok: true, username: session.u });
      return;
    }

    // Protected Admin APIs
    if (pathname.startsWith('/api/admin/')) {
      const session = isAdminAuthenticated(req, db);
      if (!session) {
        sendJson(res, 401, { ok: false, error: 'Authentication required' });
        return;
      }

      if (method === 'GET' && pathname === '/api/admin/db') {
        sendJson(res, 200, stripAdminSecrets(db));
        return;
      }

      if (method === 'PUT' && pathname.startsWith('/api/admin/pages/')) {
        const key = decodeURIComponent(pathname.slice('/api/admin/pages/'.length));
        const body = await readJsonBody(req);
        db.pages = db.pages || {};
        db.pages[key] = { ...(db.pages[key] || {}), ...body };
        saveDb(db);
        sendJson(res, 200, { ok: true, page: db.pages[key] });
        return;
      }

      if (method === 'PUT' && pathname === '/api/admin/courses') {
        const body = await readJsonBody(req);
        if (!Array.isArray(body.courses)) {
          sendJson(res, 400, { ok: false, error: 'courses array required' });
          return;
        }
        db.courses = body.courses;
        saveDb(db);
        sendJson(res, 200, { ok: true, courses: db.courses });
        return;
      }

      if (method === 'PUT' && pathname === '/api/admin/modules') {
        const body = await readJsonBody(req);
        if (Array.isArray(body.modules)) db.modules = body.modules;
        if (Array.isArray(body.stats)) db.stats = body.stats;
        saveDb(db);
        sendJson(res, 200, { ok: true, modules: db.modules, stats: db.stats });
        return;
      }

      if (method === 'PUT' && pathname === '/api/admin/faqs') {
        const body = await readJsonBody(req);
        db.faqs = Array.isArray(body.faqs) ? body.faqs : db.faqs;
        saveDb(db);
        sendJson(res, 200, { ok: true, faqs: db.faqs });
        return;
      }

      if (method === 'PUT' && pathname === '/api/admin/testimonials') {
        const body = await readJsonBody(req);
        db.testimonials = Array.isArray(body.testimonials) ? body.testimonials : db.testimonials;
        saveDb(db);
        sendJson(res, 200, { ok: true, testimonials: db.testimonials });
        return;
      }

      if (method === 'POST' && pathname === '/api/admin/posts') {
        const body = await readJsonBody(req);
        const now = new Date().toISOString();
        const title = String(body.title || 'Untitled Post').trim();
        let slug = slugify(body.slug || title);
        if ((db.posts || []).some((p) => p.slug === slug)) {
          slug = `${slug}-${Date.now().toString().slice(-4)}`;
        }
        const post = {
          id: `post-${Date.now()}`,
          title,
          slug,
          category: String(body.category || 'Digital Marketing').trim(),
          tags: Array.isArray(body.tags)
            ? body.tags
            : String(body.tags || '').split(',').map((t) => t.trim()).filter(Boolean),
          author: String(body.author || 'Growity Editorial Team').trim(),
          status: body.status === 'draft' ? 'draft' : 'published',
          readTime: String(body.readTime || '4 min read').trim(),
          excerpt: String(body.excerpt || '').trim(),
          seoTitle: String(body.seoTitle || '').trim(),
          seoDescription: String(body.seoDescription || '').trim(),
          focusKeyword: String(body.focusKeyword || '').trim(),
          content: String(body.content || ''),
          publishedAt: body.publishedAt || now,
          updatedAt: now
        };
        db.posts = db.posts || [];
        db.posts.unshift(post);
        saveDb(db);
        sendJson(res, 201, { ok: true, post });
        return;
      }

      if (method === 'PUT' && pathname.startsWith('/api/admin/posts/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/posts/'.length));
        const body = await readJsonBody(req);
        const idx = (db.posts || []).findIndex((p) => p.id === id);
        if (idx < 0) {
          sendJson(res, 404, { ok: false, error: 'Post not found' });
          return;
        }
        const existing = db.posts[idx];
        const nextSlug = body.slug ? slugify(body.slug) : existing.slug;
        const tags = Array.isArray(body.tags)
          ? body.tags
          : (typeof body.tags === 'string'
            ? body.tags.split(',').map((t) => t.trim()).filter(Boolean)
            : existing.tags);
        db.posts[idx] = {
          ...existing,
          ...body,
          id: existing.id,
          slug: nextSlug,
          tags,
          updatedAt: new Date().toISOString()
        };
        saveDb(db);
        sendJson(res, 200, { ok: true, post: db.posts[idx] });
        return;
      }

      if (method === 'DELETE' && pathname.startsWith('/api/admin/posts/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/posts/'.length));
        db.posts = (db.posts || []).filter((p) => p.id !== id);
        saveDb(db);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (method === 'PUT' && pathname === '/api/admin/settings') {
        const body = await readJsonBody(req);
        const prevAdmin = db.settings.admin;
        const nextSettings = {
          ...db.settings,
          ...body,
          seo: { ...(db.settings.seo || {}), ...(body.seo || {}) },
          crm: { ...(db.settings.crm || {}), ...(body.crm || {}) },
          announcementBar: { ...(db.settings.announcementBar || {}), ...(body.announcementBar || {}) },
          admin: prevAdmin
        };
        if (body.newPassword && String(body.newPassword).length >= 6) {
          nextSettings.admin.passwordHash = hashPassword(body.newPassword);
        }
        if (body.newUsername && String(body.newUsername).trim()) {
          nextSettings.admin.username = String(body.newUsername).trim();
        }
        delete nextSettings.newPassword;
        delete nextSettings.newUsername;
        db.settings = nextSettings;
        saveDb(db);
        sendJson(res, 200, { ok: true, settings: stripAdminSecrets(db).settings });
        return;
      }

      if (method === 'PUT' && pathname.startsWith('/api/admin/leads/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/leads/'.length));
        const body = await readJsonBody(req);
        const idx = (db.leads || []).findIndex((l) => l.id === id);
        if (idx < 0) {
          sendJson(res, 404, { ok: false, error: 'Lead not found' });
          return;
        }
        db.leads[idx] = {
          ...db.leads[idx],
          stage: body.stage !== undefined ? body.stage : db.leads[idx].stage,
          notes: body.notes !== undefined ? body.notes : db.leads[idx].notes,
          followUpDate: body.followUpDate !== undefined ? body.followUpDate : db.leads[idx].followUpDate,
          updatedAt: new Date().toISOString()
        };
        saveDb(db);
        sendJson(res, 200, { ok: true, lead: db.leads[idx] });
        return;
      }

      if (method === 'DELETE' && pathname.startsWith('/api/admin/leads/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/leads/'.length));
        db.leads = (db.leads || []).filter((l) => l.id !== id);
        saveDb(db);
        sendJson(res, 200, { ok: true });
        return;
      }

      if (method === 'POST' && pathname === '/api/admin/crm/test') {
        const body = await readJsonBody(req);
        const crmCfg = body.crm || (db.settings && db.settings.crm);
        const testLead = {
          id: `test-${Date.now()}`,
          name: 'Test Lead (Growity CMS)',
          phone: '+91 79070 01715',
          email: 'test@growity.in',
          course: 'AI Marketing & Automation Mastery',
          mode: 'Offline — Kalpetta',
          message: 'CRM test connection ping from Growity WP-Admin.',
          stage: 'New',
          sourcePage: '/wp-admin',
          utmSource: 'crm-test',
          utmMedium: 'admin',
          utmCampaign: 'verification',
          createdAt: new Date().toISOString()
        };
        const result = await dispatchLeadToCRM(testLead, crmCfg);
        db.crmLogs = db.crmLogs || [];
        db.crmLogs.unshift({
          id: `log-${Date.now()}`,
          leadId: testLead.id,
          leadName: testLead.name,
          ...result
        });
        if (db.crmLogs.length > 100) db.crmLogs = db.crmLogs.slice(0, 100);
        saveDb(db);
        sendJson(res, 200, { ok: result.status === 'synced' || result.status === 'internal_only', result });
        return;
      }

      if (method === 'POST' && pathname.startsWith('/api/admin/crm/retry/')) {
        const id = decodeURIComponent(pathname.slice('/api/admin/crm/retry/'.length));
        const idx = (db.leads || []).findIndex((l) => l.id === id);
        if (idx < 0) {
          sendJson(res, 404, { ok: false, error: 'Lead not found' });
          return;
        }
        const lead = db.leads[idx];
        const result = await dispatchLeadToCRM(lead, db.settings && db.settings.crm);
        lead.crmSync = result;
        lead.updatedAt = new Date().toISOString();
        db.crmLogs = db.crmLogs || [];
        db.crmLogs.unshift({
          id: `log-${Date.now()}`,
          leadId: lead.id,
          leadName: lead.name,
          ...result
        });
        saveDb(db);
        sendJson(res, 200, { ok: result.status === 'synced', lead, result });
        return;
      }

      if (method === 'GET' && pathname === '/api/admin/export/json') {
        const backup = stripAdminSecrets(db);
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': 'attachment; filename="growity-academy-cms-backup.json"'
        });
        res.end(JSON.stringify(backup, null, 2));
        return;
      }

      if (method === 'GET' && pathname === '/api/admin/export/wxr') {
        const wxr = generateWordPressWxr(db, baseUrl);
        res.writeHead(200, {
          'Content-Type': 'application/xml; charset=utf-8',
          'Content-Disposition': 'attachment; filename="growity-academy-wordpress.xml"'
        });
        res.end(wxr);
        return;
      }

      if (method === 'POST' && pathname === '/api/admin/import/json') {
        const body = await readJsonBody(req, 5 * 1024 * 1024);
        if (!body || !body.pages || !Array.isArray(body.courses)) {
          sendJson(res, 400, { ok: false, error: 'Invalid Growity CMS backup JSON.' });
          return;
        }
        const prevAdmin = db.settings.admin;
        const merged = {
          ...db,
          ...body,
          settings: {
            ...db.settings,
            ...(body.settings || {}),
            admin: prevAdmin
          }
        };
        saveDb(merged);
        sendJson(res, 200, { ok: true });
        return;
      }

      sendJson(res, 404, { ok: false, error: 'Admin endpoint not found' });
      return;
    }

    // Public SSR HTML routes
    const isBlogPost = pathname.startsWith('/blog/') && pathname.length > '/blog/'.length;
    const knownRoutes = ['/', '/home', '/courses', '/why-academy', '/blog', '/contact'];
    if (method === 'GET' && (knownRoutes.includes(pathname) || isBlogPost)) {
      servePublicSsrPage(req, res, pathname, db);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end('<h1>404 — Page Not Found</h1><p><a href="/">Return to Growity Academy</a></p>');
  } catch (err) {
    console.error('Server error:', err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: err.message || 'Internal Server Error' }));
    }
  }
});

server.listen(PORT, () => {
  loadDb();
  console.log(`Growity Academy CMS running at http://localhost:${PORT}`);
  console.log(`WordPress-style Admin at http://localhost:${PORT}/wp-admin (default: admin / growity2026)`);
});
