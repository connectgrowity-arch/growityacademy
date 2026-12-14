/**
 * Growity Academy Public Frontend — SEO-aware SPA hydration, mobile drawer,
 * curriculum explorer, WordPress-style Blog views, and CRM-connected lead capture.
 */

(function () {
  var state = window.__CMS_BOOTSTRAP__ || null;
  var rotateTimer = null;
  var currentCat = 'All';
  var currentSearch = '';
  var currentStage = 'All';

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getUtmParams() {
    var p = new URLSearchParams(location.search);
    return {
      utmSource: p.get('utm_source') || '',
      utmMedium: p.get('utm_medium') || '',
      utmCampaign: p.get('utm_campaign') || ''
    };
  }

  function applyTheme(mode) {
    var root = document.documentElement;
    if (mode === 'dark' || mode === 'light') {
      root.setAttribute('data-theme', mode);
    } else {
      root.removeAttribute('data-theme');
    }
  }

  function initTheme() {
    var saved = localStorage.getItem('growity_theme');
    if (saved) {
      applyTheme(saved);
    } else if (state && state.settings && state.settings.defaultTheme && state.settings.defaultTheme !== 'auto') {
      applyTheme(state.settings.defaultTheme);
    }

    var toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        var cur = document.documentElement.getAttribute('data-theme');
        var isDark = cur === 'dark' || (!cur && matchMedia('(prefers-color-scheme: dark)').matches);
        var next = isDark ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem('growity_theme', next);
      });
    }
  }

  function updateSeoHead(title, desc) {
    if (title) document.title = title;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && desc) metaDesc.setAttribute('content', desc);
  }

  function buildSocialButtonsHtml(s, extraClass) {
    var waNum = s.whatsappNumber || '917907001715';
    var email = s.email || 'connect.growity@gmail.com';
    var webUrl = s.websiteUrl || s.baseUrl || 'https://academy.growity.in';
    var liUrl = s.linkedinUrl || 'https://www.linkedin.com/in/growity-academy';
    var igUrl = s.instagramUrl || 'https://www.instagram.com/growityacademy/';
    var fbUrl = s.facebookUrl || 'https://www.facebook.com/profile.php?id=61595594720039';
    var cls = 'social-btn' + (extraClass ? ' ' + extraClass : '');

    var svgIg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>';
    var svgFb = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>';
    var svgLi = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>';
    var svgPh = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
    var svgEm = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
    var svgWeb = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';

    return ''
      + '<a class="' + cls + '" href="' + esc(igUrl) + '" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram">' + svgIg + '</a>'
      + '<a class="' + cls + '" href="' + esc(fbUrl) + '" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook">' + svgFb + '</a>'
      + '<a class="' + cls + '" href="' + esc(liUrl) + '" target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn">' + svgLi + '</a>'
      + '<a class="' + cls + '" href="tel:+' + esc(waNum) + '" aria-label="Call ' + esc(s.displayPhone || '+91 79070 01715') + '" title="Call ' + esc(s.displayPhone || '+91 79070 01715') + '">' + svgPh + '</a>'
      + '<a class="' + cls + '" href="mailto:' + esc(email) + '" aria-label="Email ' + esc(email) + '" title="Email ' + esc(email) + '">' + svgEm + '</a>'
      + '<a class="' + cls + '" href="' + esc(webUrl) + '" target="_blank" rel="noopener" aria-label="Website ' + esc(webUrl) + '" title="Website ' + esc(webUrl) + '">' + svgWeb + '</a>';
  }

  function renderGlobalSettings() {
    var s = state.settings || {};
    var waNum = s.whatsappNumber || '917907001715';
    var waUrl = 'https://wa.me/' + waNum;
    var waFloat = document.getElementById('wa-float');
    var mobileWa = document.getElementById('mobile-wa');
    if (waFloat) waFloat.href = waUrl;
    if (mobileWa) mobileWa.href = waUrl;

    var ftTag = document.getElementById('footer-tagline');
    var ftPh = document.getElementById('footer-phone');
    var ftLoc = document.getElementById('footer-loc');
    var ftSoc = document.getElementById('footer-socials');
    if (ftTag) ftTag.textContent = s.footerTagline || 'Growity Academy. We build marketers.';
    if (ftPh) ftPh.textContent = s.displayPhone || '+91 79070 01715';
    if (ftLoc) ftLoc.textContent = s.location || 'Kalpetta, Wayanad, Kerala';
    if (ftSoc) ftSoc.innerHTML = buildSocialButtonsHtml(s, '');

    var ann = s.announcementBar || {};
    var annBar = document.getElementById('announce-bar');
    var annTrack = document.getElementById('announce-track');
    if (annBar && annTrack && ann.enabled && ann.text) {
      annBar.style.display = '';
      var ctaHref = esc(ann.ctaUrl || '/contact');
      var ctaLabel = esc(ann.ctaText || 'Enquire');
      var itemHtml = '<span class="announce-item">'
        + '<span class="announce-dot" aria-hidden="true"></span>'
        + '<span>' + esc(ann.text) + '</span>'
        + '<a class="announce-cta" href="' + ctaHref + '" data-route="' + ctaHref + '">' + ctaLabel + '</a>'
        + '</span>';
      var group = itemHtml + itemHtml;
      annTrack.innerHTML = '<div class="announce-group">' + group + '</div>'
        + '<div class="announce-group" aria-hidden="true">' + group + '</div>';
    }

    var yr = document.getElementById('yr');
    if (yr) yr.textContent = new Date().getFullYear();
  }

  function renderHome() {
    var hp = (state.pages && state.pages.home) || {};
    document.getElementById('home-hero-tag').textContent = hp.heroTag || '';
    document.getElementById('home-hero-prefix').textContent = hp.heroPrefix || 'Learn';
    document.getElementById('home-hero-hl').textContent = hp.heroHighlight || 'Build your career.';
    document.getElementById('home-hero-lead').textContent = hp.heroLead || '';
    document.getElementById('home-primary-btn').textContent = hp.heroPrimaryBtn || 'Join the next batch';
    document.getElementById('home-secondary-btn').textContent = hp.heroSecondaryBtn || 'See courses';

    var words = Array.isArray(hp.rotatingWords) && hp.rotatingWords.length
      ? hp.rotatingWords
      : ['AI digital marketing'];
    var rotEl = document.getElementById('rot');
    rotEl.textContent = words[0];
    if (rotateTimer) clearInterval(rotateTimer);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && words.length > 1) {
      var k = 0;
      rotateTimer = setInterval(function () {
        rotEl.classList.add('out');
        setTimeout(function () {
          k = (k + 1) % words.length;
          rotEl.textContent = words[k];
          rotEl.classList.remove('out');
        }, 320);
      }, 2600);
    }

    document.getElementById('home-pills').innerHTML = (hp.heroPills || [])
      .map(function (p) { return '<span>' + esc(p) + '</span>'; })
      .join('');

    document.getElementById('home-board-title').textContent = hp.boardTitle || 'What you will learn';
    document.getElementById('home-board-list').innerHTML = (hp.boardItems || [])
      .map(function (item, idx) { return '<li><i>' + (idx + 1) + '</i>' + esc(item) + '</li>'; })
      .join('');

    document.getElementById('home-aud-tag').textContent = hp.audienceTag || '';
    document.getElementById('home-aud-head').textContent = hp.audienceHeading || '';
    document.getElementById('home-aud-grid').innerHTML = (hp.audienceCards || [])
      .map(function (c, i) {
        return '<div class="card"><div class="ic">' + esc(c.icon || (i + 1)) + '</div><h3>' + esc(c.title) + '</h3><p>' + esc(c.description) + '</p></div>';
      }).join('');

    document.getElementById('home-steps-tag').textContent = hp.stepsTag || '';
    document.getElementById('home-steps-head').textContent = hp.stepsHeading || '';
    document.getElementById('home-steps-grid').innerHTML = (hp.stepsCards || [])
      .map(function (c) {
        return '<div class="card"><h3>' + esc(c.title) + '</h3><p>' + esc(c.description) + '</p></div>';
      }).join('');

    // Testimonials
    var tests = state.testimonials || [];
    var tSec = document.getElementById('home-testimonials-sec');
    if (tests.length) {
      tSec.style.display = '';
      document.getElementById('testimonials-grid').innerHTML = tests.map(function (t) {
        return '<div class="card quote-card"><p>“' + esc(t.quote) + '”</p><div class="quote-author">' + esc(t.name) + '</div><div class="quote-role">' + esc(t.role) + '</div></div>';
      }).join('');
    } else {
      tSec.style.display = 'none';
    }

    // Blog preview (latest 3)
    var posts = (state.posts || []).slice(0, 3);
    document.getElementById('home-posts-grid').innerHTML = posts.map(renderPostCardHtml).join('');

    // FAQs
    var faqs = state.faqs || [];
    var faqAcc = document.getElementById('faq-acc');
    faqAcc.innerHTML = faqs.map(function (f, i) {
      return '<div class="card faq-item' + (i === 0 ? ' open' : '') + '">'
        + '<button class="faq-btn" type="button" aria-expanded="' + (i === 0) + '"><span>' + esc(f.question) + '</span><span class="pl">+</span></button>'
        + '<div class="faq-ans"><p>' + esc(f.answer) + '</p></div></div>';
    }).join('');
  }

  function renderCourses() {
    var cp = (state.pages && state.pages.courses) || {};
    document.getElementById('courses-tag').textContent = cp.tag || 'Courses';
    document.getElementById('courses-heading').textContent = cp.heading || '';
    document.getElementById('courses-lead').textContent = cp.lead || '';

    document.getElementById('courses-grid').innerHTML = (state.courses || []).map(function (c, i) {
      return '<div class="card"><div class="ic">' + (i + 1) + '</div><h3>' + esc(c.title) + '</h3><p>' + esc(c.description) + '</p>'
        + '<div class="course-meta">'
        + (c.duration ? '<span class="pill-mini">' + esc(c.duration) + '</span>' : '')
        + (c.mode ? '<span class="pill-mini">' + esc(c.mode) + '</span>' : '')
        + '</div>'
        + '<button class="course-cta" type="button" data-enquire-course="' + esc(c.title) + '">Enquire for this course →</button>'
        + '</div>';
    }).join('');

    document.getElementById('flagship-tag').textContent = cp.flagshipTag || 'Flagship program';
    document.getElementById('flagship-heading').textContent = cp.flagshipHeading || '';
    document.getElementById('flagship-lead').textContent = cp.flagshipLead || '';

    var statsEl = document.getElementById('stats');
    statsEl.innerHTML = (state.stats || []).map(function (v) {
      return '<div class="card stat"><b data-to="' + Number(v.value) + '">' + esc(v.value) + '</b><span>' + esc(v.label) + '</span></div>';
    }).join('');

    var stages = ['All', 'Market', 'Create', 'Build', 'Automate', 'Analyse', 'Scale'];
    var chipsEl = document.getElementById('chips');
    chipsEl.innerHTML = stages.map(function (st) {
      return '<button type="button" class="chip" data-stage="' + st + '" aria-pressed="' + (st === currentStage) + '">' + st + '</button>';
    }).join('');

    var acc = document.getElementById('acc');
    acc.innerHTML = (state.modules || []).map(function (m, i) {
      var n = m.a ? '★' : (i + 1);
      var stgs = Array.isArray(m.s) ? m.s : [];
      var dim = currentStage !== 'All' && stgs.indexOf(currentStage) < 0 ? ' dim' : '';
      return '<div class="card mod' + (i === 0 ? ' open' : '') + dim + '" data-st="' + esc(stgs.join('|')) + '">'
        + '<button class="mh" type="button" aria-expanded="' + (i === 0) + '" aria-controls="mp' + i + '">'
        + '<span class="no" aria-hidden="true">' + n + '</span>'
        + '<span><strong>' + esc(m.t) + '</strong><small>' + esc(m.w) + ', ' + esc(m.h) + '</small></span>'
        + '<span class="stg">' + (m.a ? 'All six stages' : esc(stgs.join(' + '))) + '</span>'
        + '<span class="pl" aria-hidden="true">+</span></button>'
        + '<div class="mp" id="mp' + i + '"><div><div class="mpi">'
        + '<div><p>' + esc(m.i) + '</p><h4>' + (m.a ? 'What you deliver' : 'Key topics') + '</h4><ul>'
        + (m.k || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('')
        + '</ul></div>'
        + '<div>' + ((m.T && m.T.length) ? '<h4>Tools</h4><div class="tools">' + m.T.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '')
        + '<div class="proj"><h4>' + (m.a ? 'Finale' : 'Project') + '</h4><b>' + esc(m.p) + '</b><span>' + esc(m.o) + '</span></div></div>'
        + '</div></div></div></div>';
    }).join('');
  }

  function renderWhyAcademy() {
    var wp = (state.pages && state.pages['why-academy']) || {};
    document.getElementById('why-tag').textContent = wp.tag || 'Why Growity Academy';
    document.getElementById('why-heading').textContent = wp.heading || '';
    document.getElementById('why-lead').textContent = wp.lead || '';
    document.getElementById('why-grid').innerHTML = (wp.cards || []).map(function (c) {
      return '<div class="card"><div class="ic">✓</div><h3>' + esc(c.title) + '</h3><p>' + esc(c.description) + '</p></div>';
    }).join('');
  }

  function renderPostCardHtml(p) {
    var dt = p.publishedAt ? new Date(p.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    return '<article class="card post-card">'
      + '<div><div class="post-meta"><span class="pill-mini">' + esc(p.category || 'Article') + '</span><span>' + esc(dt) + '</span><span>' + esc(p.readTime || '') + '</span></div>'
      + '<h3 style="margin-top:12px"><a href="/blog/' + encodeURIComponent(p.slug) + '" data-route="/blog/' + encodeURIComponent(p.slug) + '">' + esc(p.title) + '</a></h3>'
      + '<p>' + esc(p.excerpt || '') + '</p></div>'
      + '<div><a class="course-cta" href="/blog/' + encodeURIComponent(p.slug) + '" data-route="/blog/' + encodeURIComponent(p.slug) + '">Read article →</a></div>'
      + '</article>';
  }

  function renderBlog(slug) {
    var bp = (state.pages && state.pages.blog) || {};
    document.getElementById('blog-tag').textContent = bp.tag || 'Blog';
    document.getElementById('blog-heading').textContent = bp.heading || 'Academy Blog';
    document.getElementById('blog-lead').textContent = bp.lead || '';

    var archiveWrap = document.getElementById('blog-archive-wrap');
    var singleWrap = document.getElementById('blog-single-wrap');
    var posts = state.posts || [];

    if (slug) {
      var post = posts.find(function (x) { return x.slug === slug; });
      if (post) {
        archiveWrap.style.display = 'none';
        singleWrap.style.display = 'block';
        var dt = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
        document.getElementById('post-crumb').textContent = post.title;
        document.getElementById('post-meta').innerHTML = '<span class="pill-mini">' + esc(post.category) + '</span>'
          + '<span>By ' + esc(post.author || 'Growity Editorial Team') + '</span>'
          + '<span>' + esc(dt) + '</span>'
          + '<span>' + esc(post.readTime || '') + '</span>';
        document.getElementById('post-title').textContent = post.title;
        document.getElementById('post-content').innerHTML = post.content || '';
        updateSeoHead(post.seoTitle || post.title, post.seoDescription || post.excerpt);
        return;
      }
    }

    archiveWrap.style.display = 'block';
    singleWrap.style.display = 'none';

    var cats = ['All'];
    posts.forEach(function (p) {
      if (p.category && cats.indexOf(p.category) < 0) cats.push(p.category);
    });
    document.getElementById('blog-cats').innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip" data-cat="' + esc(c) + '" aria-pressed="' + (c === currentCat) + '">' + esc(c) + '</button>';
    }).join('');

    var filtered = posts.filter(function (p) {
      var matchCat = currentCat === 'All' || p.category === currentCat;
      var q = currentSearch.toLowerCase();
      var matchQ = !q || (p.title || '').toLowerCase().indexOf(q) >= 0 || (p.excerpt || '').toLowerCase().indexOf(q) >= 0;
      return matchCat && matchQ;
    });

    document.getElementById('blog-grid').innerHTML = filtered.length
      ? filtered.map(renderPostCardHtml).join('')
      : '<div class="card"><p>No matching articles found.</p></div>';
  }

  function renderContact() {
    var ct = (state.pages && state.pages.contact) || {};
    var s = state.settings || {};
    document.getElementById('contact-tag').textContent = ct.tag || 'Contact';
    document.getElementById('contact-heading').textContent = ct.heading || '';
    document.getElementById('contact-lead').textContent = ct.lead || '';

    var options = (state.courses || []).map(function (c) {
      return '<option value="' + esc(c.title) + '">' + esc(c.title) + '</option>';
    }).join('') + '<option value="AI Marketing & Automation Mastery">AI Marketing &amp; Automation Mastery (3 Months)</option>';

    var cs = document.getElementById('cs');
    var mcs = document.getElementById('m-cs');
    if (cs) cs.innerHTML = options;
    if (mcs) mcs.innerHTML = options;

    var waNum = s.whatsappNumber || '917907001715';
    var email = s.email || 'connect.growity@gmail.com';
    var webUrl = s.websiteUrl || s.baseUrl || 'https://academy.growity.in';
    document.getElementById('contact-info-list').innerHTML = ''
      + '<li><b>WhatsApp &amp; phone</b><a href="tel:+' + esc(waNum) + '">' + esc(s.displayPhone || '+91 79070 01715') + '</a> · <a href="https://wa.me/' + esc(waNum) + '" target="_blank" rel="noopener">WhatsApp</a></li>'
      + '<li><b>Email</b><a href="mailto:' + esc(email) + '">' + esc(email) + '</a></li>'
      + '<li><b>Website</b><a href="' + esc(webUrl) + '" target="_blank" rel="noopener">' + esc(webUrl) + '</a></li>'
      + '<li><b>Location</b><span>' + esc(s.location || 'Kalpetta, Wayanad, Kerala') + '</span></li>'
      + '<li><b>Part of</b><span>' + esc(s.agencyText || 'Growity digital marketing agency') + '</span></li>'
      + '<li><b>Connect with us</b><div class="social-row" style="margin-top:8px">' + buildSocialButtonsHtml(s, 'light-surface') + '</div></li>';
  }

  function navigateTo(rawPath, push) {
    var path = rawPath || '/';
    // Support legacy hash routes
    if (path.indexOf('#') === 0) {
      path = '/' + path.slice(1);
    }
    if (path.length > 1 && path.charAt(path.length - 1) === '/') {
      path = path.slice(0, -1);
    }
    if (path === '/home') path = '/';

    var view = 'home';
    var postSlug = null;
    if (path === '/courses') view = 'courses';
    else if (path === '/why-academy') view = 'why-academy';
    else if (path === '/contact') view = 'contact';
    else if (path === '/blog') view = 'blog';
    else if (path.indexOf('/blog/') === 0) {
      view = 'blog';
      postSlug = decodeURIComponent(path.slice('/blog/'.length));
    } else {
      path = '/';
    }

    ['home', 'courses', 'why-academy', 'blog', 'contact'].forEach(function (v) {
      var el = document.getElementById('v-' + v);
      if (el) el.classList.toggle('on', v === view);
    });

    document.querySelectorAll('[data-route]').forEach(function (a) {
      var r = a.getAttribute('data-route');
      var isAct = (r === '/' && view === 'home') || (r !== '/' && path.indexOf(r) === 0);
      a.classList.toggle('act', isAct);
    });

    var bottomCta = document.getElementById('bottom-cta');
    if (bottomCta) bottomCta.style.display = view === 'contact' ? 'none' : '';

    if (view === 'blog') {
      renderBlog(postSlug);
    }

    if (!postSlug && state && state.pages) {
      var pageMeta = state.pages[view] || state.pages.home;
      if (pageMeta) updateSeoHead(pageMeta.seoTitle, pageMeta.seoDescription);
    }

    if (push && location.pathname !== path) {
      try {
        history.pushState(null, '', path);
      } catch (_) {}
    }

    closeDrawer();
    window.scrollTo(0, 0);
  }

  function openDrawer() {
    var d = document.getElementById('mobile-drawer');
    var btn = document.getElementById('menu-open');
    if (d) {
      d.classList.add('open');
      d.setAttribute('aria-hidden', 'false');
    }
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeDrawer() {
    var d = document.getElementById('mobile-drawer');
    var btn = document.getElementById('menu-open');
    if (d) {
      d.classList.remove('open');
      d.setAttribute('aria-hidden', 'true');
    }
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function openEnquireModal(courseName) {
    var modal = document.getElementById('enquire-modal');
    var sel = document.getElementById('m-cs');
    if (courseName && sel) {
      for (var i = 0; i < sel.options.length; i++) {
        if (sel.options[i].value.toLowerCase() === courseName.toLowerCase()) {
          sel.selectedIndex = i;
          break;
        }
      }
    }
    if (modal) {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    }
  }

  function closeEnquireModal() {
    var modal = document.getElementById('enquire-modal');
    if (modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }
  }

  async function submitLead(payload, statusEl, openWaAfter) {
    statusEl.innerHTML = '<div class="alert ok">Submitting your enquiry...</div>';
    var utm = getUtmParams();
    var body = {
      name: payload.name,
      phone: payload.phone,
      email: payload.email || '',
      course: payload.course || 'AI Marketing & Automation Mastery',
      mode: payload.mode || 'Offline — Kalpetta',
      message: payload.message || '',
      sourcePage: location.pathname,
      utmSource: utm.utmSource,
      utmMedium: utm.utmMedium,
      utmCampaign: utm.utmCampaign
    };

    var waNum = (state.settings && state.settings.whatsappNumber) || '917907001715';
    var waText = 'Hi Growity Academy, I am ' + body.name + ' (' + body.phone + '). Interested in: ' + body.course + ' (' + body.mode + '). ' + body.message;
    var waLink = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent(waText);

    if (state && state.staticMode) {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', { event_category: 'WhatsApp', event_label: body.course });
      }
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Lead', { content_name: body.course });
      }
      statusEl.innerHTML = '<div class="alert ok">Thank you, <strong>' + esc(body.name) + '</strong>! <a href="' + waLink + '" target="_blank" rel="noopener">Continue on WhatsApp →</a></div>';
      window.open(waLink, '_blank', 'noopener');
      return true;
    }

    try {
      var res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      var data = await res.json();
      if (!res.ok || !data.ok) {
        statusEl.innerHTML = '<div class="alert err">' + esc(data.error || 'Could not submit enquiry.') + '</div>';
        return false;
      }

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', { event_category: 'CRM', event_label: body.course });
      }
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'Lead', { content_name: body.course });
      }

      statusEl.innerHTML = '<div class="alert ok">Thank you, <strong>' + esc(body.name) + '</strong>! Your enquiry has been saved in our admissions CRM. <a href="' + waLink + '" target="_blank" rel="noopener">Chat on WhatsApp →</a></div>';

      if (openWaAfter) {
        window.open(waLink, '_blank', 'noopener');
      }
      return true;
    } catch (err) {
      statusEl.innerHTML = '<div class="alert err">Network error while submitting. <a href="' + waLink + '" target="_blank" rel="noopener">Send via WhatsApp →</a></div>';
      return false;
    }
  }

  function bindEvents() {
    // Clean route links
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-route]');
      if (a) {
        e.preventDefault();
        navigateTo(a.getAttribute('data-route'), true);
        return;
      }

      var enqBtn = e.target.closest && e.target.closest('[data-enquire-course]');
      if (enqBtn) {
        openEnquireModal(enqBtn.getAttribute('data-enquire-course'));
        return;
      }

      // Module accordion
      var mh = e.target.closest && e.target.closest('#acc .mh');
      if (mh) {
        var card = mh.parentNode;
        var wasOpen = card.classList.contains('open');
        document.querySelectorAll('#acc .mod').forEach(function (m) {
          m.classList.remove('open');
          m.querySelector('.mh').setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          card.classList.add('open');
          mh.setAttribute('aria-expanded', 'true');
        }
        return;
      }

      // Stage filter chip
      var stChip = e.target.closest && e.target.closest('#chips .chip');
      if (stChip) {
        currentStage = stChip.getAttribute('data-stage');
        document.querySelectorAll('#chips .chip').forEach(function (c) {
          c.setAttribute('aria-pressed', c === stChip);
        });
        document.querySelectorAll('#acc .mod').forEach(function (m) {
          var list = (m.dataset.st || '').split('|');
          m.classList.toggle('dim', currentStage !== 'All' && list.indexOf(currentStage) < 0);
        });
        return;
      }

      // FAQ accordion
      var faqBtn = e.target.closest && e.target.closest('#faq-acc .faq-btn');
      if (faqBtn) {
        var fItem = faqBtn.parentNode;
        var open = fItem.classList.toggle('open');
        faqBtn.setAttribute('aria-expanded', open);
        return;
      }

      // Blog category chip
      var bChip = e.target.closest && e.target.closest('#blog-cats .chip');
      if (bChip) {
        currentCat = bChip.getAttribute('data-cat');
        renderBlog(null);
      }
    });

    // Blog search
    var searchEl = document.getElementById('blog-search');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        currentSearch = searchEl.value.trim();
        renderBlog(null);
      });
    }

    // Mobile drawer
    var menuOpen = document.getElementById('menu-open');
    var menuClose = document.getElementById('menu-close');
    var backdrop = document.getElementById('drawer-backdrop');
    if (menuOpen) menuOpen.addEventListener('click', openDrawer);
    if (menuClose) menuClose.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    var drawerEnq = document.getElementById('drawer-enquire-btn');
    if (drawerEnq) drawerEnq.addEventListener('click', function () { closeDrawer(); openEnquireModal(); });

    var mobileEnq = document.getElementById('mobile-enquire');
    if (mobileEnq) mobileEnq.addEventListener('click', function () { openEnquireModal(); });

    var postEnq = document.getElementById('post-enquire-btn');
    if (postEnq) postEnq.addEventListener('click', function () { openEnquireModal(); });

    var modalClose = document.getElementById('modal-close');
    var modal = document.getElementById('enquire-modal');
    if (modalClose) modalClose.addEventListener('click', closeEnquireModal);
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeEnquireModal();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeDrawer();
        closeEnquireModal();
      }
    });

    // Main Lead Form
    var leadForm = document.getElementById('lead-form');
    var leadStatus = document.getElementById('lead-status');
    if (leadForm) {
      leadForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var ok = await submitLead({
          name: document.getElementById('nm').value,
          phone: document.getElementById('ph').value,
          email: document.getElementById('em').value,
          course: document.getElementById('cs').value,
          mode: document.getElementById('md').value,
          message: document.getElementById('ms').value
        }, leadStatus, false);
        if (ok) leadForm.reset();
      });
    }

    var sendWaBtn = document.getElementById('send-wa');
    if (sendWaBtn) {
      sendWaBtn.addEventListener('click', async function () {
        var name = document.getElementById('nm').value.trim();
        var phone = document.getElementById('ph').value.trim();
        if (!name || !phone) {
          leadStatus.innerHTML = '<div class="alert err">Please enter your name and phone number first.</div>';
          return;
        }
        await submitLead({
          name: name,
          phone: phone,
          email: document.getElementById('em').value,
          course: document.getElementById('cs').value,
          mode: document.getElementById('md').value,
          message: document.getElementById('ms').value
        }, leadStatus, true);
      });
    }

    // Modal Lead Form
    var mForm = document.getElementById('modal-lead-form');
    var mStatus = document.getElementById('modal-lead-status');
    if (mForm) {
      mForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var ok = await submitLead({
          name: document.getElementById('m-nm').value,
          phone: document.getElementById('m-ph').value,
          course: document.getElementById('m-cs').value,
          message: document.getElementById('m-ms').value
        }, mStatus, false);
        if (ok) mForm.reset();
      });
    }

    // Scroll progress bar
    var prog = document.getElementById('prog');
    if (prog) {
      window.addEventListener('scroll', function () {
        var d = document.documentElement;
        var m = d.scrollHeight - innerHeight;
        prog.style.transform = 'scaleX(' + (m > 0 ? scrollY / m : 0) + ')';
      }, { passive: true });
    }

    window.addEventListener('popstate', function () {
      navigateTo(location.pathname, false);
    });
  }

  async function init() {
    if (!state) {
      try {
        var res = await fetch('/api/site');
        state = await res.json();
      } catch (_) {
        state = { settings: {}, pages: {}, courses: [], stats: [], modules: [], faqs: [], testimonials: [], posts: [] };
      }
    }

    initTheme();
    renderGlobalSettings();
    renderHome();
    renderCourses();
    renderWhyAcademy();
    renderContact();
    bindEvents();

    // Handle hash legacy links like #courses
    var initial = (location.hash && location.hash.length > 1)
      ? location.hash
      : (state.initialRoute || location.pathname || '/');
    navigateTo(initial, false);
  }

  init();
})();
