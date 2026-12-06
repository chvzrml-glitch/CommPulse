 :root {
  --bg: #0e1320; --panel: #171e2d; --panel-2: #1c2536; --line: #2b3548;
  --text: #f2f4f8; --muted: #98a3b5; --gold: #d9bd7b; --green: #72c7a0;
  --red: #e58a8a; --blue: #8ca9dc; --radius: 18px;
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--text); font-family: "DM Sans", sans-serif; min-height: 100vh; }
button, input, textarea, select { font: inherit; }
button { cursor: pointer; }
.app-shell { max-width: 1160px; margin: 0 auto; padding: 0 34px; min-height: 100vh; display: flex; flex-direction: column; }
.topbar { height: 82px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,.07); }
.brand { display:flex; align-items:center; gap:10px; color:var(--text); text-decoration:none; font:800 17px Manrope,sans-serif; letter-spacing:-.6px; }
.brand-mark { display:grid; place-items:center; width:30px; height:30px; border:1px solid #78694b; color:var(--gold); border-radius:10px; }
.brand-light { color:var(--muted); font-weight:500; }
.header-actions { display:flex; align-items:center; gap:15px; }
.user-email,.header-note { color:var(--muted); font-size:12px; }
.header-note { letter-spacing:1.4px; font-size:10px; }
.main-content { flex:1; padding:48px 0 70px; }
.footer { border-top:1px solid rgba(255,255,255,.07); padding:22px 0; display:flex; justify-content:space-between; color:#697588; font-size:10px; letter-spacing:1px; }
.btn { border:0; border-radius:10px; padding:12px 17px; font-weight:700; font-size:13px; transition:.2s; display:inline-flex; justify-content:center; align-items:center; gap:10px; }
.btn:disabled { opacity:.5; cursor:wait; }
.btn-primary { color:#171a20; background:var(--gold); }
.btn-primary:hover { background:#ead19a; transform:translateY(-1px); }
.btn-secondary { color:var(--text); background:#273246; border:1px solid #354158; }
.btn-secondary:hover,.btn-quiet:hover { background:#344158; }
.btn-quiet { background:transparent; color:var(--muted); border:1px solid var(--line); }
.btn-small { padding:8px 12px; font-size:12px; }
.full { width:100%; }
h1,h2,h3,p { margin-top:0; }
h1,h2,h3 { font-family:Manrope,sans-serif; letter-spacing:-.8px; }
h1 { font-size:clamp(30px,4vw,44px); line-height:1.15; margin:10px 0 10px; }
h2 { font-size:24px; margin:7px 0; }
h3 { font-size:17px; margin:0 0 7px; }
p { line-height:1.65; }
.muted { color:var(--muted); }
.small { font-size:12px; }
.tiny { font-size:11px; line-height:1.6; }
.eyebrow { color:var(--gold); font-size:10px; font-weight:700; letter-spacing:1.8px; }
.text-button { border:0; padding:0; color:var(--gold); background:none; font-weight:700; font-size:12px; }
.text-button:hover { text-decoration:underline; }
.danger { color:var(--red); }
.loading-state { min-height:360px; display:flex; flex-direction:column; justify-content:center; align-items:center; color:var(--muted); font-size:13px; }
.loader { width:25px; height:25px; border:2px solid #39445a; border-top-color:var(--gold); border-radius:50%; animation:spin .8s linear infinite; margin-bottom:14px; }
@keyframes spin { to { transform:rotate(360deg); } }
.loading-inline { color:var(--muted); padding:30px; }
.toast { position:fixed; bottom:24px; left:50%; transform:translate(-50%,20px); background:#263348; color:var(--text); border:1px solid #3b4960; border-radius:10px; padding:12px 18px; font-size:13px; opacity:0; pointer-events:none; transition:.25s; z-index:20; box-shadow:0 12px 40px #0006; }
.toast.show { opacity:1; transform:translate(-50%,0); }
.toast.error { border-color:#8c5555; }
.welcome-card { max-width:680px; margin:35px auto; padding:48px; border:1px solid var(--line); border-radius:24px; background:linear-gradient(145deg,#1b2435,#141b29); }
.welcome-card h1 { margin-top:16px; }
.welcome-card h1 span,.intro-panel h1 span { color:var(--gold); }
.welcome-card>p { color:var(--muted); max-width:510px; }
.setup-steps { margin:30px 0; border-top:1px solid var(--line); }
.setup-steps div { display:flex; align-items:center; gap:18px; padding:16px 0; border-bottom:1px solid var(--line); font-size:13px; }
.setup-steps b { color:var(--gold); font-size:11px; }
code { color:var(--gold); background:#252e40; padding:3px 6px; border-radius:5px; }
.auth-layout { display:grid; grid-template-columns:1.1fr .9fr; align-items:center; gap:70px; max-width:950px; margin:30px auto; }
.intro-panel h1 { font-size:clamp(42px,6vw,64px); margin:20px 0; }
.intro-panel>p { color:var(--muted); max-width:390px; }
.mini-stat-row { display:flex; gap:35px; margin-top:55px; }
.mini-stat-row div { display:flex; flex-direction:column; gap:5px; }
.mini-stat-row strong { font:700 20px Manrope; color:var(--gold); }
.mini-stat-row small { color:var(--muted); font-size:11px; }
.auth-card,.form-card { background:var(--panel); border:1px solid var(--line); border-radius:var(--radius); padding:30px; }
.auth-card h2 { margin-top:13px; }
.auth-card>p { font-size:13px; }
.auth-card form { display:grid; gap:17px; margin:25px 0 17px; }
label { display:grid; gap:8px; color:#dce1ea; font-size:12px; font-weight:600; }
input,textarea,select { width:100%; color:var(--text); background:#101725; border:1px solid #354158; border-radius:9px; padding:12px 13px; outline:none; font-size:13px; }
input:focus,textarea:focus,select:focus { border-color:var(--gold); box-shadow:0 0 0 3px #d9bd7b18; }
input::placeholder,textarea::placeholder { color:#667287; }
.auth-switch { text-align:center; color:var(--muted); font-size:12px!important; }
.page-heading,.detail-heading,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }
.page-heading { margin-bottom:32px; }
.page-heading h1 { margin:8px 0 5px; }
.page-heading p { margin:0; font-size:13px; }
.commission-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; }
.commission-card { padding:23px; background:var(--panel); border:1px solid var(--line); border-radius:var(--radius); }
.card-top { display:flex; justify-content:space-between; align-items:center; margin-bottom:17px; }
.status-pill { display:inline-flex; align-items:center; border-radius:30px; padding:6px 10px; font-size:10px; font-weight:700; white-space:nowrap; }
.status-pill.published,.status-pill.completed { color:#8cdbb7; background:#244637; }
.status-pill.private,.status-pill.pending { color:#b2bdce; background:#303a4c; }
.status-pill.ongoing { color:#e7c77e; background:#4b4028; }
.commission-card h3 { font-size:20px; }
.commission-card>p { font-size:12px; margin-bottom:24px; }
.progress-meta { display:flex; justify-content:space-between; color:var(--muted); font-size:11px; margin-bottom:8px; }
.progress-track { height:6px; border-radius:20px; background:#303b4f; overflow:hidden; }
.progress-track span { display:block; height:100%; background:var(--gold); border-radius:20px; }
.card-money { display:flex; gap:45px; padding:19px 0; }
.card-money div,.summary-card { display:flex; flex-direction:column; gap:5px; }
.card-money small,.summary-card small { color:var(--muted); font-size:10px; }
.card-money strong { font:700 17px Manrope; }
.card-money div:first-child strong { color:var(--gold); }
.empty-state { grid-column:1/-1; text-align:center; padding:60px 20px; border:1px dashed #3a465b; border-radius:var(--radius); color:var(--muted); }
.empty-state h3 { color:var(--text); margin-top:15px; }
.empty-state p { font-size:13px; }
.empty-icon { color:var(--gold); font-size:30px; }
.compact { padding:35px 15px; }
.narrow-page { max-width:650px; margin:0 auto; }
.back-button { border:0; background:none; color:var(--muted); padding:0; margin-bottom:32px; font-size:12px; }
.back-button:hover { color:var(--gold); }
.narrow-page h1 { margin:9px 0; }
.narrow-page>p { font-size:13px; }
.form-card { margin-top:27px; display:grid; gap:19px; }
.form-row { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.optional { color:#78869a; font-size:9px; letter-spacing:1px; margin-left:5px; }
.detail-page { max-width:950px; margin:0 auto; }
.detail-heading { align-items:flex-start; margin-bottom:26px; }
.detail-heading h1 { margin:8px 0; }
.detail-heading p { margin:0; font-size:13px; }
.summary-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:20px; }
.summary-card { padding:17px; background:var(--panel); border:1px solid var(--line); border-radius:13px; }
.summary-card strong { font:700 20px Manrope; margin:4px 0 7px; }
.summary-card .progress-track { margin-top:4px; }
.green-text { color:var(--green)!important; }
.share-panel { display:flex; align-items:center; justify-content:space-between; gap:20px; padding:20px; background:#1c2637; border:1px solid #3a465b; border-radius:14px; margin-bottom:38px; }
.share-panel p { margin:6px 0; color:var(--muted); font-size:12px; }
.share-url { color:#b7c2d3; font-size:11px; overflow-wrap:anywhere; }
.section-heading { margin:30px 0 15px; }
.section-heading h2 { margin:6px 0 0; }
.count { color:var(--muted); font:500 12px "DM Sans"; margin-left:6px; }
.quest-list { display:grid; gap:10px; }
.quest-card { display:flex; justify-content:space-between; align-items:center; gap:18px; padding:17px 19px; background:var(--panel); border:1px solid var(--line); border-radius:13px; }
.quest-main { display:flex; align-items:flex-start; gap:15px; min-width:0; }
.quest-number { color:var(--gold); font:700 12px Manrope; padding-top:3px; }
.quest-info h3 { margin:0 0 4px; font-size:14px; }
.quest-info p { color:var(--muted); font-size:11px; margin:0 0 6px; }
.quest-info strong { font-size:11px; color:#c5cedb; }
.quest-controls { display:flex; align-items:center; gap:7px; }
.status-select { width:auto; min-width:112px; padding:8px 9px; font-size:11px; }
.status-select.pending { color:#b2bdce; }.status-select.ongoing { color:#e7c77e; }.status-select.completed { color:#8cdbb7; }
.icon-button { border:1px solid var(--line); background:#222d40; color:var(--muted); width:32px; height:32px; border-radius:8px; font-size:17px; }
.icon-button:hover { color:var(--gold); border-color:#7b6c4e; }
.payment-heading { margin-top:38px; }
.payment-panel,.settings-panel { display:flex; align-items:center; justify-content:space-between; gap:20px; padding:18px; border:1px solid var(--line); background:var(--panel); border-radius:13px; }
.payment-panel>div { width:min(100%,340px); }
.payment-panel small { display:block; color:var(--muted); font-size:10px; margin-top:7px; }
.settings-panel strong { font-size:13px; }
.settings-panel p { margin:5px 0 0; font-size:11px; }
.danger-zone { text-align:right; padding-top:25px; }
.modal-backdrop { position:fixed; inset:0; z-index:10; display:grid; place-items:center; padding:18px; background:#070b12cc; backdrop-filter:blur(5px); }
.modal-card { width:min(100%,470px); max-height:90vh; overflow:auto; position:relative; display:grid; gap:16px; padding:30px; border:1px solid #3a465b; border-radius:18px; background:var(--panel); box-shadow:0 20px 80px #0008; }
.modal-card h2 { margin:0 0 4px; }
.modal-close { position:absolute; right:17px; top:12px; border:0; background:none; color:var(--muted); font-size:25px; }
.client-page { max-width:850px; margin:0 auto; }
.client-label { display:flex; align-items:center; gap:9px; color:var(--green); font-size:10px; font-weight:700; letter-spacing:1.3px; padding-bottom:18px; border-bottom:1px solid var(--line); }
.live-dot { width:7px; height:7px; background:var(--green); border-radius:50%; box-shadow:0 0 10px #72c7a077; }
.report-date { margin-left:auto; color:#78869a; font-size:9px; }
.client-title { padding:42px 0 25px; }
.client-title h1 { font-size:clamp(32px,5vw,48px); margin:10px 0; }
.client-title>p { font-size:13px; margin-bottom:0; }
.client-description { color:#c2cbd8; margin-top:15px!important; max-width:650px; }
.client-progress-card { padding:25px; border:1px solid var(--line); background:linear-gradient(135deg,#1d293b,#171e2d); border-radius:18px; }
.progress-big { display:flex; align-items:center; justify-content:space-between; margin-bottom:20px; }
.progress-big small { display:block; color:var(--muted); letter-spacing:1.2px; font-size:9px; margin-bottom:8px; }
.progress-big strong { font:800 48px Manrope; }
.progress-big strong span { color:var(--gold); font-size:25px; }
.progress-ring { width:78px; height:78px; display:grid; place-items:center; border-radius:50%; background:conic-gradient(var(--gold) var(--progress),#354158 0); }
.progress-ring div { width:62px; height:62px; display:grid; place-items:center; border-radius:50%; background:#1b2536; font:700 13px Manrope; }
.progress-track.large { height:9px; }
.progress-caption { display:flex; justify-content:space-between; color:var(--muted); font-size:10px; margin-top:11px; }
.client-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin:15px 0 38px; }
.client-stats>div { padding:17px; background:var(--panel); border:1px solid var(--line); border-radius:12px; }
.client-stats small { display:block; color:var(--muted); font-size:9px; letter-spacing:1px; margin-bottom:8px; }
.client-stats strong { font:700 19px Manrope; }
.client-section-heading { margin-top:0; }
.client-quest { padding:19px; }
.client-quest .quest-info h3 { font-size:14px; }
.client-quest .quest-info strong { color:var(--gold); }
.client-footer { margin-top:42px; border-top:1px solid var(--line); padding-top:17px; display:flex; justify-content:space-between; gap:15px; color:#718096; font-size:10px; }
.client-footer span:first-child { color:var(--gold); font-weight:700; letter-spacing:.5px; }
.client-error { max-width:500px; margin:80px auto; }
@media (max-width:760px) {
  .app-shell { padding:0 19px; }
  .main-content { padding:32px 0 50px; }
  .auth-layout { grid-template-columns:1fr; gap:25px; margin:5px auto; }
  .intro-panel h1 { font-size:43px; margin:12px 0; }
  .intro-panel>p { font-size:13px; }
  .mini-stat-row { margin-top:22px; gap:28px; }
  .auth-card { padding:23px; }
  .commission-grid { grid-template-columns:1fr; }
  .page-heading { align-items:flex-start; flex-direction:column; }
  .summary-grid { grid-template-columns:repeat(2,1fr); }
  .share-panel { align-items:flex-start; flex-direction:column; }
  .share-panel .btn { width:100%; }
  .detail-heading { flex-direction:column; }
  .quest-card { align-items:flex-start; flex-direction:column; }
  .quest-controls { width:100%; }
  .quest-controls .status-select { flex:1; }
  .payment-panel,.settings-panel { align-items:stretch; flex-direction:column; }
  .payment-panel .btn,.settings-panel .btn { width:100%; }
  .payment-panel>div { width:100%; }
  .client-label { flex-wrap:wrap; }
  .report-date { width:100%; margin-left:16px; }
  .client-stats { gap:7px; }
  .client-stats>div { padding:12px 10px; }
  .client-stats strong { font-size:14px; }
  .client-footer { flex-direction:column; }
  .footer { font-size:9px; gap:12px; }
}

/* Reference-inspired dashboard composition */
.dashboard-screen { display:grid; grid-template-columns:150px minmax(0,1fr) 285px; gap:22px; align-items:start; margin:-18px -18px 0; }
body:has(.dashboard-screen) .topbar, body:has(.dashboard-screen) .footer { display:none; }
.side-rail { min-height:710px; padding:25px 13px 22px; display:flex; flex-direction:column; border-right:1px solid rgba(184,155,255,.25); background:linear-gradient(180deg,rgba(22,18,56,.78),rgba(9,13,29,.32)); }
.rail-brand { display:flex; align-items:center; gap:8px; padding:0 6px 31px; color:#f4eaff; font-family:Cinzel,serif; font-size:14px; }
.rail-brand strong { white-space:nowrap; }
.rail-brand strong span { color:var(--gold); margin-left:3px; }
.rail-star { display:grid; place-items:center; width:34px; height:34px; color:#fff; font-size:25px; text-shadow:0 0 15px #cfb4ff; }
.rail-nav { display:grid; gap:8px; }
.rail-link { display:flex; align-items:center; gap:10px; width:100%; padding:12px 12px; border:1px solid transparent; border-radius:12px; color:#b7afd5; background:transparent; font:600 12px DM Sans,sans-serif; text-align:left; cursor:pointer; }
.rail-link span { width:20px; color:#d9c4ff; font-size:19px; text-align:center; }
.rail-link:hover, .rail-link.active { border-color:#9474db; color:#fff; background:linear-gradient(100deg,rgba(133,91,227,.66),rgba(92,62,176,.32)); box-shadow:0 0 25px rgba(128,81,221,.2); }
.rail-caption { margin-top:auto; padding:15px 4px 2px; color:#a69dbf; font-size:10px; line-height:1.5; text-align:center; }
.rail-caption em { color:#f0d9ff; font-family:Cinzel,serif; font-size:11px; }
.dashboard-main { min-width:0; padding-top:10px; }
.dashboard-hero { position:relative; min-height:116px; display:flex; align-items:center; gap:15px; padding:6px 4px 16px 7px; }
.dashboard-hero::after { content:""; position:absolute; inset:-25px 0 0; z-index:-1; background:radial-gradient(ellipse at 56% 0%,rgba(134,106,234,.28),transparent 48%); pointer-events:none; }
.hero-compass { width:92px; height:92px; display:grid; place-items:center; border:1px solid rgba(186,158,255,.55); border-radius:50%; color:#f3deff; font-size:66px; text-shadow:0 0 23px #a984ff; background:radial-gradient(circle,rgba(116,86,207,.44),rgba(29,26,79,.15) 67%,transparent 68%); }
.dashboard-hero h1 { margin:0 0 4px; font-size:clamp(28px,3.2vw,43px); color:#f6eaff; }
.dashboard-hero h1 span { color:var(--gold); font-size:.72em; }
.dashboard-hero p { margin:0; color:#dad1ed; font-family:Cinzel,serif; font-size:12px; }
.hero-new { margin-left:auto; min-width:185px; border-radius:30px; background:linear-gradient(100deg,#6330b8,#a854ed); color:#fff; border:1px solid #c6a0ff; box-shadow:0 0 28px rgba(148,71,245,.35); }
.dashboard-screen .dashboard-overview { grid-template-columns:1fr 1fr; margin:8px 0 19px; gap:13px; }
.dashboard-screen .overview-card { min-height:113px; flex-direction:row; align-items:center; gap:14px; padding:16px 18px; border-radius:18px; }
.dashboard-screen .overview-card>span:nth-child(2) { display:flex; flex-direction:column; gap:3px; }
.overview-icon { width:48px; height:48px; display:grid; place-items:center; flex:none; border-radius:50%; color:#fff; background:#2fbe72; box-shadow:0 0 22px rgba(55,211,130,.31); font-size:28px; font-weight:800; }
.balance-card .overview-icon { color:#f4e8ff; border-radius:10px; background:linear-gradient(145deg,#9c68f2,#5726ac); box-shadow:0 0 22px rgba(134,78,229,.32); }
.dashboard-screen .overview-card strong { font-size:29px; color:#fff; }
.dashboard-screen .overview-card small { font-size:10px; color:#b9b0d0; }
.overview-arrow { margin-left:auto; color:#f4e4ff; font-size:34px; font-weight:400; }
.dashboard-screen .region-heading { display:flex; padding:0; justify-content:center; gap:16px; margin:12px 0 16px; }
.fantasy-heading::before { display:none; }
.fantasy-heading h2 { margin:0; color:#e9d8ff; font-size:24px; text-shadow:0 0 17px rgba(177,123,255,.5); }
.fantasy-heading>span { color:#c294ff; font-size:22px; }
.dashboard-screen .region-grid { grid-template-columns:repeat(4,minmax(0,1fr)); gap:11px; }
.dashboard-screen .region-card { min-height:179px; justify-content:flex-end; align-items:center; padding:14px 10px; border-radius:13px; text-align:center; box-shadow:inset 0 -60px 45px rgba(7,8,26,.74), 0 7px 19px rgba(0,0,0,.26); }
.dashboard-screen .region-card::before { width:100%; height:100%; right:0; bottom:0; border:0; border-radius:inherit; background:linear-gradient(180deg,transparent 28%,rgba(8,9,30,.88) 100%); opacity:1; }
.dashboard-screen .region-index { position:absolute; top:11px; left:12px; z-index:1; color:#e2d6f2; opacity:.76; }
.region-glyph { position:relative; z-index:1; margin-bottom:auto; padding-top:22px; color:#fff; font-size:39px; line-height:1; text-shadow:0 0 17px #fff; }
.dashboard-screen .region-name, .dashboard-screen .region-count, .dashboard-screen .subregion-list { position:relative; z-index:1; }
.dashboard-screen .region-name { color:#fff; font-size:16px; text-shadow:0 2px 4px #000; }
.dashboard-screen .region-count { color:#f6efff; font-size:10px; }
.dashboard-screen .subregion-list { display:none; }
.dashboard-rail { position:relative; padding-top:103px; }
.paimon-orb { position:absolute; top:-10px; right:19px; width:100px; height:100px; display:grid; place-items:center; border:1px solid rgba(214,185,255,.45); border-radius:50%; color:#fff; font-size:47px; background:radial-gradient(circle at 35% 28%,#d1c8ff,#6c52b6 34%,#2a2254 72%); box-shadow:0 0 30px rgba(156,112,255,.4); }
.side-panel { margin-bottom:13px; padding:16px 14px; border:1px solid rgba(150,126,239,.48); border-radius:17px; background:linear-gradient(160deg,rgba(27,26,67,.95),rgba(15,17,43,.94)); box-shadow:inset 0 1px rgba(255,255,255,.08),0 10px 30px rgba(0,0,0,.22); }
.side-panel-heading { display:flex; align-items:center; gap:8px; margin-bottom:14px; }
.side-panel-heading h3 { margin:0; color:#f2eaff; font-size:15px; white-space:nowrap; }
.panel-icon { width:27px; height:27px; display:grid; place-items:center; border-radius:50%; background:#6650bd; color:#fff; }
.side-panel-heading button { margin-left:auto; padding:0; border:0; color:#cebaff; background:transparent; font-size:10px; cursor:pointer; white-space:nowrap; }
.history-list { display:grid; gap:9px; }
.history-item { display:flex; align-items:flex-start; gap:8px; }
.history-item>span { width:18px; height:18px; display:grid; place-items:center; flex:none; border-radius:50%; color:#fff; background:#39bd70; font-size:12px; }
.history-item p { flex:1; min-width:0; margin:0; color:#f3effc; font-size:10px; line-height:1.15; }
.history-item p small { display:block; margin-top:2px; color:#aea7c3; font-size:9px; }
.history-item time { color:#c0b6d2; font-size:8px; white-space:nowrap; }
.side-empty { margin:0; color:#aaa2be; font-size:11px; }
.balance-panel { text-align:center; }
.balance-panel .side-panel-heading { text-align:left; }
.need-pay { margin-left:auto; padding:4px 7px; border-radius:9px; color:#ffb8d8; background:#7b315c; font-size:8px; }
.side-balance { display:block; margin:3px 0 2px; color:#fff; font:700 34px Cinzel,serif; }
.balance-panel>small { color:#b6aecc; font-size:9px; }
.balance-panel .btn { margin-top:14px; border-radius:20px; padding:10px; font-size:11px; }
@media(max-width:1050px) { .dashboard-screen { grid-template-columns:125px minmax(0,1fr); } .dashboard-rail { display:none; } .dashboard-screen .region-grid { grid-template-columns:repeat(4,minmax(0,1fr)); } }
@media(max-width:760px) {
  .dashboard-screen { display:block; margin:0; }
  .side-rail { display:none; }
  .dashboard-hero { min-height:150px; align-items:flex-start; padding-left:0; }
  .hero-compass { width:58px; height:58px; font-size:38px; }
  .dashboard-hero h1 { font-size:28px; }
  .hero-new { position:absolute; left:0; bottom:10px; width:100%; }
  .dashboard-screen .region-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .dashboard-screen .region-card { min-height:156px; }
}

/* Full-width workspace and shared unpaid balance view */
.app-shell { max-width: none; width: 100%; padding-left: 24px; padding-right: 24px; }
.dashboard-screen { grid-template-columns: 220px minmax(0, 1fr) 360px; gap: 30px; margin-left: 0; margin-right: 0; }
.side-rail { min-height: calc(100vh - 44px); padding-left: 24px; padding-right: 24px; }
.dashboard-main { width: 100%; }
.dashboard-screen .region-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.dashboard-rail { padding-right: 10px; }
.side-panel { padding: 19px 18px; }
.history-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.history-grid > div { min-width: 0; }
.history-grid .task-commission { height: 100%; }
.share-all-panel { display:flex; align-items:center; justify-content:space-between; gap:24px; margin:26px 0 22px; padding:23px 25px; border:1px solid rgba(150,126,239,.48); border-radius:17px; background:linear-gradient(135deg,rgba(38,31,78,.9),rgba(17,20,46,.95)); box-shadow:inset 0 1px rgba(255,255,255,.06), 0 12px 30px rgba(0,0,0,.18); }
.share-all-panel h2 { margin:7px 0 5px; color:#f0e6ff; font-size:20px; }
.share-all-panel p { margin:0; max-width:650px; font-size:12px; }
.share-all-panel .btn { flex:none; border-radius:22px; }
.collect-preview-grid { grid-template-columns:repeat(4,minmax(0,1fr)); }
.client-collection-page { max-width:1050px; }
.collection-total { display:flex; align-items:center; justify-content:space-between; margin:20px 0; padding:23px 25px; border:1px solid rgba(150,126,239,.48); border-radius:17px; background:linear-gradient(135deg,rgba(38,31,78,.9),rgba(17,20,46,.95)); }
.collection-total small { display:block; color:#b9a9dc; font-size:10px; letter-spacing:1.4px; }
.collection-total strong { display:block; margin-top:7px; color:#fff; font:700 34px Cinzel,serif; }
.collection-total>span { color:#d7c9f1; font-size:12px; }
.client-collection-list { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
.client-collection-card { display:flex; align-items:center; gap:15px; padding:18px; border:1px solid var(--line); border-radius:14px; background:linear-gradient(145deg,rgba(30,39,63,.94),rgba(15,21,37,.94)); }
.client-collection-card>div { flex:1; min-width:0; }
.client-collection-card h3 { margin:0 0 5px; font-size:15px; overflow-wrap:anywhere; }
.client-collection-card p { margin:0; color:var(--muted); font-size:11px; }
.client-collection-card>strong { color:var(--gold); font:700 16px Manrope,sans-serif; white-space:nowrap; }
@media(max-width:1200px) { .dashboard-screen { grid-template-columns:190px minmax(0,1fr) 310px; gap:20px; } .history-grid, .collect-preview-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
@media(max-width:1050px) { .app-shell { padding-left:20px; padding-right:20px; } .dashboard-screen { grid-template-columns:150px minmax(0,1fr); } .dashboard-rail { display:none; } .history-grid, .collect-preview-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
@media(max-width:760px) { .app-shell { padding-left:14px; padding-right:14px; } .dashboard-screen { display:block; } .side-rail { display:none; } .share-all-panel { align-items:stretch; flex-direction:column; } .share-all-panel .btn { width:100%; } .history-grid, .collect-preview-grid, .client-collection-list { grid-template-columns:repeat(2,minmax(0,1fr)); } .client-collection-card { padding:13px; gap:9px; } .client-collection-card>strong { font-size:13px; } }
@media(max-width:480px) { .history-grid, .collect-preview-grid, .client-collection-list { grid-template-columns:1fr; } .collection-total { align-items:flex-start; flex-direction:column; gap:12px; } }
@media (max-width:420px) {
  .app-shell { padding:0 14px; }
  .form-row { grid-template-columns:1fr; }
  .summary-card { padding:13px; }
  .summary-card strong { font-size:17px; }
  .quest-controls { flex-wrap:wrap; }
  .status-select { min-width:100%!important; }
  .client-progress-card { padding:18px; }
  .progress-big strong { font-size:40px; }
}

/* CommPulse Genshin region dashboard */
.dashboard-overview { display:grid; grid-template-columns:1.1fr 1fr 1fr; gap:13px; margin:26px 0 42px; }
.overview-card { min-height:132px; padding:19px 21px; display:flex; flex-direction:column; align-items:flex-start; gap:8px; text-align:left; border:1px solid var(--line); border-radius:16px; background:var(--panel); color:var(--text); }
button.overview-card { cursor:pointer; transition:.2s; }
button.overview-card:hover { border-color:#81734f; transform:translateY(-2px); }
.overview-label { color:var(--gold); font-size:9px; font-weight:800; letter-spacing:1.5px; }
.overview-card strong { font:800 clamp(22px,3vw,30px) Manrope; }
.overview-card small { color:var(--muted); font-size:11px; }
.balance-card strong { color:var(--gold); }
.collected-card strong { color:var(--green); }
.region-heading { margin-bottom:17px; }
.region-heading h2 { margin:7px 0 4px; }
.region-heading p { font-size:12px; margin:0; }
.region-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; }
.region-card { position:relative; min-height:174px; display:flex; flex-direction:column; align-items:flex-start; gap:9px; padding:19px; overflow:hidden; border:1px solid #39445a; border-radius:16px; background:linear-gradient(145deg,#202b3f,#171e2d 75%); color:var(--text); text-align:left; transition:.22s; }
.region-card:hover { transform:translateY(-3px); border-color:var(--gold); box-shadow:0 12px 30px #0003; }
.region-index { color:var(--gold); font:700 10px Manrope; letter-spacing:1px; }
.region-name { font:800 19px Manrope; letter-spacing:-.5px; }
.region-count { color:var(--muted); font-size:10px; }
.subregion-list { display:flex; flex-wrap:wrap; gap:5px; margin-top:2px; max-width:95%; }
.subregion-list span { display:inline-flex; padding:4px 7px; border:1px solid #3a465b; border-radius:6px; color:#aeb9ca; background:#111927; font-size:9px; line-height:1.2; }
.muted-sub { color:#748096; font-size:9px; }
.region-arrow { position:absolute; right:17px; top:17px; color:var(--gold); font-size:15px; }
.legacy-note { margin-top:28px; padding:18px; border:1px solid var(--line); border-radius:14px; background:#171e2d; }
.legacy-note strong { font:700 13px Manrope; }
.legacy-note p { margin:5px 0 12px; color:var(--muted); font-size:11px; }
.legacy-list { display:flex; flex-wrap:wrap; gap:8px; }
.legacy-item { padding:8px 11px; border:1px solid var(--line); border-radius:8px; background:#222d40; color:var(--text); font-size:11px; }
.region-page { max-width:1050px; margin:0 auto; }
.region-page .page-heading { margin-bottom:22px; }
.region-page .page-heading h1 { margin:8px 0 5px; }
.region-page .page-heading p { margin:0; font-size:12px; }
.region-totals { display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin:22px 0 35px; }
.region-totals>div { display:flex; flex-direction:column; gap:7px; padding:16px 18px; border:1px solid var(--line); border-radius:12px; background:var(--panel); }
.region-totals small { color:var(--muted); font-size:9px; letter-spacing:1.2px; }
.region-totals strong { font:700 18px Manrope; }
.task-commission { min-width:0; padding:20px; border:1px solid var(--line); border-radius:15px; background:var(--panel); }
.task-commission.is-finished { border-color:#345243; }
.task-card-top { display:flex; align-items:center; justify-content:space-between; margin-bottom:14px; }
.task-number { color:var(--gold); font:700 11px Manrope; }
.task-region { color:var(--muted); font-size:10px; }
.task-commission h3 { font-size:16px; line-height:1.4; overflow-wrap:anywhere; }
.task-amount { display:block; margin:12px 0; color:var(--gold); font:700 17px Manrope; }
.task-status-row { display:flex; gap:7px; flex-wrap:wrap; margin-bottom:15px; }
.task-controls { display:flex; align-items:center; flex-wrap:wrap; gap:13px; padding-top:13px; border-top:1px solid var(--line); }
.toggle-check { display:inline-flex; grid-template-columns:none; align-items:center; gap:7px; color:#dce1ea; font-size:11px; font-weight:700; cursor:pointer; }
.toggle-check input { position:absolute; opacity:0; width:1px; height:1px; }
.fake-check { width:17px; height:17px; display:inline-grid; place-items:center; border:1px solid #657188; border-radius:5px; background:#101725; flex:none; }
.toggle-check input:checked + .fake-check { background:var(--green); border-color:var(--green); }
.toggle-check input:checked + .fake-check::after { content:"✓"; color:#102018; font-size:12px; font-weight:900; }
.toggle-check input:focus-visible + .fake-check { outline:2px solid var(--gold); outline-offset:2px; }
.share-mini { margin-left:auto; border:1px solid var(--line); border-radius:7px; padding:6px 9px; color:var(--muted); background:#222d40; font-size:10px; }
.share-mini:hover { color:var(--gold); border-color:#7b6c4e; }
.detail-toggles { display:flex; gap:20px; }
.summary-grid.three { grid-template-columns:repeat(3,1fr); margin:24px 0; }
.summary-grid.three .summary-card strong { font-size:17px; }
.client-page .client-stats strong { font-size:16px; }
.client-page .client-title { padding:35px 0 20px; }
.client-page .client-progress-card h2 { margin:9px 0 4px; }
.client-page .client-progress-card p { margin:0; font-size:12px; }
@media (max-width:900px) { .region-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:760px) {
 .dashboard-overview { grid-template-columns:1fr 1fr; gap:9px; margin:20px 0 32px; }
 .overview-card { min-height:112px; padding:15px; }
 .collected-card { grid-column:1/-1; min-height:90px; }
 .region-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:9px; }
 .region-card { min-height:155px; padding:14px; }
 .region-name { font-size:16px; }
 .region-totals { gap:7px; }
 .region-totals>div { padding:12px 10px; }
 .region-totals strong { font-size:14px; }
 .summary-grid.three { grid-template-columns:1fr; }
 .detail-toggles { justify-content:space-between; }
}
@media (max-width:420px) {
 .region-grid { grid-template-columns:1fr 1fr; }
 .region-card { min-height:150px; }
 .subregion-list span { font-size:8px; }
 .dashboard-overview { grid-template-columns:1fr 1fr; }
 .overview-card strong { font-size:21px; }
 .task-controls { gap:10px; }
}

/* CommPulse night-mode refinements + compact 4x2 region picker */
.region-picker-field { border:0; padding:0; margin:0 0 20px; min-width:0; }
.region-picker-field legend { display:block; margin-bottom:10px; color:var(--text); font-weight:700; }
.region-picker-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; }
.region-pick { position:relative; cursor:pointer; }
.region-pick input { position:absolute; opacity:0; pointer-events:none; }
.region-pick span { min-height:48px; padding:9px 5px; display:flex; align-items:center; justify-content:center; text-align:center; border:1px solid #3b4962; border-radius:11px; background:linear-gradient(145deg,#202c42,#171f30); color:#dce5f5; font-size:12px; font-weight:700; line-height:1.2; transition:.18s ease; }
.region-pick:hover span { border-color:#a78bfa; transform:translateY(-1px); }
.region-pick input:checked + span { border-color:#c4a7ff; background:linear-gradient(145deg,#49396c,#282441); color:#fff; box-shadow:0 0 0 2px #a78bfa33,0 8px 22px #0005; }
.region-pick input:focus-visible + span { outline:2px solid #d7c5ff; outline-offset:3px; }
.history-remove-wrap { margin:-7px 0 14px; text-align:right; }
.history-remove { border:1px solid #75434b; border-radius:9px; background:#351f2a; color:#ffb9c1; padding:8px 12px; font:600 12px inherit; cursor:pointer; }
.history-remove:hover { background:#512630; border-color:#b66a75; }
.client-detail-row { display:flex; justify-content:space-between; gap:16px; padding:12px 0 0; margin-top:12px; border-top:1px solid #39445a; color:var(--muted); }
.client-detail-row strong { color:var(--text); }
.overview-card { cursor:pointer; text-align:left; color:inherit; font:inherit; }
.overview-card:hover { border-color:#9274c8; transform:translateY(-2px); }
.region-card { background-image:radial-gradient(ellipse at 90% 0%,#8b78bd22,transparent 48%),linear-gradient(145deg,#202b3f,#171e2d 75%); }
.task-commission { background:linear-gradient(150deg,#202a3d,#171e2c); border-color:#35435a; }
@media (max-width:600px) { .region-picker-grid { grid-template-columns:repeat(4,minmax(0,1fr)); gap:5px; } .region-pick span { min-height:45px; padding:6px 2px; font-size:10px; } }

/* New commission form refinements */
.compact-region-field { margin-bottom:4px; }
.compact-region-field .region-picker-grid { grid-template-columns:repeat(4,minmax(0,1fr)); gap:6px; max-width:520px; }
.compact-region-field .region-pick span { min-height:38px; padding:6px 5px; font-size:11px; border-radius:9px; }
.commission-title-row { display:grid; grid-template-columns:minmax(145px,.72fr) minmax(0,1.8fr); gap:12px; align-items:end; }
.commission-title-row label { min-width:0; }
.commission-title-row select { width:100%; min-height:46px; padding:11px 12px; border:1px solid var(--line); border-radius:10px; background:var(--panel-2); color:var(--text); font:inherit; }
.commission-type-tag { display:inline-flex; width:max-content; margin:0 0 9px; padding:5px 8px; border:1px solid #6b5b86; border-radius:7px; background:#302942; color:#d9c6ff; font-size:9px; font-weight:800; letter-spacing:.8px; }
@media(max-width:520px) { .commission-title-row { grid-template-columns:minmax(112px,.8fr) minmax(0,1.5fr); gap:8px; } .commission-title-row select { padding:10px 7px; font-size:11px; } .commission-title-row input { min-width:0; } }

/* Teyvat-inspired visual pass */
:root {
  --bg: #090d18;
  --panel: rgba(20, 27, 45, .88);
  --panel-2: #202941;
  --line: rgba(161, 178, 214, .23);
  --text: #f6f3ec;
  --muted: #9ca8bf;
  --gold: #e6c77f;
  --gold-bright: #ffe7a8;
  --green: #78d7b2;
  --purple: #bca2ff;
  --radius: 18px;
}

html { background: #090d18; }
body {
  background:
    radial-gradient(circle at 12% 0%, rgba(113, 82, 172, .18), transparent 30rem),
    radial-gradient(circle at 92% 12%, rgba(52, 119, 148, .13), transparent 28rem),
    linear-gradient(135deg, #090d18 0%, #101629 48%, #0b1020 100%);
  background-attachment: fixed;
}
body::before, body::after {
  position: fixed; z-index: -1; pointer-events: none; content: "";
  border: 1px solid rgba(230,199,127,.11); border-radius: 50%;
  transform: rotate(-22deg); filter: blur(.2px);
}
body::before { width: 720px; height: 720px; right: -420px; top: 80px; box-shadow: 0 0 0 24px rgba(230,199,127,.025), 0 0 0 48px rgba(230,199,127,.018); }
body::after { width: 360px; height: 360px; left: -250px; bottom: 30px; border-color: rgba(188,162,255,.12); }
.app-shell { max-width: none; width: 100%; padding: 0 24px; }
.topbar { height: 92px; border-bottom-color: rgba(230,199,127,.17); }
.brand { gap: 12px; font-family: Cinzel, serif; font-size: 16px; letter-spacing: .1px; }
.brand-mark { width: 38px; height: 38px; border-radius: 50%; border-color: var(--gold); background: radial-gradient(circle, #3e3658, #17182a 70%); box-shadow: 0 0 0 4px rgba(230,199,127,.06), 0 0 26px rgba(230,199,127,.15); }
.brand-mark span { font-size: 19px; color: var(--gold-bright); text-shadow: 0 0 12px rgba(255,231,168,.75); }
.brand-copy { display: flex; align-items: baseline; flex-wrap: wrap; column-gap: 2px; }
.brand-copy small { width: 100%; margin-top: 2px; color: #6f7c98; font: 700 7px DM Sans, sans-serif; letter-spacing: 2px; }
.brand-light { color: #9ca8bf; }
.main-content { padding-top: 62px; }
.footer { border-top-color: rgba(230,199,127,.17); color: #697793; }
h1, h2, h3 { font-family: Cinzel, Manrope, sans-serif; letter-spacing: -.5px; }
h1 { font-weight: 600; text-shadow: 0 3px 22px rgba(0,0,0,.24); }
h2 { font-weight: 600; }
.eyebrow { color: var(--gold); text-shadow: 0 0 16px rgba(230,199,127,.2); }
.btn { border-radius: 9px 9px 9px 2px; letter-spacing: .15px; }
.btn-primary { background: linear-gradient(135deg, #f0d591, #c9a964); box-shadow: 0 8px 24px rgba(201,169,100,.18); }
.btn-primary:hover { background: linear-gradient(135deg, #ffe8a7, #dfbd72); box-shadow: 0 10px 30px rgba(230,199,127,.25); }
.btn-secondary, .btn-quiet { background: rgba(33,44,69,.8); border-color: rgba(168,185,219,.28); }
.page-heading { position: relative; margin-bottom: 38px; }
.page-heading::after { content: "✦"; position: absolute; right: 39%; top: 11px; color: rgba(230,199,127,.18); font-size: 74px; transform: rotate(16deg); pointer-events: none; }
.page-heading h1 { font-size: clamp(34px, 4vw, 52px); }
.dashboard-overview { gap: 16px; margin: 28px 0 52px; }
.overview-card, .region-card, .task-commission, .auth-card, .form-card, .summary-card, .region-totals>div, .legacy-note {
  border-color: rgba(153,174,215,.22);
  box-shadow: inset 0 1px rgba(255,255,255,.04), 0 18px 44px rgba(0,0,0,.12);
}
.overview-card { position: relative; overflow: hidden; background: linear-gradient(145deg, rgba(33,43,69,.95), rgba(16,22,39,.95)); }
.overview-card::after { content: ""; position: absolute; width: 140px; height: 140px; right: -60px; bottom: -70px; border: 1px solid rgba(230,199,127,.2); border-radius: 50%; box-shadow: 0 0 0 14px rgba(230,199,127,.035), 0 0 0 28px rgba(230,199,127,.025); }
.overview-card strong { letter-spacing: -.5px; }
.region-heading { position: relative; padding-left: 16px; }
.region-heading::before, .section-heading::before { content: ""; position: absolute; width: 3px; height: 42px; left: 0; top: 4px; border-radius: 3px; background: linear-gradient(var(--gold), transparent); }
.region-grid { gap: 17px; }
.region-card { min-height: 190px; border-radius: 16px 16px 16px 3px; background-image: linear-gradient(145deg, rgba(39,51,79,.9), rgba(15,22,39,.96)); }
.region-card::before { content: ""; position: absolute; width: 120px; height: 120px; right: -38px; bottom: -46px; border: 1px solid rgba(255,255,255,.12); border-radius: 50%; opacity: .7; }
.region-card:hover { border-color: var(--gold); box-shadow: 0 18px 42px rgba(0,0,0,.28), 0 0 0 1px rgba(230,199,127,.1); }
.region-name { font-family: Cinzel, Manrope, sans-serif; font-size: 20px; }
.region-index { color: #f1d895; }
.region-mondstadt { background-image: radial-gradient(circle at 92% 10%, rgba(115,207,255,.2), transparent 44%), linear-gradient(145deg, #1c354c, #121b2b 75%); }
.region-liyue { background-image: radial-gradient(circle at 92% 10%, rgba(255,198,85,.18), transparent 44%), linear-gradient(145deg, #3a302a, #1b1b2b 75%); }
.region-inazuma { background-image: radial-gradient(circle at 92% 10%, rgba(190,133,255,.2), transparent 44%), linear-gradient(145deg, #302b51, #181a2d 75%); }
.region-sumeru { background-image: radial-gradient(circle at 92% 10%, rgba(117,232,174,.18), transparent 44%), linear-gradient(145deg, #1c3c3b, #121f2b 75%); }
.region-fontaine { background-image: radial-gradient(circle at 92% 10%, rgba(117,202,255,.2), transparent 44%), linear-gradient(145deg, #1d3650, #141d30 75%); }
.region-natlan { background-image: radial-gradient(circle at 92% 10%, rgba(255,116,86,.2), transparent 44%), linear-gradient(145deg, #4b2a2b, #211a28 75%); }
.region-nod-krai { background-image: radial-gradient(circle at 92% 10%, rgba(173,201,255,.2), transparent 44%), linear-gradient(145deg, #2b344b, #151c2b 75%); }
.region-snezhnaya { background-image: radial-gradient(circle at 92% 10%, rgba(197,224,255,.2), transparent 44%), linear-gradient(145deg, #26364a, #151c2b 75%); }
.subregion-list span { background: rgba(7,12,25,.33); border-color: rgba(181,196,228,.28); }
.task-commission { border-radius: 16px 16px 16px 3px; }
.task-commission:hover { transform: translateY(-2px); border-color: rgba(230,199,127,.42); }
.auth-card, .form-card { background: linear-gradient(145deg, rgba(30,39,63,.94), rgba(15,21,37,.94)); }
.auth-card h2, .form-card h1 { font-family: Cinzel, Manrope, sans-serif; }
input, textarea, select { background: rgba(8,14,27,.7); border-color: rgba(157,178,219,.3); }
.toast { background: #1c2841; border-color: rgba(230,199,127,.45); }
.loading-state .loader { border-color: #35466b; border-top-color: var(--gold); box-shadow: 0 0 20px rgba(230,199,127,.15); }
.empty-state { background: rgba(17,24,42,.35); border-color: rgba(230,199,127,.28); }
@media (max-width:760px) {
  .app-shell { padding: 0 19px; }
  .topbar { height: 78px; }
  .brand-copy small { display: none; }
  .page-heading::after { right: 4%; top: -15px; font-size: 55px; }
  .main-content { padding-top: 39px; }
}
