/* Shared mock data + helpers for the SkillIQ design concepts.
   Every concept renders the same data so they can be compared fairly. */
(function () {
  const M = (window.MOCK = {});

  /* ---------------- data ---------------- */
  M.creator = {
    name: 'Maya Rao', first: 'Maya', handle: '@mayaeats.oak', city: 'Oakland, CA',
    niches: ['Coffee & cafés', 'Brunch', 'Oakland local', 'Wellness'],
    followers: '24.8K', avgViews: '18.6K', engagement: '6.4%', posts: 312,
  };

  M.pipeline = [
    { key: 'ingest', n: 1, label: 'Add your content', detail: '6 sources · 1 running', state: 'done', view: 'ingest', cta: 'Add more' },
    { key: 'brain', n: 2, label: 'Build the brain', detail: '214 nodes · built 2h ago', state: 'done', view: 'brain', cta: 'Rebuild' },
    { key: 'leads', n: 3, label: 'Find leads', detail: '64 places within 3 km', state: 'active', view: 'leads', cta: 'Run search' },
    { key: 'pitch', n: 4, label: 'Write pitches', detail: '12 drafts waiting', state: 'next', view: 'leads', cta: 'Review drafts' },
    { key: 'track', n: 5, label: 'Track replies', detail: '38 sent · 7 replies', state: 'next', view: 'outreach', cta: 'Open tracker' },
  ];

  M.running = [
    { label: 'Transcribing YouTube videos', meta: 'yt-dlp · 42 of 58', pct: 72 },
    { label: 'Lead search · cafés & bakeries, 3 km', meta: 'Places API · 64 found', pct: 88 },
    { label: 'Checking email addresses', meta: '21 of 30 verified', pct: 70 },
  ];

  M.todo = [
    { t: 'Review 12 pitch drafts', due: 'Today', view: 'leads' },
    { t: 'Follow up with Bluebird Coffee Co.', due: 'Today', view: 'outreach' },
    { t: 'Connect your X account', due: 'This week', view: 'ingest' },
    { t: 'Upload your 2026 rate card', due: 'This week', view: 'ingest' },
  ];

  M.ideas = [
    'Pitch 5 brunch spots in Temescal',
    'Which gyms near me post no video?',
    'Turn my latte reel into a café pitch',
  ];

  M.sources = [
    { type: 'instagram', label: 'instagram.com/mayaeats.oak', method: 'Instagram Graph API', meta: '312 posts · 148 reels · insights', status: 'done' },
    { type: 'youtube', label: 'youtube.com/@mayaeats', method: 'yt-dlp transcripts', meta: '42 of 58 videos', status: 'running', pct: 72 },
    { type: 'tiktok', label: 'tiktok.com/@mayaeats.oak', method: 'Public profile scrape', meta: '96 videos · captions', status: 'done' },
    { type: 'x', label: 'x.com/mayaeats', method: 'Needs sign-in', meta: 'Connect to read posts', status: 'action' },
    { type: 'zip', label: 'Media kit 2026.zip', method: 'Upload', meta: '1 PDF · 3 XLSX · 12 DOCX', status: 'done' },
    { type: 'folder', label: 'Brand deals/', method: 'Upload', meta: '24 files · contracts, invoices', status: 'done' },
  ];

  M.reels = [
    { title: 'Latte art in 15 seconds', views: '48.2K', saves: '3.1K', niche: 'Coffee', hue: 28 },
    { title: 'Sweet potato pancakes', views: '36.9K', saves: '4.4K', niche: 'Brunch', hue: 12 },
    { title: 'Temescal café crawl', views: '29.4K', saves: '2.2K', niche: 'Oakland', hue: 160 },
    { title: '6am pilates + matcha', views: '21.7K', saves: '1.8K', niche: 'Wellness', hue: 95 },
  ];

  M.brainStats = { nodes: 214, edges: 536, communities: 5, built: '2 hours ago', files: 487 };
  M.groups = [
    { name: 'Coffee & cafés', share: 31 },
    { name: 'Brunch recipes', share: 22 },
    { name: 'Oakland local', share: 19 },
    { name: 'Wellness', share: 15 },
    { name: 'Short-form craft', share: 13 },
  ];

  const N = (id, g, god) => ({ id, g, god: !!god });
  M.brain = {
    nodes: [
      N('Latte art', 0, 1), N('Espresso', 0), N('Oat milk', 0), N('Pour-over', 0), N('Café tours', 0), N('Cold brew', 0), N('Bakery collabs', 0),
      N('Weekend brunch', 1, 1), N('Sweet potato pancakes', 1), N('Shakshuka', 1), N('Mimosa bar', 1), N('Brunch spots ranked', 1), N('Avocado toast', 1),
      N('Temescal', 2, 1), N('Lake Merritt', 2), N('Rockridge', 2), N('Uptown', 2), N('Farmers market', 2), N('Small business', 2),
      N('Morning routine', 3, 1), N('Pilates', 3), N('Matcha', 3), N('Meal prep', 3), N('Run club', 3),
      N('15s reels', 4, 1), N('Trending audio', 4), N('Voiceover', 4), N('B-roll', 4), N('Hooks', 4), N('Captions', 4),
    ],
    links: [
      ['Latte art', 'Espresso'], ['Latte art', 'Oat milk'], ['Latte art', 'Pour-over'], ['Latte art', 'Café tours'], ['Latte art', 'Cold brew'], ['Latte art', 'Bakery collabs'], ['Espresso', 'Pour-over'],
      ['Weekend brunch', 'Sweet potato pancakes'], ['Weekend brunch', 'Shakshuka'], ['Weekend brunch', 'Mimosa bar'], ['Weekend brunch', 'Brunch spots ranked'], ['Weekend brunch', 'Avocado toast'], ['Shakshuka', 'Avocado toast'],
      ['Temescal', 'Lake Merritt'], ['Temescal', 'Rockridge'], ['Temescal', 'Uptown'], ['Temescal', 'Farmers market'], ['Temescal', 'Small business'],
      ['Morning routine', 'Pilates'], ['Morning routine', 'Matcha'], ['Morning routine', 'Meal prep'], ['Morning routine', 'Run club'],
      ['15s reels', 'Trending audio'], ['15s reels', 'Voiceover'], ['15s reels', 'B-roll'], ['15s reels', 'Hooks'], ['15s reels', 'Captions'], ['Hooks', 'Captions'],
      ['Latte art', '15s reels'], ['Café tours', 'Temescal'], ['Bakery collabs', 'Small business'], ['Weekend brunch', 'Lake Merritt'], ['Matcha', 'Oat milk'],
      ['Morning routine', 'Espresso'], ['Brunch spots ranked', 'Rockridge'], ['Farmers market', 'Meal prep'], ['Trending audio', 'Latte art'], ['Hooks', 'Brunch spots ranked'],
      ['Run club', 'Lake Merritt'], ['Cold brew', 'Morning routine'], ['Mimosa bar', 'Uptown'], ['Sweet potato pancakes', '15s reels'],
    ],
  };

  M.leads = [
    { id: 1, name: 'Bluebird Coffee Co.', cat: 'Café', dist: '0.6 km', rating: 4.7, reviews: 812, score: 94, conf: 'Verified', contact: 'hello@bluebird.coffee', ig: '@bluebirdcoffee', offer: 'Paid · $400–750', status: 'replied', px: 520, py: 222,
      reasons: ['Posts latte-art photos, no reels in 6 weeks', 'Your latte reel beat your average by 2.6×'], reel: 'Latte art in 15 seconds', hook: 'their new oat-milk cortado' },
    { id: 2, name: 'Juniper Brunch House', cat: 'Brunch', dist: '0.9 km', rating: 4.6, reviews: 1204, score: 91, conf: 'Verified', contact: 'events@juniperbrunch.com', ig: '@juniper.brunch', offer: 'Paid · $300–500', status: 'sent', px: 410, py: 300,
      reasons: ['Weekend brunch is one of your core themes', 'Runs paid ads on Instagram'], reel: 'Sweet potato pancakes', hook: 'their ricotta pancake stack' },
    { id: 3, name: 'Fern & Fig Bakery', cat: 'Bakery', dist: '1.2 km', rating: 4.8, reviews: 530, score: 88, conf: 'Verified', contact: 'orders@fernandfig.co', ig: '@fernandfig', offer: 'Won · $400', status: 'won', px: 562, py: 332,
      reasons: ['Bakery collabs perform well for you', 'Small business, posts daily'], reel: 'Temescal café crawl', hook: 'the cardamom bun drop on Saturdays' },
    { id: 4, name: 'Temescal Pilates Studio', cat: 'Fitness', dist: '1.4 km', rating: 4.9, reviews: 218, score: 83, conf: 'Likely', contact: 'studio@temescalpilates.com', ig: '@temescalpilates', offer: 'Swap likely', status: 'drafted', px: 382, py: 182,
      reasons: ['Morning routine reels match their audience', 'No video content on their page'], reel: '6am pilates + matcha', hook: 'the 6am reformer class' },
    { id: 5, name: 'Lakeshore Bagel Works', cat: 'Café', dist: '1.8 km', rating: 4.5, reviews: 961, score: 79, conf: 'Likely', contact: 'info@lakeshorebagels.com', ig: '@lakeshorebagels', offer: 'Gifted likely', status: 'planned', px: 432, py: 392,
      reasons: ['Near Lake Merritt, a place you post often', 'Owner replies to comments'], reel: 'Temescal café crawl', hook: 'the everything-bagel breakfast sandwich' },
    { id: 6, name: 'Saltwater Poke', cat: 'Restaurant', dist: '2.1 km', rating: 4.4, reviews: 377, score: 72, conf: 'DM only', contact: 'Instagram DM', ig: '@saltwaterpoke', offer: 'Unknown', status: 'new', px: 604, py: 200,
      reasons: ['Food is in your niche', 'No email listed — DM draft ready'], reel: 'Latte art in 15 seconds', hook: 'the new spicy salmon bowl' },
    { id: 7, name: 'Piedmont Books & Tea', cat: 'Café', dist: '2.4 km', rating: 4.8, reviews: 289, score: 70, conf: 'Verified', contact: 'hi@piedmontbooks.com', ig: '@piedmontbooksandtea', offer: 'Gifted likely', status: 'new', px: 522, py: 118,
      reasons: ['Matcha content fits their menu', 'Hosts weekly events'], reel: '6am pilates + matcha', hook: 'Sunday poetry nights' },
    { id: 8, name: 'Northside Climbing Gym', cat: 'Fitness', dist: '2.6 km', rating: 4.6, reviews: 640, score: 64, conf: 'Likely', contact: 'marketing@northsideclimb.com', ig: '@northsideclimb', offer: 'Paid · $250–400', status: 'new', px: 332, py: 322,
      reasons: ['Wellness is a growing theme for you', 'Posts only photos'], reel: '6am pilates + matcha', hook: 'their new bouldering wall' },
    { id: 9, name: 'Golden Hour Salon', cat: 'Beauty', dist: '2.8 km', rating: 4.7, reviews: 410, score: 58, conf: 'Verified', contact: 'book@goldenhoursalon.com', ig: '@goldenhour.salon', offer: 'Swap likely', status: 'new', px: 622, py: 302,
      reasons: ['Lifestyle overlap is weak', 'High posting frequency'], reel: 'Temescal café crawl', hook: 'their balayage before-and-afters' },
    { id: 10, name: "Rosa's Taqueria", cat: 'Restaurant', dist: '2.9 km', rating: 4.5, reviews: 1530, score: 55, conf: 'DM only', contact: 'Instagram DM', ig: '@rosastaqueria', offer: 'Unknown', status: 'new', px: 470, py: 424,
      reasons: ['Popular, but few posts', 'No email listed'], reel: 'Sweet potato pancakes', hook: 'Taco Tuesday' },
  ];

  M.outreach = {
    kpis: [
      { k: 'Sent', v: '38', d: '+12 this week' },
      { k: 'Opened', v: '61%', d: '23 of 38' },
      { k: 'Replied', v: '7', d: '18% reply rate' },
      { k: 'Won', v: '$1,150', d: '2 deals' },
    ],
    funnel: [{ k: 'Planned', n: 21 }, { k: 'Sent', n: 38 }, { k: 'Opened', n: 23 }, { k: 'Replied', n: 7 }, { k: 'Won', n: 2 }],
    limits: { today: 12, cap: 40 },
    inbox: { address: 'maya@mayaeats.co', via: 'Gmail', spf: true, dkim: true, dmarc: true, complaints: '0.0%' },
    threads: [
      { lead: 'Bluebird Coffee Co.', subject: 'Your oat-milk cortado, in 15 seconds', via: 'Gmail', status: 'replied', sent: 'Dec 12', last: 'Replied 2h ago', next: 'Send rate card' },
      { lead: 'Fern & Fig Bakery', subject: 'Cardamom bun Saturdays — a reel idea', via: 'Gmail', status: 'won', sent: 'Dec 8', last: 'Deal agreed Dec 14', next: 'Shoot Dec 20' },
      { lead: 'Juniper Brunch House', subject: 'A 15s reel for the ricotta stack', via: 'Gmail', status: 'opened', sent: 'Dec 15', last: 'Opened 3×', next: 'Follow-up in 2 days' },
      { lead: 'Temescal Pilates Studio', subject: 'The 6am reformer class, on video', via: 'Gmail', status: 'sent', sent: 'Dec 16', last: 'Sent', next: 'Follow-up in 4 days' },
      { lead: 'Lakeshore Bagel Works', subject: 'Breakfast sandwich reel?', via: 'Gmail', status: 'opened', sent: 'Dec 13', last: 'Opened 1×', next: 'Follow-up due today' },
      { lead: 'Uptown Juice Bar', subject: 'A trial video, on me', via: 'Gmail', status: 'lost', sent: 'Dec 2', last: 'Declined Dec 9', next: '—' },
      { lead: 'Cask & Crumb', subject: 'Your sourdough, slowed down', via: 'Gmail', status: 'bounced', sent: 'Dec 11', last: 'Bounced', next: 'Find new contact' },
    ],
  };

  M.activity = [
    { t: 'Bluebird Coffee Co. replied to your pitch', when: '2h ago', kind: 'reply' },
    { t: 'Brain rebuilt — 18 new nodes from YouTube transcripts', when: '2h ago', kind: 'brain' },
    { t: '64 places found within 3 km of Temescal', when: '5h ago', kind: 'leads' },
    { t: 'Follow-up sent to Juniper Brunch House', when: 'Yesterday', kind: 'mail' },
    { t: 'Fern & Fig Bakery — deal won, $400', when: 'Dec 14', kind: 'won' },
  ];

  M.statusLabel = { new: 'New', planned: 'Planned', drafted: 'Draft ready', sent: 'Sent', opened: 'Opened', replied: 'Replied', won: 'Won', lost: 'Lost', bounced: 'Bounced', done: 'Done', running: 'Running', action: 'Needs action', queued: 'Queued' };

  M.pitchFor = function (l) {
    const c = M.creator;
    return {
      subject: `${l.hook.charAt(0).toUpperCase() + l.hook.slice(1)}, in 15 seconds`,
      body: `Hi ${l.name} team,\n\nI'm ${c.first}, a food creator in ${c.city.split(',')[0]} (${c.handle}). I keep coming back for ${l.hook} — it would make a great short video.\n\nMy reel "${l.reel}" reached ${M.reels.find(r => r.title === l.reel)?.views || '30K'} views with ${M.reels.find(r => r.title === l.reel)?.saves || '2K'} saves, mostly from people within 10 km.\n\nWould you be open to a trial video? Happy to start with a swap and talk about a monthly package after.\n\n${c.first}`,
    };
  };

  /* ---------------- link detection ---------------- */
  M.detect = function (url) {
    const u = url.toLowerCase();
    if (u.includes('instagram')) return 'instagram';
    if (u.includes('youtu')) return 'youtube';
    if (u.includes('tiktok')) return 'tiktok';
    if (u.includes('linkedin')) return 'linkedin';
    if (/(^|\/\/|\.)x\.com|twitter/.test(u)) return 'x';
    return 'globe';
  };
  M.methodFor = { instagram: 'Instagram Graph API', youtube: 'yt-dlp transcripts', tiktok: 'Public profile scrape', linkedin: 'Public profile scrape', x: 'Needs sign-in', globe: 'Website crawl' };

  /* ---------------- icons ---------------- */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
    upload: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    brain: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.4 6.2l7.1.6M7.2 8.2l3.7 7.6M16.9 9.3l-3.7 6.6"/>',
    pin: '<path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    zip: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M10 6h1M10 9h1M10 12h1M10 15h1"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    play: '<path d="M7 5v14l11-7z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    send: '<path d="M21 3 10 14"/><path d="M21 3 14 21l-4-7-7-4z"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    filter: '<path d="M4 5h16l-6 8v5l-4 2v-7z"/>',
    bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M2 20h20"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="3.5"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>',
    x: '<path d="M4 4l16 16M20 4 4 20"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.3 4.2 5 4.5"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    reply: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 6 6v4"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    dot: '<circle cx="12" cy="12" r="4" fill="currentColor"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.01"/>',
    message: '<path d="M4 5h16v11H9l-5 4z"/>',
  };
  M.icon = (name, cls = 'w-4 h-4', sw = 1.6) =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.dot}</svg>`;
  M.icons = function (root = document) {
    root.querySelectorAll('i[data-i]').forEach((el) => {
      let cls = el.getAttribute('class') || '';
      if (!/(^|\s)w-/.test(cls)) cls = 'w-4 h-4 shrink-0 ' + cls;
      el.outerHTML = M.icon(el.dataset.i, cls, el.dataset.sw || 1.6);
    });
  };

  /* ---------------- router ---------------- */
  M.router = function (opts = {}) {
    const views = [...document.querySelectorAll('[data-view]')];
    function go(name, write) {
      if (!views.some((v) => v.dataset.view === name)) name = views[0].dataset.view;
      views.forEach((v) => (v.style.display = v.dataset.view === name ? '' : 'none'));
      document.querySelectorAll('[data-nav]').forEach((l) => {
        if (l.dataset.nav === name) l.setAttribute('aria-current', 'page');
        else l.removeAttribute('aria-current');
      });
      if (write) history.replaceState(null, '', '#' + name);
      if (opts.onChange) opts.onChange(name);
      window.scrollTo(0, 0);
      const main = document.querySelector('[data-scroll]');
      if (main) main.scrollTop = 0;
    }
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-nav],[data-go]');
      if (!a) return;
      e.preventDefault();
      go(a.dataset.go || a.dataset.nav, true);
    });
    window.addEventListener('hashchange', () => go(location.hash.slice(1)));
    go(location.hash.slice(1));
    return go;
  };

  /* ---------------- brain graph (small force layout, SVG) ---------------- */
  M.drawBrain = function (svg, o) {
    const W = o.w || 800, H = o.h || 520, NS = 'http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = '';
    const nodes = M.brain.nodes.map((n) => ({ ...n }));
    const idx = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const links = M.brain.links.map(([a, b]) => ({ s: idx[a], t: idx[b] }));
    nodes.forEach((n) => (n.deg = links.filter((l) => l.s === n || l.t === n).length));
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const centers = [0, 1, 2, 3, 4].map((g) => {
      const a = (g / 5) * Math.PI * 2 - Math.PI / 2;
      return [W / 2 + Math.cos(a) * W * 0.26, H / 2 + Math.sin(a) * H * 0.28];
    });
    nodes.forEach((n) => {
      const c = centers[n.g];
      n.x = c[0] + (rnd() - 0.5) * 90; n.y = c[1] + (rnd() - 0.5) * 90; n.vx = 0; n.vy = 0;
    });
    for (let it = 0; it < 320; it++) {
      const alpha = 1 - it / 320;
      for (let i = 0; i < nodes.length; i++)
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          let dx = a.x - b.x, dy = a.y - b.y, d2 = Math.max(dx * dx + dy * dy, 90);
          const f = 2200 / d2, d = Math.sqrt(d2);
          dx /= d; dy /= d;
          a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
        }
      links.forEach((l) => {
        const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        const k = (0.045 * (d - 78)) / d;
        l.s.vx += dx * k; l.s.vy += dy * k; l.t.vx -= dx * k; l.t.vy -= dy * k;
      });
      nodes.forEach((n) => {
        const c = centers[n.g];
        n.vx += (c[0] - n.x) * 0.012 + (W / 2 - n.x) * 0.004;
        n.vy += (c[1] - n.y) * 0.012 + (H / 2 - n.y) * 0.004;
        n.x += n.vx * 0.5 * alpha; n.y += n.vy * 0.5 * alpha;
        n.vx *= 0.55; n.vy *= 0.55;
      });
    }
    const pad = o.pad || 60;
    const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const s = Math.min((W - pad * 2) / (x1 - x0), (H - pad * 2) / (y1 - y0));
    nodes.forEach((n) => {
      n.x = W / 2 + (n.x - (x0 + x1) / 2) * s;
      n.y = H / 2 + (n.y - (y0 + y1) / 2) * s;
    });
    const el = (tag, attrs, parent) => {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs) e.setAttribute(k, attrs[k]);
      (parent || svg).appendChild(e);
      return e;
    };
    const gl = el('g', {}), gn = el('g', {});
    links.forEach((l) => {
      l.el = el('line', { x1: l.s.x, y1: l.s.y, x2: l.t.x, y2: l.t.y, stroke: o.edge, 'stroke-width': o.edgeWidth || 1 }, gl);
    });
    const small = !!o.mini;
    nodes.forEach((n) => {
      const g = el('g', { style: 'cursor:pointer;transition:opacity .2s' }, gn);
      const r = n.god ? (small ? 7 : 11) : (small ? 3 : 4) + Math.min(n.deg, 4) * (small ? 0.4 : 0.8);
      el('circle', { cx: n.x, cy: n.y, r: r, fill: o.colors[n.g], stroke: o.nodeStroke || 'none', 'stroke-width': 2 }, g);
      if (!small || n.god) {
        const t = el('text', { x: n.x, y: n.y + r + (small ? 10 : 13), 'text-anchor': 'middle', fill: o.label, 'font-size': n.god ? (small ? 10 : 12.5) : 10.5, 'font-weight': n.god ? 600 : 400, 'font-family': 'inherit' }, g);
        t.textContent = n.id;
      }
      n.el = g;
      g.addEventListener('click', () => api.select(n.id));
    });
    const api = {
      nodes,
      select(id) {
        const n = idx[id];
        if (!n) return;
        const nb = new Set([n]);
        links.forEach((l) => { if (l.s === n) nb.add(l.t); if (l.t === n) nb.add(l.s); });
        nodes.forEach((m) => (m.el.style.opacity = nb.has(m) ? 1 : 0.18));
        links.forEach((l) => (l.el.style.opacity = l.s === n || l.t === n ? 1 : 0.1));
        if (o.onSelect) o.onSelect(n, [...nb].filter((m) => m !== n));
      },
      clear() {
        nodes.forEach((m) => (m.el.style.opacity = 1));
        links.forEach((l) => (l.el.style.opacity = 1));
      },
    };
    return api;
  };
  M.mentions = (id) => 12 + ((id.length * 37 + id.charCodeAt(0) * 7) % 140);

  /* ---------------- stylised map (no tiles needed) ---------------- */
  M.drawMap = function (svg, o) {
    const W = 800, H = 560, NS = 'http://www.w3.org/2000/svg';
    svg.setAttribute('viewBox', o.viewBox || `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', o.aspect || 'xMidYMid slice');
    const cx = 470, cy = 270, R = o.radius || 190;
    let h = `<rect x="-800" y="-600" width="2400" height="1800" fill="${o.land}"/>`;
    h += `<path d="M-800 -600H150V0C190 110 110 210 160 320C205 420 140 500 175 560V1200H-800Z" fill="${o.water}"/>`;
    h += `<ellipse cx="300" cy="455" rx="62" ry="36" fill="${o.water}"/>`;
    h += `<rect x="640" y="400" width="120" height="90" rx="22" fill="${o.park}"/><rect x="250" y="60" width="90" height="60" rx="16" fill="${o.park}"/>`;
    h += `<g stroke="${o.road}" stroke-width="1.2">`;
    for (let x = 150; x <= 1400; x += 34) h += `<line x1="${x + 40}" y1="-300" x2="${x - 100}" y2="${H + 300}"/>`;
    for (let y = -300; y <= H + 300; y += 34) h += `<line x1="140" y1="${y}" x2="${W + 600}" y2="${y + 66}"/>`;
    h += `</g><g stroke="${o.roadMajor}" stroke-width="5" fill="none" stroke-linecap="round">`;
    h += `<path d="M200 40 C 330 160 420 210 1400 330"/><path d="M530 -300 C 520 0 500 200 470 360 S 420 700 400 900"/><path d="M175 520 C 360 470 560 420 1400 450"/>`;
    h += `</g>`;
    h += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${o.circleFill}" stroke="${o.circle}" stroke-width="1.5" stroke-dasharray="6 6"/>`;
    h += `<circle cx="${cx}" cy="${cy}" r="7" fill="${o.me}"/><circle cx="${cx}" cy="${cy}" r="14" fill="${o.me}" opacity=".18"/>`;
    if (o.labels !== false) h += `<text x="${cx + 205}" y="${cy - 150}" font-size="12" fill="${o.label}" font-family="inherit">3 km</text>`;
    svg.innerHTML = h;
    const pins = {};
    M.leads.forEach((l) => {
      const g = document.createElementNS(NS, 'g');
      g.style.cursor = 'pointer';
      g.innerHTML = `<circle cx="${l.px}" cy="${l.py}" r="13" fill="${o.pin}" stroke="${o.pinStroke || '#fff'}" stroke-width="2"/>` +
        `<text x="${l.px}" y="${l.py + 4}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${o.pinText || '#fff'}" font-family="inherit">${l.score}</text>`;
      g.addEventListener('click', () => o.onSelect && o.onSelect(l));
      svg.appendChild(g);
      pins[l.id] = g;
    });
    return {
      setActive(id) {
        Object.entries(pins).forEach(([k, g]) => {
          const c = g.querySelector('circle');
          const on = +k === id;
          c.setAttribute('fill', on ? o.pinActive : o.pin);
          c.setAttribute('r', on ? 17 : 13);
          if (on) svg.appendChild(g);
        });
      },
    };
  };
})();
