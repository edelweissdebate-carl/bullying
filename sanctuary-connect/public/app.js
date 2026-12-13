/* Sanctuary Connect – front-end */
(() => {
  const $app = document.getElementById("app");
  const $modal = document.getElementById("modal-root");
  const $toast = document.getElementById("toast");

  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const toast = (m) => { $toast.textContent = m; $toast.classList.add("show"); setTimeout(() => $toast.classList.remove("show"), 3200); };

  /* ───────── icons ───────── */
  const svg = (p, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    shield: svg('<path d="M12 3l8 3v6c0 4.500-3.200 8-8 9-4.800-1-8-4.500-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>'),
    lock: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'),
    heart: svg('<path d="M20.800 4.600a5.500 5.500 0 00-7.800 0L12 5.700l-1-1.100a5.500 5.500 0 00-7.800 7.800l1 1.100L12 21l7.800-7.500 1-1.100a5.500 5.500 0 000-7.800z"/>'),
    book: svg('<path d="M4 19.500A2.500 2.500 0 016.500 17H20V3H6.500A2.500 2.500 0 004 5.500v14z"/><path d="M4 19.500A2.500 2.500 0 006.500 22H20v-5"/>'),
    users: svg('<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.900M16 3.100a4 4 0 010 7.800"/>'),
    chat: svg('<path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>'),
    globe: svg('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20"/>'),
    home: svg('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>'),
    alert: svg('<path d="M10.300 3.900L1.800 18a2 2 0 001.700 3h17a2 2 0 001.700-3L13.700 3.900a2 2 0 00-3.400 0z"/><path d="M12 9v4M12 17h.01"/>'),
    leaf: svg('<path d="M11 20A7 7 0 019.800 6.100C15.500 5 17 4.500 19 2c1 2 2 4.200 2 8 0 5.500-4.800 10-10 10z"/><path d="M2 21c0-3 1.900-5.500 5-6.500"/>'),
    mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    phone: svg('<path d="M22 16.900v3a2 2 0 01-2.200 2 19.800 19.800 0 01-8.600-3.100 19.500 19.500 0 01-6-6A19.800 19.800 0 012.100 4.200 2 2 0 014.100 2h3a2 2 0 012 1.700c.1 1 .4 1.900.7 2.800a2 2 0 01-.5 2.100L8.100 9.900a16 16 0 006 6l1.300-1.300a2 2 0 012.100-.4c.9.300 1.800.6 2.800.7a2 2 0 011.700 2z"/>'),
    fb: svg('<path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>'),
    pin: svg('<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>'),
    check: svg('<path d="M20 6L9 17l-5-5"/>', 40),
    calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  };

  /* ───────── content ───────── */
  const TOPICS = [
    { id: "stress", icon: "leaf", title: "School stress & pressure", desc: "Exams, grades, feeling overwhelmed" },
    { id: "friends", icon: "users", title: "Friendships & feeling alone", desc: "Loneliness, fights with friends, fitting in" },
    { id: "teasing", icon: "chat", title: "Teasing or being left out", desc: "Name-calling, jokes that hurt, being excluded" },
    { id: "family", icon: "home", title: "Worries at home", desc: "Family stress, big changes, feeling low" },
    { id: "bullying", icon: "shield", title: "Bullying", desc: "Someone keeps hurting, scaring or targeting me" },
    { id: "online", icon: "globe", title: "Online / cyberbullying", desc: "Mean posts, group chats, fake accounts" },
    { id: "unsafe", icon: "alert", title: "I feel unsafe or hopeless", desc: "I'm in danger or thinking of hurting myself", warn: true },
  ];

  const HOW_LONG = { q: "How long has this been going on?", o: ["Just started", "A few weeks", "Months or longer"] };
  const FEELING = { q: "How are you feeling right now?", o: ["A bit down", "Anxious or stressed", "Overwhelmed", "Scared"] };

  // `high: true` on an answer = serious → straight to the Guidance Counselor.
  const FOLLOWUPS = {
    stress: [HOW_LONG, FEELING],
    friends: [HOW_LONG, FEELING],
    teasing: [
      { q: "How often does it happen?", o: ["Once in a while", "A few times a week", { t: "Almost every day", high: true }] },
      { q: "Has anyone hurt you physically or threatened you?", o: ["No", { t: "Yes", high: true }] },
    ],
    family: [
      { q: "Do you feel safe at home?", o: ["Yes, mostly", { t: "Not always", high: true }] },
      FEELING,
    ],
    bullying: [
      { q: "How often does it happen?", o: ["Once in a while", "A few times a week", { t: "Almost every day", high: true }] },
      { q: "Has anyone hurt you physically, threatened you, or been inappropriate with you?", o: ["No", { t: "Yes", high: true }] },
      { q: "Is more than one person involved?", o: ["Just one person", "A few people", "A group"] },
    ],
    online: [
      { q: "How often does it happen?", o: ["Once in a while", "A few times a week", { t: "Almost every day", high: true }] },
      { q: "Has anyone threatened you or shared private photos or info?", o: ["No", { t: "Yes", high: true }] },
    ],
  };

  const DANGER_WORDS = [
    "kill myself", "suicide", "suicidal", "end my life", "want to die", "wanna die", "hurt myself", "cut myself", "self harm", "self-harm", "no reason to live",
    "rape", "raped", "molest", "abuse", "abused", "touched me", "weapon", "gun", "knife", "he will kill", "they will kill", "threatened to kill",
    "magpakamatay", "mamatay na lang", "gusto ko nang mamatay", "patayin", "saktan ang sarili", "mamatay na ko", "patyon", "mamatay nalang",
  ];

  const HOTLINES = [
    { name: "NCMH Crisis Hotline", num: "1553", href: "tel:1553", note: "24/7 · free to call" },
    { name: "NCMH Mobile (Globe / TM)", num: "0917-899-8727", href: "tel:+639178998727", note: "24/7 · call or text" },
    { name: "Hopeline PH", num: "2919", href: "tel:2919", note: "Toll-free for Globe / TM · or 0917-558-4673" },
    { name: "Emergency", num: "911", href: "tel:911", note: "If someone is in immediate danger" },
  ];

  const MODES = [
    { id: "email", icon: "mail", label: "Email", type: "email", ph: "you@example.com", hint: "" },
    { id: "phone", icon: "phone", label: "Phone number", type: "tel", ph: "09XX XXX XXXX", hint: "Call or text" },
    { id: "facebook", icon: "fb", label: "Facebook", type: "text", ph: "Your Facebook name or profile link", hint: "The volunteer will message you here" },
    { id: "irl", icon: "pin", label: "In person (IRL)", type: "text", ph: "Where can they find you? e.g. Grade 10-Faith, Room 204, lunch break", hint: "The volunteer will approach you privately" },
  ];

  /* ───────── state ───────── */
  const fresh = () => ({ topic: null, answers: {}, text: "", volunteer: null, date: null, time: null, consent: false, toCounselor: false, contact: {}, enabled: {}, name: "", grade: "", note: "" });
  let S = fresh();
  let volunteers = null;
  let step = 0;

  const progress = (n) => `<div class="progress" aria-label="Step ${n} of 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div>`;
  const go = (fn) => { fn(); window.scrollTo({ top: 0, behavior: "smooth" }); $app.focus({ preventScroll: true }); };

  /* ───────── Home ───────── */
  function home() {
    $app.innerHTML = `
    <section class="hero"><div class="wrap">
      <span class="eyebrow">${I.heart} Maka-Diyos · BNCHS Peer Support</span>
      <h1>You don't have to carry it <em>alone.</em></h1>
      <p class="lead">Sanctuary Connect is a safe, student-led space to talk to a trained peer volunteer. It starts anonymously, and you only share your name if you choose to book.</p>
      <div class="actions">
        <button class="btn btn-teal" data-action="start">Start anonymously ${svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 20)}</button>
        <button class="btn btn-ghost" data-action="how">How it works</button>
      </div>
      <div class="trust">
        <span>${I.lock} Anonymous until you book</span>
        <span>${I.shield} Trained, PFA-oriented volunteers</span>
        <span>${I.heart} Supervised by the Guidance Counselor</span>
      </div>
    </div></section>

    <section class="how" id="how"><div class="wrap">
      <div class="section-head"><h2>Simple, private, and at your pace</h2><p>Four easy steps. You can stop any time.</p></div>
      <div class="grid3" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
        <div class="card"><div class="num">1</div><h3>Tell us what's going on</h3><p>Answer a few gentle questions. No name, no login.</p></div>
        <div class="card"><div class="num">2</div><h3>Get matched safely</h3><p>Everyday concerns go to peer volunteers. Serious ones go straight to the Guidance Counselor.</p></div>
        <div class="card"><div class="num">3</div><h3>Pick a volunteer &amp; time</h3><p>Browse profiles and book a slot, just like booking a ride or a delivery.</p></div>
        <div class="card"><div class="num">4</div><h3>They reach out to you</h3><p>Your volunteer is emailed and contacts you the way you choose. Rate the session privately after.</p></div>
      </div>
    </div></section>

    <section style="padding-top:0"><div class="wrap">
      <div class="tiers">
        <div class="tier t1"><span class="tag">Tier 1 · Peer volunteers</span><h3>Everyday struggles</h3>
          <ul><li>School stress and pressure</li><li>Friendships and loneliness</li><li>Teasing and feeling left out</li><li>Worries you just need to say out loud</li></ul></div>
        <div class="tier t2"><span class="tag">Tier 2 · Guidance Counselor</span><h3>Serious or high-risk concerns</h3>
          <ul><li>Ongoing or physical bullying</li><li>Threats, abuse, or feeling unsafe</li><li>Thoughts of self-harm</li><li>You'll see hotlines right away</li></ul></div>
      </div>
    </div></section>

    <section style="padding-top:0"><div class="wrap">
      <div class="maka">
        <h2>Every learner has <em>sacred worth</em></h2>
        <p>Guided by Maka-Diyos, Sanctuary Connect protects the dignity, well-being, and inner peace of every learner. Asking for help is a sign of courage, not weakness.</p>
        <button class="btn" style="background:var(--gold);color:var(--ink)" data-action="start">I'm ready to talk</button>
      </div>
    </div></section>`;
  }

  /* ───────── Step 1: concern ───────── */
  function concern() {
    $app.innerHTML = `<div class="flow">${progress(1)}<div class="narrow"><div class="panel">
      <span class="anon">${I.lock} Anonymous · we haven't asked your name</span>
      <h2>What would you like to talk about?</h2>
      <p class="sub">Pick the one that fits best. There are no wrong answers.</p>
      <div class="options">${TOPICS.map((t) => `
        <button class="opt ${t.warn ? "warn" : ""}" data-topic="${t.id}" aria-pressed="${S.topic === t.id}">
          <span class="ico">${I[t.icon]}</span><span><b>${t.title}</b><small>${t.desc}</small></span>
        </button>`).join("")}
      </div>
    </div></div></div>`;
  }

  /* ───────── Step 2: follow-ups ───────── */
  function followup() {
    const qs = FOLLOWUPS[S.topic];
    const body = qs.map((q, i) => `
      <div class="q"><span class="lbl">${esc(q.q)}</span>
        <div class="chips">${q.o.map((o) => {
          const t = typeof o === "string" ? o : o.t;
          return `<button class="chip" data-q="${i}" data-v="${esc(t)}" aria-pressed="${S.answers[i] === t}">${esc(t)}</button>`;
        }).join("")}</div></div>`).join("");
    const done = qs.every((_, i) => S.answers[i]);
    $app.innerHTML = `<div class="flow">${progress(2)}<div class="narrow"><div class="panel">
      <button class="back" data-action="start">← Back</button><br>
      <span class="anon">${I.lock} Still anonymous</span>
      <h2>A few gentle questions</h2>
      <p class="sub">These help us connect you with the right kind of support.</p>
      ${body}
      <div class="q"><label for="extra">Anything else you'd like to share? <span style="font-weight:600;color:var(--ink-soft)">(optional)</span></label>
        <textarea id="extra" placeholder="You don't need to include names.">${esc(S.text)}</textarea>
        <p class="hint">Please don't write anyone's name here. This box is only used to check whether you need urgent help.</p></div>
      <div class="row-actions"><span></span><button class="btn btn-teal" id="go-triage" ${done ? "" : "disabled"}>Continue ${svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 20)}</button></div>
    </div></div></div>`;
  }

  function triage() {
    const qs = FOLLOWUPS[S.topic] || [];
    const highAnswer = qs.some((q, i) => q.o.some((o) => typeof o !== "string" && o.high && o.t === S.answers[i]));
    const text = S.text.toLowerCase();
    const dangerText = DANGER_WORDS.some((w) => text.includes(w));
    return S.topic === "unsafe" || highAnswer || dangerText ? "counselor" : "peer";
  }

  /* ───────── Crisis / counselor route ───────── */
  function crisis() {
    $app.innerHTML = `<div class="flow"><div class="narrow"><div class="panel crisis">
      <div class="alert"><span style="color:var(--rose)">${I.alert}</span>
        <div><strong>Thank you for telling us. What you shared matters, and you deserve extra support.</strong><br>
        For your safety, we're connecting you with the <b>Guidance Counselor</b> instead of a peer volunteer.</div></div>
      <h2>If you need someone right now</h2>
      <div class="hot">${HOTLINES.map((h) => `<a href="${h.href}"><div><strong>${h.name}</strong><br><span>${h.note}</span></div><b>${h.num}</b></a>`).join("")}</div>
      <p><strong>On campus:</strong> You can walk into the Guidance Office at BNCHS any time, or tell a teacher you trust. You will not be in trouble for asking for help.</p>
      <h3 style="margin-top:26px">Prefer that the counselor reaches out to you?</h3>
      <p class="sub">We'll ask for your name and how to contact you. Only the Guidance Counselor will see it.</p>
      <div class="row-actions">
        <button class="btn btn-ghost" data-action="home">Back to home</button>
        <button class="btn btn-rose" data-action="counselor">Ask the Guidance Counselor to reach out</button>
      </div>
    </div></div></div>`;
  }

  /* ───────── Step 3: volunteers ───────── */
  async function volunteersView() {
    $app.innerHTML = `<div class="flow">${progress(3)}<div class="wrap"><div class="narrow" style="text-align:center"><p>Loading volunteers…</p></div></div></div>`;
    if (!volunteers) {
      try { volunteers = (await (await fetch("/api/volunteers")).json()).volunteers; }
      catch { $app.innerHTML = `<div class="flow"><div class="narrow"><div class="panel"><h2>Couldn't load volunteers</h2><p>Please check your connection and try again.</p><button class="btn" data-action="volunteers">Retry</button></div></div></div>`; return; }
    }
    const list = [...volunteers].sort((a, b) => b.topics.includes(S.topic) - a.topics.includes(S.topic));
    const tl = Object.fromEntries(TOPICS.map((t) => [t.id, t.title]));
    $app.innerHTML = `<div class="flow">${progress(3)}<div class="wrap">
      <div class="section-head" style="margin-bottom:28px">
        <span class="anon">${I.lock} Still anonymous</span>
        <h2>Choose a volunteer you feel comfortable with</h2>
        <p>These are trained student peer listeners. Those who best match your concern are shown first.</p>
      </div>
      <div class="vgrid">${list.map((v) => `
        <button class="vcard" data-vid="${v.id}" aria-pressed="${S.volunteer?.id === v.id}">
          <div class="vtop"><div class="avatar" style="background:${v.color}">${esc(v.name.replace("Volunteer ", "")[0])}</div>
            <div><b>${esc(v.name)}</b><small>${esc(v.grade)}</small></div></div>
          <span class="badge">${I.shield.replace('width="22" height="22"', 'width="14" height="14"')} PFA-trained peer listener</span>
          <p>${esc(v.bio)}</p>
          <div class="tags">${v.topics.map((t) => `<span class="tag-s ${t === S.topic ? "match" : ""}">${esc(tl[t] || t)}</span>`).join("")}</div>
          <div class="tags">${v.languages.map((l) => `<span class="tag-s">${esc(l)}</span>`).join("")}</div>
          <span class="next">Choose &amp; pick a time →</span>
        </button>`).join("")}
      </div>
      <p style="text-align:center;margin-top:28px"><button class="back" data-action="followup">← Back</button></p>
    </div></div>`;
  }

  /* ───────── Step 4: slots ───────── */
  function nextDays(v) {
    const out = []; const d = new Date(); d.setHours(0, 0, 0, 0);
    for (let i = 0; i < 14 && out.length < 8; i++) {
      const x = new Date(d); x.setDate(d.getDate() + i);
      if (v.days.includes(x.getDay()) && !(i === 0 && new Date().getHours() >= 16)) out.push(x);
    }
    return out;
  }
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  function slots() {
    const v = S.volunteer; const days = nextDays(v);
    const dayBtn = days.map((d) => `
      <button class="day" data-date="${iso(d)}" aria-pressed="${S.date === iso(d)}">
        <small>${d.toLocaleDateString("en-PH", { weekday: "short" })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString("en-PH", { month: "short" })}</small>
      </button>`).join("");
    const times = S.date ? v.times.map((t) => `<button class="chip" data-time="${t}" aria-pressed="${S.time === t}">${t}</button>`).join("") : `<p class="hint">Pick a day first.</p>`;
    $app.innerHTML = `<div class="flow">${progress(4)}<div class="narrow"><div class="panel">
      <button class="back" data-action="volunteers">← Choose someone else</button><br>
      <span class="anon">${I.lock} Still anonymous</span>
      <h2>When works for you?</h2>
      <div class="summary"><div class="avatar" style="background:${v.color};width:46px;height:46px;font-size:1.1rem">${esc(v.name.replace("Volunteer ", "")[0])}</div>
        <div><b>${esc(v.name)}</b><small>${esc(v.grade)} · sessions are about 30 minutes</small></div></div>
      <div class="q"><span class="lbl">Day</span><div class="daytabs">${dayBtn}</div></div>
      <div class="q"><span class="lbl">Time</span><div class="times">${times}</div></div>
      <div class="row-actions"><span class="hint">${I.lock.replace('width="22" height="22"', 'width="14" height="14"')} Next, we'll ask for your details with your consent.</span>
        <button class="btn btn-teal" id="to-consent" ${S.date && S.time ? "" : "disabled"}>Continue</button></div>
    </div></div></div>`;
  }

  /* ───────── Consent modal (before any personal question) ───────── */
  function consentModal(onAgree) {
    $modal.innerHTML = `<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="cm-title">
      <div class="modal">
        <span class="anon">${I.shield} Data Privacy Notice</span>
        <h2 id="cm-title">Before we ask for your details</h2>
        <p style="color:var(--ink-soft)">So far you've been anonymous. To connect you with ${S.toCounselor ? "the Guidance Counselor" : "your volunteer"}, we need to collect some personal information, in line with the <b>Data Privacy Act of 2012 (RA 10173)</b>.</p>
        <ul>
          <li><b>What we collect:</b> your name, grade &amp; section, and how you'd like to be contacted (email, phone, Facebook, or in person).</li>
          <li><b>Why:</b> only so ${S.toCounselor ? "the counselor" : "your volunteer"} can reach out to you for your session.</li>
          <li><b>Who sees it:</b> ${S.toCounselor ? "the Guidance Counselor only" : "your chosen volunteer and the Guidance Counselor, who oversees all sessions"}. Nobody else.</li>
          <li><b>Limits of confidentiality:</b> if you or someone else is in serious danger, we must involve the Guidance Counselor to keep you safe.</li>
          <li><b>Your rights:</b> you may ask the Guidance Office to see, correct, or delete your information at any time.</li>
        </ul>
        <label class="consent-box" id="cbox"><input type="checkbox" id="consent-check" />
          <span>I have read this notice and I freely agree to the collection and use of my personal information for this purpose.</span></label>
        <div class="row-actions"><button class="btn btn-ghost" id="consent-cancel">Not now</button>
          <button class="btn btn-teal" id="consent-ok" disabled>I agree &amp; continue</button></div>
      </div></div>`;
    const chk = $modal.querySelector("#consent-check"), ok = $modal.querySelector("#consent-ok");
    chk.addEventListener("change", () => { ok.disabled = !chk.checked; $modal.querySelector("#cbox").classList.remove("err"); });
    $modal.querySelector("#consent-cancel").onclick = () => ($modal.innerHTML = "");
    ok.onclick = () => { if (!chk.checked) { $modal.querySelector("#cbox").classList.add("err"); return; } S.consent = true; $modal.innerHTML = ""; onAgree(); };
    chk.focus();
  }

  /* ───────── Step 5: details ───────── */
  function details(err = "") {
    const v = S.volunteer;
    const who = S.toCounselor ? "the Guidance Counselor" : esc(v.name);
    $app.innerHTML = `<div class="flow">${progress(5)}<div class="narrow"><div class="panel">
      <button class="back" data-action="${S.toCounselor ? "crisis" : "slots"}">← Back</button><br>
      <span class="anon">${I.shield} Consent given · shared only with ${S.toCounselor ? "the Guidance Counselor" : "your volunteer &amp; Guidance"}</span>
      <h2>Your details</h2>
      <p class="sub">${S.toCounselor ? "The Guidance Counselor will reach out to you." : `Booking with <b>${who}</b> · ${esc(new Date(S.date + "T00:00").toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric" }))} · ${esc(S.time)}`}</p>
      <form id="dform" novalidate>
        <div class="grid2">
          <div class="field"><label for="f-name">Your name <span class="req">*</span></label><input id="f-name" type="text" autocomplete="name" value="${esc(S.name)}" required /></div>
          <div class="field"><label for="f-grade">Grade &amp; section <span class="req">*</span></label><input id="f-grade" type="text" placeholder="e.g. Grade 10 – Faith" value="${esc(S.grade)}" required /></div>
        </div>
        <div class="field"><span class="lbl">How should ${who} reach you? <span class="req">*</span></span>
          <p class="hint" style="margin:-2px 0 10px">Tick at least one and fill it in. You can choose more than one.</p>
          <div class="modes">${MODES.map((m) => `
            <div class="mode ${S.enabled[m.id] ? "on" : ""}" data-mode="${m.id}">
              <label><input type="checkbox" data-modecheck="${m.id}" ${S.enabled[m.id] ? "checked" : ""}/> <span class="ico">${I[m.icon]}</span> ${m.label}</label>
              <div class="mode-body"><input type="${m.type}" data-modeinput="${m.id}" placeholder="${esc(m.ph)}" value="${esc(S.contact[m.id] || "")}" aria-label="${m.label}" />${m.hint ? `<p class="hint">${m.hint}</p>` : ""}</div>
            </div>`).join("")}
          </div></div>
        <div class="field"><label for="f-note">Anything you'd like them to know? <span style="font-weight:600;color:var(--ink-soft)">(optional)</span></label>
          <textarea id="f-note" maxlength="500" placeholder="For example, the best time to reach you.">${esc(S.note)}</textarea></div>
        <div class="hp"><label>Website <input type="text" id="f-hp" tabindex="-1" autocomplete="off" /></label></div>
        ${err ? `<div class="error" role="alert">${esc(err)}</div>` : ""}
        <div class="row-actions"><span></span><button class="btn btn-teal" type="submit" id="submit-btn">${S.toCounselor ? "Send request" : "Confirm booking"}</button></div>
      </form>
    </div></div></div>`;
  }

  function collect() {
    S.name = document.getElementById("f-name").value.trim();
    S.grade = document.getElementById("f-grade").value.trim();
    S.note = document.getElementById("f-note").value.trim();
    document.querySelectorAll("[data-modeinput]").forEach((el) => (S.contact[el.dataset.modeinput] = el.value.trim()));
  }

  async function submit(e) {
    e.preventDefault(); collect();
    const picked = MODES.filter((m) => S.enabled[m.id]);
    if (S.name.length < 2) return details("Please enter your name.");
    if (S.grade.length < 2) return details("Please enter your grade & section.");
    if (!picked.length) return details("Please tick at least one way for us to reach you: email, phone, Facebook, or in person.");
    const empty = picked.find((m) => !S.contact[m.id]);
    if (empty) return details(`You ticked "${empty.label}", so please fill it in (or untick it).`);

    const contact = {}; picked.forEach((m) => (contact[m.id] = S.contact[m.id]));
    const btn = document.getElementById("submit-btn"); btn.disabled = true; btn.textContent = "Sending…";
    try {
      const r = await fetch("/api/book", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          consent: S.consent, volunteerId: S.toCounselor ? "counselor" : S.volunteer.id, date: S.date, time: S.time,
          name: S.name, gradeSection: S.grade, contact, note: S.note, topic: S.topic, website: document.getElementById("f-hp").value,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Something went wrong.");
      success(data);
    } catch (err) { details(err.message); }
  }

  function success(d) {
    $app.innerHTML = `<div class="flow"><div class="narrow"><div class="panel success">
      <div class="check">${I.check}</div>
      <h2>${S.toCounselor ? "Request sent" : "You're booked"}</h2>
      <p class="sub" style="margin-bottom:12px">${S.toCounselor ? "The Guidance Counselor" : `<b>${esc(d.who)}</b>`} has been notified by email.</p>
      ${S.toCounselor ? "" : `<p><b>${esc(d.when)}</b></p>`}
      <span class="ref">${esc(d.ref)}</span>
      <div class="nextsteps"><b>What happens next</b><ul style="margin:8px 0 0;padding-left:20px">
        <li>${S.toCounselor ? "The counselor" : "Your volunteer"} will reach out through: <b>${esc(d.contactModes.join(", "))}</b>.</li>
        <li>Keep your phone or inbox handy around your session time.</li>
        <li>After your session, please rate it privately so we can keep improving.</li>
        <li>Need help urgently before then? Visit the Guidance Office or call <b>1553</b>.</li></ul></div>
      <div class="row-actions" style="justify-content:center"><button class="btn btn-ghost" data-action="home">Back to home</button><button class="btn btn-teal" data-action="feedback">Rate a session</button></div>
    </div></div></div>`;
    S = fresh();
  }

  /* ───────── Private rating ───────── */
  async function feedback(err = "", rating = 0) {
    if (!volunteers) { try { volunteers = (await (await fetch("/api/volunteers")).json()).volunteers; } catch { volunteers = []; } }
    $app.innerHTML = `<div class="flow"><div class="narrow"><div class="panel">
      <span class="anon">${I.lock} Private · seen only by the Guidance Counselor</span>
      <h2>How was your session?</h2>
      <p class="sub">Your rating is never shown publicly. It helps the Guidance Office coach volunteers. No name needed.</p>
      <form id="fform" novalidate>
        <div class="field"><label for="fv">Which volunteer did you meet?</label>
          <select id="fv"><option value="">Choose…</option>${volunteers.map((v) => `<option value="${v.id}">${esc(v.name)}</option>`).join("")}</select></div>
        <div class="field"><span class="lbl">Your rating</span>
          <div class="stars" id="stars" role="radiogroup" aria-label="Rating">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-star="${n}" class="${n <= rating ? "on" : ""}" aria-label="${n} star${n > 1 ? "s" : ""}">★</button>`).join("")}</div></div>
        <div class="field"><span class="lbl">Did you feel safe and respected?</span>
          <div class="chips"><button type="button" class="chip" data-safe="yes" aria-pressed="false">Yes</button><button type="button" class="chip" data-safe="no" aria-pressed="false">Not really</button></div></div>
        <div class="field"><label for="fc">Anything else? (optional)</label><textarea id="fc" maxlength="600" placeholder="What went well? What could be better?"></textarea></div>
        <div class="hp"><input type="text" id="fhp" tabindex="-1" autocomplete="off" /></div>
        ${err ? `<div class="error" role="alert">${esc(err)}</div>` : ""}
        <div class="row-actions"><button type="button" class="btn btn-ghost" data-action="home">Cancel</button><button class="btn btn-teal" type="submit">Send privately</button></div>
      </form></div></div></div>`;
    let r = rating, safe = "";
    document.getElementById("stars").onclick = (e) => { const b = e.target.closest("[data-star]"); if (!b) return; r = +b.dataset.star; document.querySelectorAll("#stars button").forEach((x) => x.classList.toggle("on", +x.dataset.star <= r)); };
    document.querySelectorAll("[data-safe]").forEach((b) => (b.onclick = () => { safe = b.dataset.safe; document.querySelectorAll("[data-safe]").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    document.getElementById("fform").onsubmit = async (e) => {
      e.preventDefault();
      const vid = document.getElementById("fv").value;
      if (!vid) return feedback("Please choose the volunteer you met.", r);
      if (!r) return feedback("Please tap a star rating.", r);
      try {
        const res = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ volunteerId: vid, rating: r, feltSafe: safe, comment: document.getElementById("fc").value, website: document.getElementById("fhp").value }) });
        const data = await res.json(); if (!res.ok) throw new Error(data.error);
        $app.innerHTML = `<div class="flow"><div class="narrow"><div class="panel success"><div class="check">${I.check}</div><h2>Thank you</h2><p class="sub">Your feedback was sent privately to the Guidance Counselor.</p><button class="btn btn-teal" data-action="home">Back to home</button></div></div></div>`;
      } catch (er) { feedback(er.message, r); }
    };
  }

  function hotlinesModal() {
    $modal.innerHTML = `<div class="overlay" role="dialog" aria-modal="true"><div class="modal">
      <h2>Emergency hotlines</h2><p style="color:var(--ink-soft)">If you or someone else is in danger, please reach out now. You're not in trouble for asking.</p>
      <div class="hot">${HOTLINES.map((h) => `<a href="${h.href}"><div><strong>${h.name}</strong><br><span>${h.note}</span></div><b>${h.num}</b></a>`).join("")}</div>
      <p>You can also walk into the <b>BNCHS Guidance Office</b> any time.</p>
      <div class="row-actions"><span></span><button class="btn" id="hl-close">Close</button></div></div></div>`;
    $modal.querySelector("#hl-close").onclick = () => ($modal.innerHTML = "");
  }

  /* ───────── events ───────── */
  const views = {
    home: () => { home(); }, start: () => { S = fresh(); concern(); }, followup, crisis, volunteers: volunteersView, slots, feedback: () => feedback(),
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-action]");
    if (a) {
      e.preventDefault(); const act = a.dataset.action; $modal.innerHTML = "";
      if (act === "how") { if (!document.getElementById("how")) { home(); } return document.getElementById("how")?.scrollIntoView({ behavior: "smooth" }); }
      if (act === "hotlines") return hotlinesModal();
      if (act === "counselor") { S.toCounselor = true; return consentModal(() => go(() => details())); }
      if (views[act]) return go(views[act]);
      return;
    }
    const t = e.target.closest("[data-topic]");
    if (t) { S.topic = t.dataset.topic; S.answers = {}; S.text = ""; return go(() => (S.topic === "unsafe" ? crisis() : followup())); }

    const c = e.target.closest("[data-q]");
    if (c) { S.answers[c.dataset.q] = c.dataset.v; S.text = document.getElementById("extra")?.value || S.text; const y = window.scrollY; followup(); window.scrollTo(0, y); return; }

    if (e.target.closest("#go-triage")) {
      S.text = document.getElementById("extra").value;
      return go(() => (triage() === "counselor" ? crisis() : volunteersView()));
    }
    const v = e.target.closest("[data-vid]");
    if (v) { S.volunteer = volunteers.find((x) => x.id === v.dataset.vid); S.date = null; S.time = null; S.toCounselor = false; return go(slots); }
    const d = e.target.closest("[data-date]");
    if (d) { S.date = d.dataset.date; S.time = null; return slots(); }
    const tm = e.target.closest("[data-time]");
    if (tm) { S.time = tm.dataset.time; return slots(); }
    if (e.target.closest("#to-consent")) return S.consent ? go(() => details()) : consentModal(() => go(() => details()));
  });

  document.addEventListener("change", (e) => {
    const m = e.target.closest("[data-modecheck]");
    if (m) {
      collect(); S.enabled[m.dataset.modecheck] = m.checked;
      const box = m.closest(".mode"); box.classList.toggle("on", m.checked);
      if (m.checked) box.querySelector("input[data-modeinput]").focus();
    }
  });
  document.addEventListener("submit", (e) => { if (e.target.id === "dform") submit(e); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $modal.innerHTML = ""; });

  home();
})();
