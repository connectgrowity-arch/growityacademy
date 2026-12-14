/**
 * WordPress-style WP-Admin CMS & CRM Dashboard logic.
 */

(function () {
  var db = null;
  var activeTab = 'dashboard';
  var editingPostId = null;
  var selectedLeadId = null;
  var leadFilterStage = 'All';
  var leadSearch = '';

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.display = 'none'; }, 3200);
  }

  async function api(url, opts) {
    var res = await fetch(url, opts);
    var data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  async function loadDb() {
    db = await api('/api/admin/db');
    document.getElementById('nav-posts-count').textContent = (db.posts || []).length;
    document.getElementById('nav-leads-count').textContent = (db.leads || []).length;
  }

  function switchTab(tab) {
    activeTab = tab;
    editingPostId = null;
    document.querySelectorAll('#wp-menu button').forEach(function (b) {
      b.classList.toggle('act', b.getAttribute('data-tab') === tab);
    });
    document.getElementById('wp-sidebar').classList.remove('open');
    renderTab();
  }

  function renderDashboard() {
    document.getElementById('topbar-title').textContent = 'Dashboard';
    var leads = db.leads || [];
    var newLeads = leads.filter(function (l) { return l.stage === 'New'; }).length;
    var posts = db.posts || [];
    var pubPosts = posts.filter(function (p) { return p.status === 'published'; }).length;
    var crmProvider = (db.settings && db.settings.crm && db.settings.crm.provider) || 'internal_only';

    var main = document.getElementById('wp-main');
    main.innerHTML = ''
      + '<div class="stats-row">'
      + '<div class="stat-box"><b>' + pubPosts + ' / ' + posts.length + '</b><span>Published Blog Posts</span></div>'
      + '<div class="stat-box"><b>' + (db.courses || []).length + '</b><span>Active Courses</span></div>'
      + '<div class="stat-box"><b>' + leads.length + '</b><span>Total CRM Leads (' + newLeads + ' new)</span></div>'
      + '<div class="stat-box"><b>' + esc(crmProvider) + '</b><span>CRM Sync Mode</span></div>'
      + '</div>'
      + '<div class="two-col">'
      + '<div class="box"><div class="box-head"><h3>Quick Draft (WordPress Post)</h3></div>'
      + '<form id="quick-draft-form">'
      + '<div class="fg"><label>Post Title</label><input id="qd-title" required placeholder="e.g. Top 5 AI Tools for Kerala Marketers"></div>'
      + '<div class="fg"><label>Category</label><input id="qd-cat" value="Digital Marketing"></div>'
      + '<div class="fg"><label>Content / Notes</label><textarea id="qd-body" rows="4" placeholder="Write draft thoughts..."></textarea></div>'
      + '<button class="btn" type="submit">Save Draft</button>'
      + '</form></div>'
      + '<div class="box"><div class="box-head"><h3>Recent CRM Enquiries</h3><button class="btn sec" id="dash-go-leads" type="button">View All</button></div>'
      + '<div class="table-wrap"><table><thead><tr><th>Name</th><th>Course</th><th>Stage</th><th>CRM</th></tr></thead><tbody>'
      + (leads.slice(0, 6).map(function (l) {
        return '<tr><td><strong>' + esc(l.name) + '</strong><br><small>' + esc(l.phone) + '</small></td>'
          + '<td>' + esc(l.course) + '</td>'
          + '<td><span class="pill new">' + esc(l.stage) + '</span></td>'
          + '<td><span class="pill ' + esc((l.crmSync && l.crmSync.status) || 'internal_only') + '">' + esc((l.crmSync && l.crmSync.status) || 'saved') + '</span></td></tr>';
      }).join('') || '<tr><td colspan="4">No leads yet.</td></tr>')
      + '</tbody></table></div></div></div>';

    document.getElementById('dash-go-leads').addEventListener('click', function () { switchTab('leads'); });
    document.getElementById('quick-draft-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      var title = document.getElementById('qd-title').value;
      var body = document.getElementById('qd-body').value;
      await api('/api/admin/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title,
          category: document.getElementById('qd-cat').value,
          status: 'draft',
          excerpt: body.slice(0, 140),
          content: '<p>' + esc(body) + '</p>'
        })
      });
      await loadDb();
      toast('Quick draft saved!');
      renderDashboard();
    });
  }

  function evaluateSeo(post) {
    var seoTitle = (post.seoTitle || post.title || '').trim();
    var seoDesc = (post.seoDescription || post.excerpt || '').trim();
    var kw = (post.focusKeyword || '').trim().toLowerCase();
    var checks = [];
    checks.push({
      ok: seoTitle.length >= 25 && seoTitle.length <= 65,
      text: 'SEO Title length: ' + seoTitle.length + ' chars (ideal 30–65)'
    });
    checks.push({
      ok: seoDesc.length >= 70 && seoDesc.length <= 165,
      text: 'Meta Description length: ' + seoDesc.length + ' chars (ideal 70–160)'
    });
    if (kw) {
      checks.push({
        ok: seoTitle.toLowerCase().indexOf(kw) >= 0,
        text: 'Focus keyword "' + kw + '" in SEO title'
      });
      checks.push({
        ok: (post.content || '').toLowerCase().indexOf(kw) >= 0,
        text: 'Focus keyword "' + kw + '" in article body'
      });
    } else {
      checks.push({ ok: false, text: 'Set a Focus Keyword to check keyword placement' });
    }
    return checks;
  }

  function renderPosts() {
    document.getElementById('topbar-title').textContent = 'Posts (WordPress Blog)';
    var main = document.getElementById('wp-main');

    if (editingPostId !== null) {
      var isNew = editingPostId === 'NEW';
      var post = isNew ? {
        title: '',
        slug: '',
        category: 'Digital Marketing',
        tags: [],
        author: 'Growity Editorial Team',
        status: 'published',
        readTime: '4 min read',
        excerpt: '',
        seoTitle: '',
        seoDescription: '',
        focusKeyword: '',
        content: '<h2>Introduction</h2>\n<p>Write your article here...</p>'
      } : (db.posts || []).find(function (p) { return p.id === editingPostId; });

      main.innerHTML = ''
        + '<div class="box"><div class="box-head"><h3>' + (isNew ? 'Add New Post' : 'Edit Post') + '</h3>'
        + '<button class="btn sec" id="back-posts" type="button">← All Posts</button></div>'
        + '<form id="post-editor-form"><div class="editor-grid">'
        + '<div>'
        + '<div class="fg"><label>Post Title</label><input id="p-title" required value="' + esc(post.title) + '"></div>'
        + '<div class="fg"><label>URL Slug (/blog/slug)</label><input id="p-slug" value="' + esc(post.slug) + '" placeholder="auto-generated-from-title"></div>'
        + '<div class="fg"><label>Content (HTML)</label>'
        + '<div class="toolbar">'
        + '<button type="button" data-ins="<h2>Heading</h2>">H2</button>'
        + '<button type="button" data-ins="<h3>Subheading</h3>">H3</button>'
        + '<button type="button" data-ins="<p>Paragraph text</p>">P</button>'
        + '<button type="button" data-ins="<strong>bold</strong>">Bold</button>'
        + '<button type="button" data-ins="<ul>\n<li>Point 1</li>\n<li>Point 2</li>\n</ul>">List</button>'
        + '<button type="button" data-ins="<blockquote>Quote text</blockquote>">Quote</button>'
        + '<button type="button" data-ins="<a href=&quot;/contact&quot;>Enquire Now</a>">Link</button>'
        + '</div>'
        + '<textarea id="p-content" rows="13">' + esc(post.content) + '</textarea></div>'
        + '<div class="fg"><label>Excerpt (summary shown on blog cards)</label><textarea id="p-excerpt" rows="2">' + esc(post.excerpt) + '</textarea></div>'
        + '</div>'
        + '<div>'
        + '<div class="box" style="background:#f9f9f9"><h4 style="margin-bottom:12px">Publish Settings</h4>'
        + '<div class="fg"><label>Status</label><select id="p-status"><option value="published"' + (post.status === 'published' ? ' selected' : '') + '>Published</option><option value="draft"' + (post.status === 'draft' ? ' selected' : '') + '>Draft</option></select></div>'
        + '<div class="fg"><label>Category</label><input id="p-cat" value="' + esc(post.category) + '"></div>'
        + '<div class="fg"><label>Tags (comma separated)</label><input id="p-tags" value="' + esc((post.tags || []).join(', ')) + '"></div>'
        + '<div class="fg"><label>Author</label><input id="p-author" value="' + esc(post.author) + '"></div>'
        + '<div class="fg"><label>Read Time</label><input id="p-readtime" value="' + esc(post.readTime) + '"></div>'
        + '<button class="btn teal" type="submit" style="width:100%">' + (isNew ? 'Publish / Save Post' : 'Update Post') + '</button>'
        + '</div>'
        + '<div class="box" style="background:#f9f9f9"><h4 style="margin-bottom:10px">SEO Metabox (Google SERP)</h4>'
        + '<div class="fg"><label>Focus Keyword</label><input id="p-kw" value="' + esc(post.focusKeyword) + '" placeholder="e.g. SEO Wayanad"></div>'
        + '<div class="fg"><label>SEO Title</label><input id="p-seotitle" value="' + esc(post.seoTitle) + '"></div>'
        + '<div class="fg"><label>Meta Description</label><textarea id="p-seodesc" rows="3">' + esc(post.seoDescription) + '</textarea></div>'
        + '<div class="serp-preview" id="serp-box"></div>'
        + '<ul class="seo-checks" id="seo-checks"></ul>'
        + '</div>'
        + '</div></div></form></div>';

      function refreshSeoPreview() {
        var cur = {
          title: document.getElementById('p-title').value,
          slug: document.getElementById('p-slug').value || 'your-post-slug',
          excerpt: document.getElementById('p-excerpt').value,
          seoTitle: document.getElementById('p-seotitle').value,
          seoDescription: document.getElementById('p-seodesc').value,
          focusKeyword: document.getElementById('p-kw').value,
          content: document.getElementById('p-content').value
        };
        document.getElementById('serp-box').innerHTML = ''
          + '<div class="serp-url">academy.growity.in › blog › ' + esc(cur.slug) + '</div>'
          + '<div class="serp-title">' + esc(cur.seoTitle || cur.title || 'Post Title') + '</div>'
          + '<div class="serp-desc">' + esc(cur.seoDescription || cur.excerpt || 'Meta description preview will appear here...') + '</div>';
        document.getElementById('seo-checks').innerHTML = evaluateSeo(cur).map(function (c) {
          return '<li class="' + (c.ok ? 'seo-ok' : 'seo-warn') + '">' + (c.ok ? '✓ ' : '• ') + esc(c.text) + '</li>';
        }).join('');
      }

      ['p-title', 'p-slug', 'p-excerpt', 'p-seotitle', 'p-seodesc', 'p-kw', 'p-content'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', refreshSeoPreview);
      });
      refreshSeoPreview();

      document.querySelectorAll('.toolbar button').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var ta = document.getElementById('p-content');
          var snippet = btn.getAttribute('data-ins');
          var start = ta.selectionStart || ta.value.length;
          ta.value = ta.value.slice(0, start) + '\n' + snippet + '\n' + ta.value.slice(start);
          refreshSeoPreview();
        });
      });

      document.getElementById('back-posts').addEventListener('click', function () {
        editingPostId = null;
        renderPosts();
      });

      document.getElementById('post-editor-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        var payload = {
          title: document.getElementById('p-title').value,
          slug: document.getElementById('p-slug').value,
          content: document.getElementById('p-content').value,
          excerpt: document.getElementById('p-excerpt').value,
          status: document.getElementById('p-status').value,
          category: document.getElementById('p-cat').value,
          tags: document.getElementById('p-tags').value,
          author: document.getElementById('p-author').value,
          readTime: document.getElementById('p-readtime').value,
          focusKeyword: document.getElementById('p-kw').value,
          seoTitle: document.getElementById('p-seotitle').value,
          seoDescription: document.getElementById('p-seodesc').value
        };
        if (isNew) {
          await api('/api/admin/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          toast('Post created!');
        } else {
          await api('/api/admin/posts/' + encodeURIComponent(post.id), {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          toast('Post updated!');
        }
        await loadDb();
        editingPostId = null;
        renderPosts();
      });
      return;
    }

    main.innerHTML = ''
      + '<div class="box"><div class="box-head"><h3>All Blog Posts</h3>'
      + '<button class="btn teal" id="add-new-post" type="button">+ Add New Post</button></div>'
      + '<div class="table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>SEO Keyword</th><th>Status</th><th>Actions</th></tr></thead><tbody>'
      + (db.posts || []).map(function (p) {
        return '<tr><td><strong>' + esc(p.title) + '</strong><br><small>/blog/' + esc(p.slug) + '</small></td>'
          + '<td>' + esc(p.category) + '</td>'
          + '<td>' + esc(p.focusKeyword || '—') + '</td>'
          + '<td><span class="pill ' + esc(p.status) + '">' + esc(p.status) + '</span></td>'
          + '<td style="white-space:nowrap">'
          + '<button class="btn sec" data-edit-post="' + esc(p.id) + '" type="button">Edit</button> '
          + '<a class="btn sec" href="/blog/' + encodeURIComponent(p.slug) + '" target="_blank">View</a> '
          + '<button class="btn danger" data-del-post="' + esc(p.id) + '" type="button">Delete</button>'
          + '</td></tr>';
      }).join('')
      + '</tbody></table></div></div>';

    document.getElementById('add-new-post').addEventListener('click', function () {
      editingPostId = 'NEW';
      renderPosts();
    });
    main.querySelectorAll('[data-edit-post]').forEach(function (b) {
      b.addEventListener('click', function () {
        editingPostId = b.getAttribute('data-edit-post');
        renderPosts();
      });
    });
    main.querySelectorAll('[data-del-post]').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (!confirm('Delete this post?')) return;
        await api('/api/admin/posts/' + encodeURIComponent(b.getAttribute('data-del-post')), { method: 'DELETE' });
        await loadDb();
        toast('Post deleted');
        renderPosts();
      });
    });
  }

  function renderPages() {
    document.getElementById('topbar-title').textContent = 'Pages & Site Copy';
    var hp = db.pages.home || {};
    var cp = db.pages.courses || {};
    var wp = db.pages['why-academy'] || {};
    var ct = db.pages.contact || {};

    var main = document.getElementById('wp-main');
    main.innerHTML = ''
      + '<div class="box"><div class="box-head"><h3>Home Page Content &amp; SEO</h3></div>'
      + '<form id="home-page-form">'
      + '<div class="two-col">'
      + '<div class="fg"><label>SEO Title</label><input id="hp-seotitle" value="' + esc(hp.seoTitle) + '"></div>'
      + '<div class="fg"><label>SEO Meta Description</label><input id="hp-seodesc" value="' + esc(hp.seoDescription) + '"></div>'
      + '<div class="fg"><label>Hero Tag</label><input id="hp-tag" value="' + esc(hp.heroTag) + '"></div>'
      + '<div class="fg"><label>Hero Highlight</label><input id="hp-hl" value="' + esc(hp.heroHighlight) + '"></div>'
      + '</div>'
      + '<div class="fg"><label>Hero Lead Paragraph</label><textarea id="hp-lead" rows="2">' + esc(hp.heroLead) + '</textarea></div>'
      + '<div class="two-col">'
      + '<div class="fg"><label>Rotating Words (comma separated)</label><input id="hp-rot" value="' + esc((hp.rotatingWords || []).join(', ')) + '"></div>'
      + '<div class="fg"><label>Hero Pills (comma separated)</label><input id="hp-pills" value="' + esc((hp.heroPills || []).join(', ')) + '"></div>'
      + '</div>'
      + '<div class="fg"><label>Board Checklist Items (one per line)</label><textarea id="hp-board" rows="5">' + esc((hp.boardItems || []).join('\n')) + '</textarea></div>'
      + '<button class="btn teal" type="submit">Save Home Page</button>'
      + '</form></div>'
      + '<div class="two-col">'
      + '<div class="box"><div class="box-head"><h3>Courses Page Header &amp; SEO</h3></div>'
      + '<form id="courses-page-form">'
      + '<div class="fg"><label>SEO Title</label><input id="cp-seotitle" value="' + esc(cp.seoTitle) + '"></div>'
      + '<div class="fg"><label>SEO Description</label><input id="cp-seodesc" value="' + esc(cp.seoDescription) + '"></div>'
      + '<div class="fg"><label>Heading</label><input id="cp-head" value="' + esc(cp.heading) + '"></div>'
      + '<div class="fg"><label>Lead</label><textarea id="cp-lead" rows="2">' + esc(cp.lead) + '</textarea></div>'
      + '<button class="btn" type="submit">Save Courses Page</button>'
      + '</form></div>'
      + '<div class="box"><div class="box-head"><h3>Why Academy &amp; Contact SEO</h3></div>'
      + '<form id="other-pages-form">'
      + '<div class="fg"><label>Why Academy Heading</label><input id="wp-head" value="' + esc(wp.heading) + '"></div>'
      + '<div class="fg"><label>Why Academy SEO Title</label><input id="wp-seotitle" value="' + esc(wp.seoTitle) + '"></div>'
      + '<div class="fg"><label>Contact Heading</label><input id="ct-head" value="' + esc(ct.heading) + '"></div>'
      + '<div class="fg"><label>Contact SEO Title</label><input id="ct-seotitle" value="' + esc(ct.seoTitle) + '"></div>'
      + '<button class="btn" type="submit">Save Pages</button>'
      + '</form></div></div>';

    document.getElementById('home-page-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      await api('/api/admin/pages/home', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seoTitle: document.getElementById('hp-seotitle').value,
          seoDescription: document.getElementById('hp-seodesc').value,
          heroTag: document.getElementById('hp-tag').value,
          heroHighlight: document.getElementById('hp-hl').value,
          heroLead: document.getElementById('hp-lead').value,
          rotatingWords: document.getElementById('hp-rot').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          heroPills: document.getElementById('hp-pills').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
          boardItems: document.getElementById('hp-board').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean)
        })
      });
      await loadDb();
      toast('Home page updated!');
    });

    document.getElementById('courses-page-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      await api('/api/admin/pages/courses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          seoTitle: document.getElementById('cp-seotitle').value,
          seoDescription: document.getElementById('cp-seodesc').value,
          heading: document.getElementById('cp-head').value,
          lead: document.getElementById('cp-lead').value
        })
      });
      await loadDb();
      toast('Courses page updated!');
    });

    document.getElementById('other-pages-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      await api('/api/admin/pages/why-academy', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          heading: document.getElementById('wp-head').value,
          seoTitle: document.getElementById('wp-seotitle').value
        })
      });
      await api('/api/admin/pages/contact', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          heading: document.getElementById('ct-head').value,
          seoTitle: document.getElementById('ct-seotitle').value
        })
      });
      await loadDb();
      toast('Pages updated!');
    });
  }

  function renderCoursesTab() {
    document.getElementById('topbar-title').textContent = 'Courses & Flagship Modules';
    var main = document.getElementById('wp-main');
    main.innerHTML = ''
      + '<div class="box"><div class="box-head"><h3>Courses List</h3>'
      + '<button class="btn teal" id="add-course-btn" type="button">+ Add Course</button></div>'
      + '<div id="courses-list-edit"></div>'
      + '<button class="btn" id="save-courses-btn" type="button" style="margin-top:12px">Save All Courses</button></div>'
      + '<div class="box"><div class="box-head"><h3>Flagship Program Modules (' + (db.modules || []).length + ')</h3></div>'
      + '<div id="modules-list-edit"></div>'
      + '<button class="btn" id="save-modules-btn" type="button" style="margin-top:12px">Save Modules</button></div>';

    function drawCourses() {
      document.getElementById('courses-list-edit').innerHTML = (db.courses || []).map(function (c, i) {
        return '<div class="box" style="background:#f9f9f9;padding:14px;margin-bottom:10px">'
          + '<div class="two-col">'
          + '<div class="fg"><label>Course Title</label><input data-ci="' + i + '" data-cf="title" value="' + esc(c.title) + '"></div>'
          + '<div class="fg"><label>Duration / Track</label><input data-ci="' + i + '" data-cf="duration" value="' + esc(c.duration || '') + '"></div>'
          + '</div>'
          + '<div class="fg"><label>Description</label><textarea data-ci="' + i + '" data-cf="description" rows="2">' + esc(c.description) + '</textarea></div>'
          + '<button class="btn danger" data-del-course="' + i + '" type="button">Remove</button>'
          + '</div>';
      }).join('');

      document.querySelectorAll('[data-cf]').forEach(function (el) {
        el.addEventListener('input', function () {
          db.courses[Number(el.dataset.ci)][el.dataset.cf] = el.value;
        });
      });
      document.querySelectorAll('[data-del-course]').forEach(function (b) {
        b.addEventListener('click', function () {
          db.courses.splice(Number(b.dataset.delCourse), 1);
          drawCourses();
        });
      });
    }

    function drawModules() {
      document.getElementById('modules-list-edit').innerHTML = (db.modules || []).map(function (m, i) {
        return '<div class="box" style="background:#f9f9f9;padding:14px;margin-bottom:10px">'
          + '<div class="two-col">'
          + '<div class="fg"><label>Module #' + (i + 1) + ' Title</label><input data-mi="' + i + '" data-mf="t" value="' + esc(m.t) + '"></div>'
          + '<div class="fg"><label>Week &amp; Hours</label><input data-mi="' + i + '" data-mf="w" value="' + esc(m.w) + '"></div>'
          + '</div>'
          + '<div class="fg"><label>Summary</label><textarea data-mi="' + i + '" data-mf="i" rows="2">' + esc(m.i) + '</textarea></div>'
          + '</div>';
      }).join('');

      document.querySelectorAll('[data-mf]').forEach(function (el) {
        el.addEventListener('input', function () {
          db.modules[Number(el.dataset.mi)][el.dataset.mf] = el.value;
        });
      });
    }

    drawCourses();
    drawModules();

    document.getElementById('add-course-btn').addEventListener('click', function () {
      db.courses.push({ id: 'course-' + Date.now(), title: 'New Course', description: 'Course description...', duration: '4 Weeks', mode: 'Offline / Online' });
      drawCourses();
    });
    document.getElementById('save-courses-btn').addEventListener('click', async function () {
      await api('/api/admin/courses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courses: db.courses })
      });
      toast('Courses saved!');
    });
    document.getElementById('save-modules-btn').addEventListener('click', async function () {
      await api('/api/admin/modules', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modules: db.modules })
      });
      toast('Modules saved!');
    });
  }

  function renderExtras() {
    document.getElementById('topbar-title').textContent = 'FAQs & Student Testimonials';
    var main = document.getElementById('wp-main');
    main.innerHTML = ''
      + '<div class="two-col">'
      + '<div class="box"><div class="box-head"><h3>FAQs (JSON-LD Schema Ready)</h3><button class="btn teal" id="add-faq" type="button">+ Add FAQ</button></div><div id="faq-list"></div><button class="btn" id="save-faqs" type="button">Save FAQs</button></div>'
      + '<div class="box"><div class="box-head"><h3>Student Testimonials</h3><button class="btn teal" id="add-test" type="button">+ Add Story</button></div><div id="test-list"></div><button class="btn" id="save-tests" type="button">Save Testimonials</button></div>'
      + '</div>';

    function drawFaqs() {
      document.getElementById('faq-list').innerHTML = (db.faqs || []).map(function (f, i) {
        return '<div class="box" style="padding:12px;background:#f9f9f9">'
          + '<div class="fg"><label>Question</label><input data-fi="' + i + '" data-ff="question" value="' + esc(f.question) + '"></div>'
          + '<div class="fg"><label>Answer</label><textarea data-fi="' + i + '" data-ff="answer" rows="2">' + esc(f.answer) + '</textarea></div>'
          + '<button class="btn danger" data-del-faq="' + i + '" type="button">Delete</button></div>';
      }).join('');
      document.querySelectorAll('[data-ff]').forEach(function (el) {
        el.addEventListener('input', function () { db.faqs[Number(el.dataset.fi)][el.dataset.ff] = el.value; });
      });
      document.querySelectorAll('[data-del-faq]').forEach(function (b) {
        b.addEventListener('click', function () { db.faqs.splice(Number(b.dataset.delFaq), 1); drawFaqs(); });
      });
    }

    function drawTests() {
      document.getElementById('test-list').innerHTML = (db.testimonials || []).map(function (t, i) {
        return '<div class="box" style="padding:12px;background:#f9f9f9">'
          + '<div class="fg"><label>Name</label><input data-ti="' + i + '" data-tf="name" value="' + esc(t.name) + '"></div>'
          + '<div class="fg"><label>Role / City</label><input data-ti="' + i + '" data-tf="role" value="' + esc(t.role) + '"></div>'
          + '<div class="fg"><label>Quote</label><textarea data-ti="' + i + '" data-tf="quote" rows="2">' + esc(t.quote) + '</textarea></div>'
          + '<button class="btn danger" data-del-test="' + i + '" type="button">Delete</button></div>';
      }).join('');
      document.querySelectorAll('[data-tf]').forEach(function (el) {
        el.addEventListener('input', function () { db.testimonials[Number(el.dataset.ti)][el.dataset.tf] = el.value; });
      });
      document.querySelectorAll('[data-del-test]').forEach(function (b) {
        b.addEventListener('click', function () { db.testimonials.splice(Number(b.dataset.delTest), 1); drawTests(); });
      });
    }

    drawFaqs();
    drawTests();

    document.getElementById('add-faq').addEventListener('click', function () {
      db.faqs.push({ id: 'faq-' + Date.now(), question: 'New Question?', answer: 'Answer...' });
      drawFaqs();
    });
    document.getElementById('save-faqs').addEventListener('click', async function () {
      await api('/api/admin/faqs', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ faqs: db.faqs }) });
      toast('FAQs saved!');
    });
    document.getElementById('add-test').addEventListener('click', function () {
      db.testimonials.push({ id: 'test-' + Date.now(), name: 'Student Name', role: 'Wayanad', quote: 'Great practical learning!' });
      drawTests();
    });
    document.getElementById('save-tests').addEventListener('click', async function () {
      await api('/api/admin/testimonials', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ testimonials: db.testimonials }) });
      toast('Testimonials saved!');
    });
  }

  function renderLeads() {
    document.getElementById('topbar-title').textContent = 'CRM Leads Pipeline';
    var stages = ['All', 'New', 'Contacted', 'Demo Booked', 'Enrolled', 'Lost'];
    var leads = (db.leads || []).filter(function (l) {
      var mStage = leadFilterStage === 'All' || l.stage === leadFilterStage;
      var q = leadSearch.toLowerCase();
      var mQ = !q || (l.name || '').toLowerCase().indexOf(q) >= 0 || (l.phone || '').toLowerCase().indexOf(q) >= 0 || (l.course || '').toLowerCase().indexOf(q) >= 0;
      return mStage && mQ;
    });

    var main = document.getElementById('wp-main');
    main.innerHTML = ''
      + '<div class="box"><div class="box-head"><h3>Enquiries &amp; Student Pipeline (' + leads.length + ')</h3>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
      + '<input id="lead-q" value="' + esc(leadSearch) + '" placeholder="Search name, phone, course..." style="padding:7px 10px;border:1px solid #8c8f94;border-radius:6px">'
      + '<button class="btn sec" id="export-csv" type="button">Export CSV</button></div></div>'
      + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">'
      + stages.map(function (st) {
        return '<button type="button" class="btn ' + (leadFilterStage === st ? 'teal' : 'sec') + '" data-lstage="' + st + '">' + st + '</button>';
      }).join('')
      + '</div>'
      + '<div class="table-wrap"><table><thead><tr><th>Lead</th><th>Course &amp; Mode</th><th>Stage</th><th>CRM Sync</th><th>Actions</th></tr></thead><tbody>'
      + (leads.map(function (l) {
        var waNum = String(l.phone || '').replace(/[^0-9]/g, '');
        var syncSt = (l.crmSync && l.crmSync.status) || 'internal_only';
        return '<tr>'
          + '<td><strong>' + esc(l.name) + '</strong><br><a href="tel:' + esc(l.phone) + '">' + esc(l.phone) + '</a>' + (l.email ? '<br><small>' + esc(l.email) + '</small>' : '') + '</td>'
          + '<td>' + esc(l.course) + '<br><small>' + esc(l.mode) + ' · ' + esc(l.sourcePage) + '</small></td>'
          + '<td><select data-lead-stage="' + esc(l.id) + '" style="padding:5px;border-radius:5px">'
          + ['New', 'Contacted', 'Demo Booked', 'Enrolled', 'Lost'].map(function (s) {
            return '<option value="' + s + '"' + (l.stage === s ? ' selected' : '') + '>' + s + '</option>';
          }).join('')
          + '</select></td>'
          + '<td><span class="pill ' + esc(syncSt) + '">' + esc(syncSt) + '</span><br><small>' + esc((l.crmSync && l.crmSync.message) || '') + '</small></td>'
          + '<td style="white-space:nowrap">'
          + '<a class="btn sec" href="https://wa.me/' + esc(waNum) + '?text=' + encodeURIComponent('Hi ' + l.name + ', thanks for enquiring about ' + l.course + ' at Growity Academy!') + '" target="_blank">WhatsApp</a> '
          + '<button class="btn sec" data-retry-crm="' + esc(l.id) + '" type="button">Sync CRM</button> '
          + '<button class="btn sec" data-open-lead="' + esc(l.id) + '" type="button">Notes</button> '
          + '<button class="btn danger" data-del-lead="' + esc(l.id) + '" type="button">✕</button>'
          + '</td></tr>';
      }).join('') || '<tr><td colspan="5">No leads match this filter.</td></tr>')
      + '</tbody></table></div></div>'
      + (selectedLeadId ? renderLeadDetailBox() : '');

    document.getElementById('lead-q').addEventListener('input', function (e) {
      leadSearch = e.target.value;
      renderLeads();
    });
    main.querySelectorAll('[data-lstage]').forEach(function (b) {
      b.addEventListener('click', function () {
        leadFilterStage = b.getAttribute('data-lstage');
        renderLeads();
      });
    });
    main.querySelectorAll('[data-lead-stage]').forEach(function (sel) {
      sel.addEventListener('change', async function () {
        await api('/api/admin/leads/' + encodeURIComponent(sel.dataset.leadStage), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stage: sel.value })
        });
        await loadDb();
        toast('Lead stage updated');
      });
    });
    main.querySelectorAll('[data-retry-crm]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var r = await api('/api/admin/crm/retry/' + encodeURIComponent(b.dataset.retryCrm), { method: 'POST' });
        await loadDb();
        toast(r.result.message);
        renderLeads();
      });
    });
    main.querySelectorAll('[data-open-lead]').forEach(function (b) {
      b.addEventListener('click', function () {
        selectedLeadId = b.dataset.openLead;
        renderLeads();
      });
    });
    main.querySelectorAll('[data-del-lead]').forEach(function (b) {
      b.addEventListener('click', async function () {
        if (!confirm('Delete this lead?')) return;
        await api('/api/admin/leads/' + encodeURIComponent(b.dataset.delLead), { method: 'DELETE' });
        if (selectedLeadId === b.dataset.delLead) selectedLeadId = null;
        await loadDb();
        toast('Lead removed');
        renderLeads();
      });
    });
    document.getElementById('export-csv').addEventListener('click', function () {
      var rows = [['Name', 'Phone', 'Email', 'Course', 'Mode', 'Stage', 'Message', 'Source', 'Created']];
      (db.leads || []).forEach(function (l) {
        rows.push([l.name, l.phone, l.email, l.course, l.mode, l.stage, l.message, l.sourcePage, l.createdAt]);
      });
      var csv = rows.map(function (r) {
        return r.map(function (c) { return '"' + String(c || '').replace(/"/g, '""') + '"'; }).join(',');
      }).join('\n');
      var blob = new Blob([csv], { type: 'text/csv' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'growity-crm-leads.csv';
      a.click();
    });

    var notesForm = document.getElementById('lead-notes-form');
    if (notesForm) {
      notesForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        await api('/api/admin/leads/' + encodeURIComponent(selectedLeadId), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            notes: document.getElementById('ln-notes').value,
            followUpDate: document.getElementById('ln-date').value
          })
        });
        await loadDb();
        toast('Lead notes saved');
        renderLeads();
      });
    }
  }

  function renderLeadDetailBox() {
    var l = (db.leads || []).find(function (x) { return x.id === selectedLeadId; });
    if (!l) return '';
    return '<div class="box"><div class="box-head"><h3>Lead Details: ' + esc(l.name) + '</h3></div>'
      + '<p><strong>Message:</strong> ' + esc(l.message || '—') + '</p>'
      + '<p><strong>UTM:</strong> source=' + esc(l.utmSource || 'direct') + ', medium=' + esc(l.utmMedium || '—') + ', campaign=' + esc(l.utmCampaign || '—') + '</p>'
      + '<form id="lead-notes-form"><div class="two-col">'
      + '<div class="fg"><label>Counselor Notes</label><textarea id="ln-notes" rows="3">' + esc(l.notes || '') + '</textarea></div>'
      + '<div class="fg"><label>Next Follow-up Date</label><input id="ln-date" type="date" value="' + esc(l.followUpDate || '') + '"></div>'
      + '</div><button class="btn teal" type="submit">Save Notes</button></form></div>';
  }

  function renderCrmSettings() {
    document.getElementById('topbar-title').textContent = 'CRM Integrations (n8n, HubSpot, Zoho, Google Sheets)';
    var crm = (db.settings && db.settings.crm) || {};
    var main = document.getElementById('wp-main');
    main.innerHTML = ''
      + '<div class="box"><div class="box-head"><h3>Connect External CRM</h3>'
      + '<button class="btn teal" id="test-crm-btn" type="button">Send Test Lead to CRM</button></div>'
      + '<form id="crm-cfg-form">'
      + '<div class="fg"><label>Active CRM Connector</label><select id="crm-provider">'
      + '<option value="internal_only"' + (crm.provider === 'internal_only' ? ' selected' : '') + '>Built-in Growity CRM Only</option>'
      + '<option value="webhook"' + (crm.provider === 'webhook' ? ' selected' : '') + '>Generic Webhook (n8n / Zapier / Make / Pabbly)</option>'
      + '<option value="hubspot"' + (crm.provider === 'hubspot' ? ' selected' : '') + '>HubSpot CRM (Forms API or Private App)</option>'
      + '<option value="zoho"' + (crm.provider === 'zoho' ? ' selected' : '') + '>Zoho CRM / Bigin Webhook</option>'
      + '<option value="googlesheets"' + (crm.provider === 'googlesheets' ? ' selected' : '') + '>Google Sheets Apps Script Web App</option>'
      + '</select></div>'
      + '<div class="two-col">'
      + '<div class="fg"><label>Webhook URL (n8n / Zapier / Make)</label><input id="crm-webhook" value="' + esc(crm.webhookUrl || '') + '" placeholder="https://your-n8n.domain/webhook/growity-lead"></div>'
      + '<div class="fg"><label>Webhook Auth Header (Optional)</label><input id="crm-auth" value="' + esc(crm.webhookAuthHeader || '') + '" placeholder="Bearer your-secret-token"></div>'
      + '<div class="fg"><label>HubSpot Portal ID</label><input id="crm-hs-portal" value="' + esc(crm.hubspotPortalId || '') + '"></div>'
      + '<div class="fg"><label>HubSpot Form GUID</label><input id="crm-hs-form" value="' + esc(crm.hubspotFormGuid || '') + '"></div>'
      + '<div class="fg"><label>HubSpot Private App Token (Optional)</label><input id="crm-hs-token" type="password" value="' + esc(crm.hubspotPrivateToken || '') + '"></div>'
      + '<div class="fg"><label>Zoho CRM / Flow Webhook URL</label><input id="crm-zoho" value="' + esc(crm.zohoWebhookUrl || '') + '"></div>'
      + '</div>'
      + '<div class="fg"><label>Google Sheets Apps Script Web App URL</label><input id="crm-gsheets" value="' + esc(crm.googleSheetsUrl || '') + '"></div>'
      + '<button class="btn" type="submit">Save CRM Settings</button>'
      + '</form><div id="crm-test-result" style="margin-top:12px"></div></div>'
      + '<div class="box"><div class="box-head"><h3>Recent CRM Sync Logs</h3></div>'
      + '<div class="table-wrap"><table><thead><tr><th>Time</th><th>Lead</th><th>Provider</th><th>Status</th><th>Details</th></tr></thead><tbody>'
      + ((db.crmLogs || []).slice(0, 20).map(function (log) {
        return '<tr><td>' + esc(new Date(log.lastSyncedAt).toLocaleString()) + '</td>'
          + '<td>' + esc(log.leadName) + '</td>'
          + '<td>' + esc(log.provider) + '</td>'
          + '<td><span class="pill ' + esc(log.status) + '">' + esc(log.status) + '</span></td>'
          + '<td>' + esc(log.message) + '</td></tr>';
      }).join('') || '<tr><td colspan="5">No CRM sync logs yet.</td></tr>')
      + '</tbody></table></div></div>';

    function collectCrm() {
      return {
        provider: document.getElementById('crm-provider').value,
        webhookUrl: document.getElementById('crm-webhook').value.trim(),
        webhookAuthHeader: document.getElementById('crm-auth').value.trim(),
        hubspotPortalId: document.getElementById('crm-hs-portal').value.trim(),
        hubspotFormGuid: document.getElementById('crm-hs-form').value.trim(),
        hubspotPrivateToken: document.getElementById('crm-hs-token').value.trim(),
        zohoWebhookUrl: document.getElementById('crm-zoho').value.trim(),
        googleSheetsUrl: document.getElementById('crm-gsheets').value.trim()
      };
    }

    document.getElementById('crm-cfg-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      await api('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crm: collectCrm() })
      });
      await loadDb();
      toast('CRM settings saved!');
    });

    document.getElementById('test-crm-btn').addEventListener('click', async function () {
      var box = document.getElementById('crm-test-result');
      box.textContent = 'Sending test lead...';
      var res = await api('/api/admin/crm/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ crm: collectCrm() })
      });
      await loadDb();
      box.innerHTML = '<span class="pill ' + esc(res.result.status) + '">' + esc(res.result.status) + '</span> ' + esc(res.result.message);
    });
  }

  function renderSeoSettings() {
    document.getElementById('topbar-title').textContent = 'SEO, Tracking & Site Settings';
    var s = db.settings || {};
    var seo = s.seo || {};
    var ann = s.announcementBar || {};

    var main = document.getElementById('wp-main');
    main.innerHTML = ''
      + '<div class="box"><div class="box-head"><h3>Global SEO, Brand &amp; Tracking</h3></div>'
      + '<form id="seo-settings-form">'
      + '<div class="two-col">'
      + '<div class="fg"><label>Site Title</label><input id="s-title" value="' + esc(s.siteTitle) + '"></div>'
      + '<div class="fg"><label>Production Base URL (for Canonical &amp; Sitemap)</label><input id="s-url" value="' + esc(s.baseUrl) + '"></div>'
      + '<div class="fg"><label>WhatsApp Number (digits only)</label><input id="s-wa" value="' + esc(s.whatsappNumber) + '"></div>'
      + '<div class="fg"><label>Display Phone</label><input id="s-ph" value="' + esc(s.displayPhone) + '"></div>'
      + '<div class="fg"><label>Admissions Email</label><input id="s-em" value="' + esc(s.email) + '"></div>'
      + '<div class="fg"><label>Location</label><input id="s-loc" value="' + esc(s.location) + '"></div>'
      + '<div class="fg"><label>Website URL (Web Icon Link)</label><input id="s-web" value="' + esc(s.websiteUrl || s.baseUrl || '') + '"></div>'
      + '<div class="fg"><label>LinkedIn URL</label><input id="s-li" value="' + esc(s.linkedinUrl || '') + '"></div>'
      + '<div class="fg"><label>Instagram URL</label><input id="s-ig" value="' + esc(s.instagramUrl || '') + '"></div>'
      + '<div class="fg"><label>Facebook URL</label><input id="s-fb" value="' + esc(s.facebookUrl || '') + '"></div>'
      + '</div>'
      + '<div class="fg"><label>Default SEO Meta Description</label><textarea id="s-desc" rows="2">' + esc(seo.defaultDescription) + '</textarea></div>'
      + '<div class="fg"><label>Default Keywords</label><input id="s-kw" value="' + esc(seo.defaultKeywords) + '"></div>'
      + '<div class="two-col">'
      + '<div class="fg"><label>Google Analytics 4 ID (e.g. G-XXXX)</label><input id="s-ga4" value="' + esc(seo.ga4Id || '') + '"></div>'
      + '<div class="fg"><label>Meta Pixel ID</label><input id="s-px" value="' + esc(seo.metaPixelId || '') + '"></div>'
      + '<div class="fg"><label>Google Search Console Verification Code</label><input id="s-gsc" value="' + esc(seo.gscVerification || '') + '"></div>'
      + '<div class="fg"><label>Search Engine Indexing</label><select id="s-robots"><option value="true"' + (seo.robotsIndex !== false ? ' selected' : '') + '>Allow Indexing (index, follow)</option><option value="false"' + (seo.robotsIndex === false ? ' selected' : '') + '>Discourage Search Engines (noindex)</option></select></div>'
      + '</div>'
      + '<hr style="border:0;border-top:1px solid #dcdcde;margin:16px 0">'
      + '<h4>Top Announcement Banner</h4>'
      + '<div class="two-col">'
      + '<div class="fg"><label>Banner Text</label><input id="s-anntxt" value="' + esc(ann.text || '') + '"></div>'
      + '<div class="fg"><label>Enabled</label><select id="s-annen"><option value="true"' + (ann.enabled ? ' selected' : '') + '>Enabled</option><option value="false"' + (!ann.enabled ? ' selected' : '') + '>Hidden</option></select></div>'
      + '</div>'
      + '<button class="btn teal" type="submit">Save SEO &amp; Site Settings</button>'
      + '</form></div>';

    document.getElementById('seo-settings-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      await api('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteTitle: document.getElementById('s-title').value,
          baseUrl: document.getElementById('s-url').value,
          whatsappNumber: document.getElementById('s-wa').value,
          displayPhone: document.getElementById('s-ph').value,
          email: document.getElementById('s-em').value,
          location: document.getElementById('s-loc').value,
          websiteUrl: document.getElementById('s-web').value.trim(),
          linkedinUrl: document.getElementById('s-li').value.trim(),
          instagramUrl: document.getElementById('s-ig').value.trim(),
          facebookUrl: document.getElementById('s-fb').value.trim(),
          announcementBar: {
            enabled: document.getElementById('s-annen').value === 'true',
            text: document.getElementById('s-anntxt').value
          },
          seo: {
            defaultDescription: document.getElementById('s-desc').value,
            defaultKeywords: document.getElementById('s-kw').value,
            ga4Id: document.getElementById('s-ga4').value.trim(),
            metaPixelId: document.getElementById('s-px').value.trim(),
            gscVerification: document.getElementById('s-gsc').value.trim(),
            robotsIndex: document.getElementById('s-robots').value === 'true'
          }
        })
      });
      await loadDb();
      toast('SEO & Site settings saved!');
    });
  }

  function renderTools() {
    document.getElementById('topbar-title').textContent = 'Export, WordPress WXR & Security';
    var main = document.getElementById('wp-main');
    main.innerHTML = ''
      + '<div class="two-col">'
      + '<div class="box"><div class="box-head"><h3>Export Content</h3></div>'
      + '<p>Download your entire CMS + CRM database as JSON, or export a standard <strong>WordPress WXR XML</strong> file to import into WordPress.org.</p>'
      + '<div style="display:flex;gap:10px;flex-wrap:wrap">'
      + '<a class="btn teal" href="/api/admin/export/wxr">Download WordPress XML (.wxr)</a>'
      + '<a class="btn sec" href="/api/admin/export/json">Download Full JSON Backup</a>'
      + '</div></div>'
      + '<div class="box"><div class="box-head"><h3>Change Admin Password</h3></div>'
      + '<form id="pw-form">'
      + '<div class="fg"><label>New Password (min 6 chars)</label><input id="new-pw" type="password" minlength="6" required></div>'
      + '<button class="btn" type="submit">Update Password</button>'
      + '</form></div>'
      + '</div>'
      + '<div class="box"><div class="box-head"><h3>REST API &amp; SEO Endpoints</h3></div>'
      + '<ul>'
      + '<li><code>GET /sitemap.xml</code> — Dynamic XML Sitemap for Google Search Console</li>'
      + '<li><code>GET /robots.txt</code> — Search crawler rules</li>'
      + '<li><code>GET /wp-json/growity/v1/posts</code> — WordPress-compatible Posts JSON API</li>'
      + '<li><code>GET /wp-json/growity/v1/courses</code> — Courses &amp; Curriculum JSON API</li>'
      + '<li><code>POST /api/leads</code> — Public CRM Lead Ingestion Endpoint</li>'
      + '</ul></div>';

    document.getElementById('pw-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      await api('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: document.getElementById('new-pw').value })
      });
      document.getElementById('new-pw').value = '';
      toast('Admin password updated!');
    });
  }

  function renderTab() {
    if (activeTab === 'dashboard') renderDashboard();
    else if (activeTab === 'posts') renderPosts();
    else if (activeTab === 'pages') renderPages();
    else if (activeTab === 'courses') renderCoursesTab();
    else if (activeTab === 'extras') renderExtras();
    else if (activeTab === 'leads') renderLeads();
    else if (activeTab === 'crm') renderCrmSettings();
    else if (activeTab === 'seo') renderSeoSettings();
    else if (activeTab === 'tools') renderTools();
  }

  async function boot() {
    try {
      await api('/api/auth/me');
      document.getElementById('login-view').style.display = 'none';
      document.getElementById('admin-shell').style.display = 'grid';
      await loadDb();
      var hashTab = (location.hash || '').slice(1);
      if (['dashboard', 'posts', 'pages', 'courses', 'extras', 'leads', 'crm', 'seo', 'tools'].indexOf(hashTab) >= 0) {
        activeTab = hashTab;
      }
      switchTab(activeTab);
    } catch (_) {
      document.getElementById('login-view').style.display = 'grid';
      document.getElementById('admin-shell').style.display = 'none';
    }
  }

  document.getElementById('login-form').addEventListener('submit', async function (e) {
    e.preventDefault();
    var errEl = document.getElementById('login-err');
    errEl.textContent = '';
    try {
      await api('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: document.getElementById('login-user').value,
          password: document.getElementById('login-pass').value
        })
      });
      await boot();
    } catch (err) {
      errEl.textContent = err.message;
    }
  });

  document.getElementById('logout-btn').addEventListener('click', async function () {
    await api('/api/auth/logout', { method: 'POST' });
    location.reload();
  });

  document.querySelectorAll('#wp-menu button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      switchTab(btn.getAttribute('data-tab'));
    });
  });

  document.getElementById('sidebar-open').addEventListener('click', function () {
    document.getElementById('wp-sidebar').classList.add('open');
  });
  document.getElementById('sidebar-close').addEventListener('click', function () {
    document.getElementById('wp-sidebar').classList.remove('open');
  });

  boot();
})();
