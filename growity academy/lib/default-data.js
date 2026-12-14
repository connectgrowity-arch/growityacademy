/**
 * Default seed data for Growity Academy WordPress-style CMS & CRM.
 * Preserves all original copy and flagship curriculum while adding
 * SEO metadata, blog posts, FAQs, testimonials, and CRM configuration.
 */

function createDefaultData() {
  const now = new Date().toISOString();

  return {
    settings: {
      siteTitle: 'Growity Academy',
      tagline: 'Digital marketing training in Wayanad',
      baseUrl: 'https://academy.growity.in',
      whatsappNumber: '917907001715',
      displayPhone: '+91 79070 01715',
      email: 'connect.growity@gmail.com',
      websiteUrl: 'https://academy.growity.in',
      linkedinUrl: 'https://www.linkedin.com/in/growity-academy',
      instagramUrl: 'https://www.instagram.com/growityacademy/',
      facebookUrl: 'https://www.facebook.com/profile.php?id=61595594720039',
      location: 'Kalpetta, Wayanad, Kerala',
      addressStreet: 'Kalpetta',
      addressLocality: 'Wayanad',
      addressRegion: 'Kerala',
      addressCountry: 'IN',
      agencyText: 'Growity digital marketing agency',
      footerTagline: 'Growity Academy. We build marketers.',
      defaultTheme: 'auto',
      announcementBar: {
        enabled: true,
        text: 'Next Kalpetta & Live Online Batch enrolling now — max 15 seats per batch.',
        ctaText: 'Book Free Demo',
        ctaUrl: '/contact'
      },
      seo: {
        titleTemplate: '%title% | Growity Academy Wayanad',
        defaultTitle: 'Growity Academy | Digital Marketing & AI Training in Wayanad',
        defaultDescription: 'Learn practical digital marketing, SEO, Meta & Google Ads, automation, and AI tools by doing real work. Growity Academy, Kalpetta, Wayanad, Kerala.',
        defaultKeywords: 'digital marketing course in wayanad, digital marketing institute kalpetta, AI marketing training kerala, SEO Meta ads course wayanad, Growity Academy',
        ogImage: '/assets/logo-dark.png',
        ga4Id: '',
        metaPixelId: '',
        gscVerification: '',
        robotsIndex: true
      },
      crm: {
        provider: 'internal_only', // 'webhook' | 'hubspot' | 'zoho' | 'googlesheets' | 'internal_only'
        autoOpenWhatsApp: true,
        webhookUrl: '',
        webhookAuthHeader: '',
        hubspotPortalId: '',
        hubspotFormGuid: '',
        hubspotPrivateToken: '',
        zohoWebhookUrl: '',
        googleSheetsUrl: '',
        notifyEmailWebhook: ''
      },
      admin: {
        username: 'admin',
        // Default password: growity2026 (user can change inside Settings)
        passwordHash: '',
        sessionSecret: ''
      }
    },

    pages: {
      home: {
        slug: '',
        seoTitle: 'Growity Academy | Digital Marketing & AI Training in Wayanad',
        seoDescription: 'Learn practical digital marketing, SEO, Meta & Google Ads, CRM automation and AI tools by doing real work at Growity Academy, Kalpetta, Wayanad.',
        focusKeyword: 'digital marketing training in Wayanad',
        heroTag: 'Digital marketing training academy',
        heroPrefix: 'Learn',
        rotatingWords: [
          'AI digital marketing',
          'marketing',
          'social media',
          'Meta ads',
          'SEO',
          'AI tools',
          'freelancing'
        ],
        heroHighlight: 'Build your career.',
        heroLead: 'Practical digital marketing and AI training in simple English, with a warm Kerala touch. Learn by working on real campaigns, not just watching slides.',
        heroPrimaryBtn: 'Join the next batch',
        heroSecondaryBtn: 'See courses',
        heroPills: ['Kalpetta, Wayanad', 'Beginner friendly', 'Hands-on learning'],
        boardTitle: 'What you will learn',
        boardItems: [
          'Social media marketing',
          'Meta and Google ads',
          'SEO and websites',
          'AI digital marketing',
          'Freelancing and getting hired'
        ],
        audienceTag: 'Who is it for',
        audienceHeading: 'Made for anyone ready to start',
        audienceCards: [
          {
            icon: '1',
            title: 'Students & graduates',
            description: 'Add a skill employers want and start your career in marketing.'
          },
          {
            icon: '2',
            title: 'Business owners',
            description: 'Learn to market your own shop or brand and stop depending on others.'
          },
          {
            icon: '3',
            title: 'Freelancers & job seekers',
            description: 'Learn the skills to find clients or move into a digital role.'
          }
        ],
        stepsTag: 'How you learn',
        stepsHeading: 'Simple steps, real results',
        stepsCards: [
          {
            title: 'Learn the basics',
            description: 'Short, clear lessons that explain each topic in plain English.'
          },
          {
            title: 'Practise on real work',
            description: 'Plan posts, run ads and build pages, with feedback from trainers.'
          },
          {
            title: 'Start earning or growing',
            description: 'Use your skills for a job, for clients or for your own business.'
          }
        ]
      },
      courses: {
        slug: 'courses',
        seoTitle: 'Digital Marketing & AI Courses in Wayanad | Growity Academy',
        seoDescription: 'Explore our 3-month flagship AI Marketing & Automation Mastery (96 live hours, 10 modules + capstone) and skill tracks in Kalpetta, Wayanad.',
        focusKeyword: 'AI marketing course Wayanad',
        tag: 'Courses',
        heading: 'What you can learn at Growity Academy',
        lead: 'Ask us about batch dates, timings and fees — enquire online or chat on WhatsApp.',
        flagshipTag: 'Flagship program',
        flagshipHeading: 'AI Marketing & Automation Mastery',
        flagshipLead: 'Don’t just run marketing. Build the machine behind it. Digital marketing, AI, vibe coding, automation and analytics in one live course.'
      },
      'why-academy': {
        slug: 'why-academy',
        seoTitle: 'Why Choose Growity Academy Kalpetta | Agency-Backed Training',
        seoDescription: 'Learn digital marketing from practising agency marketers in Kalpetta, Wayanad. Simple English, live projects, AI workflows and career guidance.',
        focusKeyword: 'Growity Academy Kalpetta',
        tag: 'Why Growity Academy',
        heading: 'Learn from people who do the work',
        lead: 'Growity is a digital marketing agency, so what we teach is what we use.',
        cards: [
          { title: 'Agency-backed training', description: 'Lessons come from real marketing work, not only from books.' },
          { title: 'Simple English', description: 'Clear explanations that anyone can follow, with help whenever you are stuck.' },
          { title: 'Practical learning', description: 'You practise on live tasks so you finish with skills you can show.' },
          { title: 'AI included', description: 'Learn the AI tools that are changing how marketing is done today.' },
          { title: 'Local and friendly', description: 'Based in Kalpetta, Wayanad. Talk to a real person before you join.' },
          { title: 'Career guidance', description: 'Advice on freelancing, building a portfolio and finding your first role.' }
        ]
      },
      blog: {
        slug: 'blog',
        seoTitle: 'Digital Marketing & AI Blog | Growity Academy Wayanad',
        seoDescription: 'Guides, local marketing playbooks, SEO checklists, and AI workflow tutorials from Growity Academy in Kalpetta, Wayanad.',
        focusKeyword: 'digital marketing blog Wayanad',
        tag: 'Academy Journal',
        heading: 'Insights, guides & AI playbooks',
        lead: 'Practical tutorials on SEO, Meta Ads, CRM automation, and building a marketing career from Kerala.'
      },
      contact: {
        slug: 'contact',
        seoTitle: 'Contact & Batch Enquiry | Growity Academy Kalpetta, Wayanad',
        seoDescription: 'Enquire about upcoming digital marketing and AI batch dates, fees, and timings at Growity Academy in Kalpetta, Wayanad.',
        focusKeyword: 'Growity Academy contact Wayanad',
        tag: 'Contact',
        heading: 'Ready to start learning?',
        lead: 'Send us your details and our admissions team will share batch dates, syllabus and fee options.'
      }
    },

    courses: [
      {
        id: 'course-1',
        title: 'Social media marketing',
        description: 'Content ideas, posting, reels and growing an audience on Instagram and Facebook.',
        duration: 'Week 5 Track',
        mode: 'Offline / Live Online',
        featured: false
      },
      {
        id: 'course-2',
        title: 'Meta & Google ads',
        description: 'Set up, run and improve paid ads that bring enquiries and sales.',
        duration: 'Weeks 6–7 Track',
        mode: 'Offline / Live Online',
        featured: false
      },
      {
        id: 'course-3',
        title: 'SEO & websites',
        description: 'Get found on Google and understand how a good website works.',
        duration: 'Weeks 2–4 Track',
        mode: 'Offline / Live Online',
        featured: false
      },
      {
        id: 'course-4',
        title: 'Canva & content creation',
        description: 'Design posters, posts and short videos that look professional.',
        duration: 'Practical Track',
        mode: 'Offline / Live Online',
        featured: false
      },
      {
        id: 'course-5',
        title: 'AI for marketers',
        description: 'Use AI tools to write, design, plan and work faster, the smart way.',
        duration: 'AI Track',
        mode: 'Offline / Live Online',
        featured: false
      },
      {
        id: 'course-6',
        title: 'Freelancing & career',
        description: 'Find clients, price your work and get ready for digital marketing jobs.',
        duration: 'Career Track',
        mode: 'Offline / Live Online',
        featured: false
      },
      {
        id: 'course-7',
        title: 'AI digital marketing',
        description: 'Our flagship 3-month program: 10 modules and a capstone in 96 live hours, with AI, automation and analytics included. See every module below.',
        duration: '3 Months (96 Hours)',
        mode: 'Flagship Cohort',
        featured: true
      }
    ],

    stats: [
      { value: 3, label: 'months, live' },
      { value: 96, label: 'live hours with projects' },
      { value: 10, label: 'modules + capstone' },
      { value: 15, label: 'students max per batch' }
    ],

    modules: [
      {
        id: 'mod-1',
        t: 'Marketing Strategy & AI Foundations',
        w: 'Week 1',
        h: '6 hours',
        s: ['Market'],
        i: 'Research customers and competitors with AI, then define the positioning, offer and unit economics every later module depends on.',
        k: [
          'Digital marketing ecosystem and the full funnel',
          'AI customer research: reviews, personas, buying triggers',
          'Positioning, offer design and proof points',
          'Unit economics: LTV, CAC, break-even CPL, target CPA',
          'Measurement plan: KPIs, events and UTM rules',
          'Prompt engineering and a personal prompt library'
        ],
        T: ['ChatGPT', 'Claude', 'Perplexity', 'Google Sheets'],
        p: 'Growth Strategy Brief',
        o: 'Knows who to target, what a lead is worth and what success looks like.'
      },
      {
        id: 'mod-2',
        t: 'Neuromarketing & Consumer Psychology',
        w: 'Weeks 1–2',
        h: '5 hours',
        s: ['Market', 'Create'],
        i: 'Understand how buyers decide, and apply persuasion principles ethically to ads, landing pages and messages.',
        k: [
          'How buying decisions happen: attention, emotion, memory',
          'Social proof, scarcity, anchoring, loss aversion, authority',
          'Pricing psychology: charm pricing, decoys, EMI framing',
          'Visual attention: faces, colour, contrast, eye path',
          'Storytelling and trust for high-consideration purchases',
          'Ethics: honest urgency vs dark patterns, ASCI guidelines'
        ],
        T: ['Meta Ad Library', 'Microsoft Clarity', 'ChatGPT', 'Claude'],
        p: 'Persuasion Audit & Message Playbook',
        o: 'Can explain why an ad converts, and persuade without misleading.'
      },
      {
        id: 'mod-3',
        t: 'SEO, SEM & AI Search',
        w: 'Weeks 2–3',
        h: '9 hours',
        s: ['Market'],
        i: 'Audit a website, plan organic and paid search together, and win visibility in AI-generated answers.',
        k: [
          'Search foundations, intent and E-E-A-T',
          'Keyword and competitor research, money pages first',
          'On-page and technical SEO, schema, Core Web Vitals',
          'Local SEO with Google Business Profile',
          'AEO / GEO: getting cited in ChatGPT, Gemini, AI Overviews',
          'SEM: how SEO and Google Search Ads work together'
        ],
        T: ['Search Console', 'Semrush / Ubersuggest', 'Screaming Frog', 'PageSpeed Insights', 'Keyword Planner'],
        p: 'SEO & AI Search Audit + 90-Day Plan',
        o: 'Can grow organic and AI-search visibility with a prioritised plan.'
      },
      {
        id: 'mod-4',
        t: 'Websites, Landing Pages & Vibe Coding',
        w: 'Weeks 3–4',
        h: '9 hours',
        s: ['Build'],
        i: 'Build landing pages that convert, and use vibe coding to ship pages and lead-magnet tools without a developer.',
        k: [
          'Domain, hosting, WordPress and Elementor',
          'Landing page anatomy and CRO principles',
          'Form design for lead quality and smart thank-you pages',
          'Web literacy: HTML, CSS and JavaScript basics',
          'Prompt-to-code, AI app builders, deploy on Netlify',
          'Lead-magnet tools: calculators, quizzes, checkers'
        ],
        T: ['WordPress + Elementor', 'Lovable / Bolt', 'Claude', 'GitHub', 'Netlify'],
        p: 'Live Landing Page + Vibe-Coded Tool',
        o: 'Can launch pages and tools that are ready for paid traffic.'
      },
      {
        id: 'mod-5',
        t: 'Social Media Marketing & AI Content',
        w: 'Week 5',
        h: '9 hours',
        s: ['Create'],
        i: 'Plan organic social strategy, and produce on-brand design and video content with AI.',
        k: [
          'Platform roles: Instagram, Facebook, LinkedIn, YouTube',
          'Content pillars and a 30-day content calendar',
          'Creative strategy: angles, hooks and a testing matrix',
          'AI copywriting with AIDA, PAS and brand voice',
          'AI design with Canva AI and image generation',
          'AI video: reels, voiceovers, CapCut, UGC-style ads'
        ],
        T: ['Canva AI', 'AI image generator', 'CapCut', 'Meta Business Suite'],
        p: '30-Day Calendar + 10 Ad Creatives',
        o: 'Can produce a month of content and ad-ready creatives.'
      },
      {
        id: 'mod-6',
        t: 'Performance Marketing: Meta & Google Ads',
        w: 'Weeks 6–7',
        h: '16 hours',
        s: ['Scale'],
        i: 'Plan budgets, install tracking, then run and optimise campaigns for qualified leads, not cheap leads.',
        k: [
          'Tracking first: GA4, GTM, Pixel, Conversions API',
          'Media planning from target CPA',
          'Meta Ads: structure, Advantage+, lead forms, retargeting',
          'Google Ads: Search, PMax and YouTube with guardrails',
          'A/B testing, creative fatigue and scaling rules',
          'Cost per qualified lead and AI campaign analysis'
        ],
        T: ['Meta Ads Manager', 'Events Manager', 'Google Ads', 'GA4', 'GTM', 'Tag Assistant'],
        p: 'Live Lead Funnel Sprint',
        o: 'Can launch and optimise paid campaigns against business targets.'
      },
      {
        id: 'mod-7',
        t: 'Data Analytics & Reporting',
        w: 'Week 8',
        h: '8 hours',
        s: ['Analyse'],
        i: 'Turn marketing data into decisions, and report results clearly to clients and managers.',
        k: [
          'KPI trees linking business goals to channel metrics',
          'GA4 explorations, funnels and audiences',
          'Advanced Google Tag Manager events',
          'Attribution basics and the CRM as source of truth',
          'Looker Studio dashboards from spend to revenue',
          'AI-assisted analysis and data storytelling'
        ],
        T: ['GA4', 'GTM', 'Looker Studio', 'Google Sheets', 'Microsoft Clarity'],
        p: 'Performance Dashboard + Monthly Report',
        o: 'Can measure the full funnel and defend every recommendation.'
      },
      {
        id: 'mod-8',
        t: 'Marketing Automation, CRM & WhatsApp',
        w: 'Week 9',
        h: '10 hours',
        s: ['Automate'],
        i: 'Connect lead sources to a CRM, and automate follow-up across WhatsApp, Instagram and email.',
        k: [
          'APIs, webhooks and n8n workflows',
          'CRM pipeline design: stages, MQL vs SQL, ownership',
          'Speed-to-lead and the sales handoff',
          'WhatsApp Business API: templates, opt-in, 24-hour window',
          'Instagram comment-to-DM automation',
          'Email with Brevo, deliverability, DPDP Act basics'
        ],
        T: ['n8n', 'HubSpot CRM', 'WhatsApp Cloud API', 'ManyChat', 'Brevo'],
        p: 'Automated Lead Capture & Follow-up',
        o: 'Can build systems that respond to every lead in minutes.'
      },
      {
        id: 'mod-9',
        t: 'AI-Powered Marketing & AI Agents',
        w: 'Week 10',
        h: '6 hours',
        s: ['Automate', 'Scale'],
        i: 'Add an AI layer to the lead system, and use AI agents safely under human control.',
        k: [
          'Where AI fits in the marketing stack',
          'AI lead scoring against a written rubric',
          'AI FAQ assistants with human handoff',
          'Sending qualified leads back to Meta and Google',
          'Automated AI reporting',
          'AI agents, custom assistants and their limits'
        ],
        T: ['n8n', 'OpenAI / Claude API', 'ChatGPT', 'Claude'],
        p: 'End-to-End AI Lead System',
        o: 'Can build AI workflows that save time without losing control.'
      },
      {
        id: 'mod-10',
        t: 'Personal Brand, Freelancing & Career',
        w: 'Weeks 4, 8, 11',
        h: '6 hours',
        s: ['Scale'],
        i: 'Turn projects into proof, and win jobs or clients with a focused personal brand.',
        k: [
          'Niche choice and a positioning statement',
          'LinkedIn optimisation and an AI content plan',
          'Portfolio of problem → action → result case studies',
          'Productised services and value-based pricing',
          'Proposals, client handling and agency basics',
          'Case interviews and certification guidance'
        ],
        T: ['LinkedIn', 'Canva', 'Portfolio site', 'Notion / Google Docs'],
        p: 'Career & Client Kit',
        o: 'Can present work as business results and win roles or clients.'
      },
      {
        id: 'mod-11',
        t: 'Final Capstone: The Growity Growth Engine',
        w: 'Weeks 11–12',
        h: '12 hours + Demo Day',
        s: ['Market', 'Create', 'Build', 'Automate', 'Analyse', 'Scale'],
        a: 1,
        i: 'One business, one system. Bring all six stages together and build a complete growth engine for a real business.',
        k: [
          'Market research, positioning and offer, unit economics',
          'SEO and AI search plan, persuasion playbook',
          'Content calendar and AI ad creatives',
          'Landing page and vibe-coded tool',
          'Meta / Google ads',
          'CRM pipeline, AI qualification, WhatsApp and email, sales handoff',
          'Analytics dashboard, final report and client pitch'
        ],
        T: [],
        p: 'Demo Day',
        o: 'Pitch your system to mentors and invited business owners. Graded 20% each on strategy, funnel, campaigns, automation and reporting.'
      }
    ],

    faqs: [
      {
        id: 'faq-1',
        question: 'Do I need any prior technical or marketing background?',
        answer: 'No. Every batch starts from the fundamentals in plain, simple English. Whether you are a student, graduate, or business owner in Wayanad, you build step by step with trainer feedback.'
      },
      {
        id: 'faq-2',
        question: 'Is the training available offline in Kalpetta and online?',
        answer: 'Yes. We run small cohorts (maximum 15 students per batch) in Kalpetta, Wayanad, as well as live interactive sessions so every learner gets direct mentorship.'
      },
      {
        id: 'faq-3',
        question: 'What makes Growity Academy different from theory-only institutes?',
        answer: 'Growity is an active digital marketing agency. Instead of outdated slides, you work on live ad accounts, WordPress & vibe-coded landing pages, SEO audits, n8n workflows, and HubSpot CRM pipelines.'
      },
      {
        id: 'faq-4',
        question: 'Will I get placement or freelancing support after the course?',
        answer: 'Yes. Module 10 and Demo Day focus on building real problem-action-result case studies, LinkedIn positioning, client pricing, and interview preparation.'
      }
    ],

    testimonials: [
      {
        id: 'test-1',
        name: 'Aswanth K.',
        role: 'Junior Performance Marketer, Kozhikode',
        quote: 'Running real Meta and Google Ads during Week 6 gave me the confidence to handle client budgets from day one at my agency job.'
      },
      {
        id: 'test-2',
        name: 'Fathima N.',
        role: 'Boutique Founder, Kalpetta',
        quote: 'Before Growity Academy I depended completely on outsiders for posts and ads. Now I manage our Instagram, WhatsApp CRM and campaigns myself.'
      },
      {
        id: 'test-3',
        name: 'Rahul M.',
        role: 'Freelance Automation & SEO Specialist',
        quote: 'Learning WordPress, SEO, and n8n CRM automation together helped me land my first two monthly retainer clients right after Demo Day.'
      }
    ],

    posts: [
      {
        id: 'post-1',
        title: 'Why Digital Marketing + AI Automation Is the Highest-ROI Skill in Wayanad in 2026',
        slug: 'digital-marketing-ai-automation-wayanad-2026',
        category: 'Career & Industry',
        tags: ['Wayanad', 'AI Marketing', 'Career'],
        author: 'Growity Editorial Team',
        status: 'published',
        readTime: '4 min read',
        excerpt: 'Local resorts, clinics, and retail brands across Kerala no longer just want Instagram posts — they want measurable leads, CRM follow-ups, and AI-assisted growth.',
        seoTitle: 'Digital Marketing & AI Automation Careers in Wayanad (2026 Guide)',
        seoDescription: 'Discover why combining Meta Ads, SEO, CRM automation and AI tools makes Wayanad marketers highly employable for agencies and global freelance clients.',
        focusKeyword: 'digital marketing Wayanad',
        content: `<h2>The shift from "posting" to building growth systems</h2>
<p>Five years ago, learning digital marketing meant knowing how to schedule posts on Facebook and boost an occasional image on Instagram. Today, businesses in Kalpetta, Sulthan Bathery, Mananthavady, and across Kerala expect measurable enquiries.</p>
<p>That is why modern marketers combine three layers: <strong>Traffic (SEO & Paid Ads)</strong>, <strong>Conversion (Landing Pages & Copy)</strong>, and <strong>Retention (CRM & WhatsApp Automation)</strong>.</p>
<h2>Where AI fits into everyday agency work</h2>
<p>AI does not replace marketers who understand strategy — it multiplies their speed. At Growity Academy, students learn how to:</p>
<ul>
<li>Research customer reviews and buyer objections in minutes using Claude and Perplexity</li>
<li>Build SEO topic clusters and structured schema so brands appear in both Google and AI Overviews</li>
<li>Connect website forms directly to HubSpot, Google Sheets, and WhatsApp via webhooks and n8n</li>
</ul>
<blockquote>"Companies don't hire certificate collectors. They hire people who can show a working funnel, clean analytics, and faster lead response."</blockquote>
<h2>Start with real projects in Kalpetta</h2>
<p>If you are a graduate, business owner, or aspiring freelancer, our 10-module + Capstone program walks you through every step in plain English.</p>`,
        publishedAt: '2026-11-15T09:00:00.000Z',
        updatedAt: now
      },
      {
        id: 'post-2',
        title: 'Local SEO Checklist for Wayanad Resorts, Clinics & Retail Businesses',
        slug: 'local-seo-checklist-wayanad-businesses',
        category: 'SEO & Search',
        tags: ['SEO', 'Local SEO', 'Google Business Profile'],
        author: 'Growity SEO Desk',
        status: 'published',
        readTime: '5 min read',
        excerpt: 'A practical 7-step Local SEO & AI Search checklist to rank your business on Google Maps and organic search results in Wayanad.',
        seoTitle: 'Local SEO Checklist for Wayanad Businesses | Growity Academy',
        seoDescription: 'Step-by-step Google Business Profile, on-page SEO, mobile speed, and Schema markup checklist for local businesses in Wayanad and Kerala.',
        focusKeyword: 'local SEO Wayanad',
        content: `<h2>Why Local SEO wins high-intent buyers</h2>
<p>When someone searches <em>"best dental clinic in Kalpetta"</em> or <em>"digital marketing course in Wayanad"</em>, they are ready to call or visit. Appearing in the top 3 Google Map Pack results brings consistent enquiries without paying for every single click.</p>
<h2>7 steps you can implement this week</h2>
<ul>
<li><strong>Complete your Google Business Profile:</strong> Choose the exact primary category, add Kalpetta/Wayanad service areas, and upload real geo-authentic photos weekly.</li>
<li><strong>Fix mobile speed &amp; viewport layout:</strong> Over 80% of local Kerala searches happen on mobile phones. Keep pages lightweight and tap-friendly.</li>
<li><strong>Add LocalBusiness JSON-LD Schema:</strong> Tell Google your exact address, phone number, and courses or services in machine-readable code.</li>
<li><strong>Collect keyword-rich reviews:</strong> Ask happy customers or students to mention the service and town naturally in their Google review.</li>
<li><strong>Publish dedicated landing pages:</strong> Don't cram 10 courses onto one hidden section — give each topic clean URLs, clear headings, and FAQs.</li>
</ul>`,
        publishedAt: '2026-11-28T10:30:00.000Z',
        updatedAt: now
      },
      {
        id: 'post-3',
        title: 'Speed-to-Lead: Connecting Your Website Form to CRM & WhatsApp in Minutes',
        slug: 'connect-website-form-crm-whatsapp-automation',
        category: 'CRM & Automation',
        tags: ['CRM', 'n8n', 'WhatsApp', 'HubSpot'],
        author: 'Growity Automation Lab',
        status: 'published',
        readTime: '4 min read',
        excerpt: 'Why sending enquiry forms only to email loses 50% of leads — and how webhooks, HubSpot, and WhatsApp fix response time.',
        seoTitle: 'How to Connect Website Forms to CRM & WhatsApp | Growity Academy',
        seoDescription: 'Learn why speed-to-lead matters and how Growity Academy connects web forms to CRM pipelines, webhooks, HubSpot, and WhatsApp follow-ups.',
        focusKeyword: 'connect website form CRM',
        content: `<h2>Why 5 minutes matters more than your ad creative</h2>
<p>Studies consistently show that contacting a fresh enquiry within 5 minutes makes them dramatically more likely to book a demo or visit your academy. Yet most websites still dump form submissions into an unchecked email inbox or fail to store them at all.</p>
<h2>The ideal enquiry flow</h2>
<ul>
<li><strong>1. Capture structured fields:</strong> Name, WhatsApp phone number, course interest, and UTM source tags.</li>
<li><strong>2. Store in your CRM pipeline:</strong> Every enquiry lands automatically in a "New" stage with counselor ownership.</li>
<li><strong>3. Trigger instant webhook sync:</strong> Push the lead via JSON webhook to n8n, HubSpot, Zoho, or Google Sheets in under 1 second.</li>
<li><strong>4. Continue on WhatsApp:</strong> Give the prospect an immediate WhatsApp handoff with their chosen course prefilled.</li>
</ul>
<p>In fact, this very website runs on that exact CRM-connected workflow — test it on our <a href="/contact">Contact page</a>!</p>`,
        publishedAt: '2026-12-05T11:00:00.000Z',
        updatedAt: now
      }
    ],

    leads: [
      {
        id: 'lead-demo-1',
        name: 'Nihal Rahman',
        phone: '+91 98470 11223',
        email: 'nihal.r@example.com',
        course: 'AI Marketing & Automation Mastery',
        mode: 'Offline — Kalpetta',
        message: 'Looking for weekend or morning batch details for the 3-month flagship program.',
        stage: 'Demo Booked',
        sourcePage: '/courses',
        utmSource: 'google',
        utmMedium: 'organic',
        utmCampaign: '',
        notes: 'Interested in Module 8 CRM & n8n automation. Demo scheduled for Saturday 11 AM.',
        followUpDate: '2026-12-14',
        crmSync: {
          status: 'internal_only',
          provider: 'internal_only',
          lastSyncedAt: now,
          message: 'Saved in Growity CRM pipeline'
        },
        createdAt: now,
        updatedAt: now
      }
    ],

    crmLogs: []
  };
}

module.exports = { createDefaultData };
