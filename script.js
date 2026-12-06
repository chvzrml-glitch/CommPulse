import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const appRoot = document.querySelector("#app");
const headerActions = document.querySelector("#header-actions");
const toastEl = document.querySelector("#toast");
const configReady = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.apiKey !== "PASTE_YOUR_API_KEY" &&
  firebaseConfig.projectId !== "YOUR_PROJECT_ID"
);

const REGIONS = [
  { name: "Mondstadt", slug: "mondstadt", symbol: "✦", subs: ["Dragonspine", "Dornman Port"] },
  { name: "Liyue", slug: "liyue", symbol: "◈", subs: ["The Chasm · Underground Mines", "Chenyu Vale"] },
  { name: "Inazuma", slug: "inazuma", symbol: "◒", subs: ["Enkanomiya"] },
  { name: "Sumeru", slug: "sumeru", symbol: "✺", subs: [] },
  { name: "Fontaine", slug: "fontaine", symbol: "◇", subs: ["Sea of Bygone Eras"] },
  { name: "Natlan", slug: "natlan", symbol: "⌁", subs: ["Ancient Sacred Mountain"] },
  { name: "Nod-Krai", slug: "nod-krai", symbol: "☾", subs: ["Temple of Space", "Frost Moon"] },
  { name: "Snezhnaya", slug: "snezhnaya", symbol: "❄", subs: [] }
];

let auth;
let db;
let currentUser = null;
let allCommissions = [];
let activeCommission = null;
let toastTimer;

function toast(message, type = "") {
  toastEl.textContent = message;
  toastEl.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toastEl.className = "toast"; }, 3200);
}

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function money(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
}

function fmtDate(value) {
  if (!value) return "—";
  const date = value.toDate ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

function timestamp(item) {
  return item.updatedAt?.toMillis?.() || item.createdAt?.toMillis?.() || 0;
}

function regionBySlug(slug) {
  return REGIONS.find(region => region.slug === slug);
}

function getAmount(item) {
  return Number(item.amount ?? item.totalAmount ?? 0) || 0;
}

function isDone(item) {
  return Boolean(
    item.done ??
    (Array.isArray(item.quests) &&
      item.quests.length > 0 &&
      item.quests.every(quest => quest.status === "Completed"))
  );
}

function isPaid(item) {
  return Boolean(item.paid ?? (Number(item.paidAmount) >= getAmount(item) && getAmount(item) > 0));
}

function totals(items = allCommissions) {
  return {
    toCollect: items.filter(item => !isPaid(item)).reduce((sum, item) => sum + getAmount(item), 0),
    collected: items.filter(isPaid).reduce((sum, item) => sum + getAmount(item), 0),
    finished: items.filter(isDone).length,
    active: items.filter(item => !isDone(item)).length,
    total: items.reduce((sum, item) => sum + getAmount(item), 0)
  };
}

function shareUrl() {
  const url = new URL(window.location.href);
  url.search = `?share=${encodeURIComponent(currentUser.uid)}`;
  url.hash = "";
  return url.toString();
}

function navigate(params = {}) {
  const url = new URL(window.location.href);
  url.search = new URLSearchParams(params).toString();
  url.hash = "";
  history.pushState({}, "", url);
  document.body.classList.remove("sidebar-open");
  route();
}

function syncNavigation() {
  const params = new URLSearchParams(location.search);
  let active = "home";
  if (params.get("view") === "collect") active = "collect";
  if (params.get("view") === "finished") active = "finished";
  document.querySelectorAll("[data-nav]").forEach(button => {
    button.classList.toggle("active", button.dataset.nav === active);
  });
}

function setHeader() {
  document.body.classList.toggle("is-public", !currentUser);
  syncNavigation();

  if (currentUser) {
    headerActions.innerHTML = `
      <span class="user-email">${esc(currentUser.email || "Admin")}</span>
      <button class="btn btn-quiet btn-small" id="logout-btn">Sign out</button>
    `;
    document.querySelector("#logout-btn").addEventListener("click", () => signOut(auth));
  } else {
    headerActions.innerHTML = `<span class="header-note">CLIENT VIEW · READ ONLY</span>`;
  }
}

function configScreen() {
  setHeader();
  appRoot.innerHTML = `
    <section class="welcome-card">
      <div class="eyebrow">SETUP REQUIRED</div>
      <h1>Your commission workspace<br><span>starts here.</span></h1>
      <p>Connect this tracker to your Firebase project to enable admin login, cloud saving, and read-only client share links.</p>
      <div class="setup-steps">
        <div><b>01</b><span>Create a Firebase project</span></div>
        <div><b>02</b><span>Enable Email/Password Authentication and Firestore</span></div>
        <div><b>03</b><span>Paste your web config into <code>firebase-config.js</code></span></div>
      </div>
      <p class="muted small">Publish the Firestore security rules before sharing client links.</p>
    </section>
  `;
}

function authScreen() {
  setHeader();
  appRoot.innerHTML = `
    <section class="auth-layout">
      <div class="intro-panel">
        <div class="eyebrow">YOUR WORK, CLEARLY TRACKED</div>
        <h1>Every commission.<br><span>Every payment.</span></h1>
        <p>A calm place to organize Genshin regions, track finished work, and keep clients updated.</p>
        <div class="mini-stat-row">
          <div><strong>01</strong><small>Track commissions</small></div>
          <div><strong>02</strong><small>Mark as done</small></div>
          <div><strong>03</strong><small>Track payments</small></div>
        </div>
      </div>
      <div class="auth-card">
        <div class="eyebrow">ADMIN WORKSPACE</div>
        <h2 id="auth-title">Welcome back</h2>
        <p class="muted" id="auth-subtitle">Sign in to manage your commissions.</p>
        <form id="auth-form">
          <label>Email address<input id="email" type="email" autocomplete="email" placeholder="you@example.com" required></label>
          <label>Password<input id="password" type="password" autocomplete="current-password" minlength="6" placeholder="At least 6 characters" required></label>
          <button class="btn btn-primary full" id="auth-submit">Sign in</button>
        </form>
        <p class="auth-switch"><span id="switch-copy">New here?</span> <button class="text-button" id="auth-switch">Create an account</button></p>
        <p class="tiny muted">Clients do not need an account. They can only view a commission through its share link.</p>
      </div>
    </section>
  `;

  let creating = false;
  const title = document.querySelector("#auth-title");
  const subtitle = document.querySelector("#auth-subtitle");
  const submit = document.querySelector("#auth-submit");
  const switchCopy = document.querySelector("#switch-copy");
  const switchButton = document.querySelector("#auth-switch");

  switchButton.addEventListener("click", () => {
    creating = !creating;
    title.textContent = creating ? "Create your account" : "Welcome back";
    subtitle.textContent = creating ? "Set up your private admin workspace." : "Sign in to manage your commissions.";
    submit.textContent = creating ? "Create account" : "Sign in";
    switchCopy.textContent = creating ? "Already registered?" : "New here?";
    switchButton.textContent = creating ? "Sign in" : "Create an account";
  });

  document.querySelector("#auth-form").addEventListener("submit", async event => {
    event.preventDefault();
    submit.disabled = true;
    try {
      const email = document.querySelector("#email").value.trim();
      const password = document.querySelector("#password").value;
      if (creating) await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      toast(authError(error), "error");
      submit.disabled = false;
    }
  });
}

function authError(error) {
  const code = error?.code || "";
  const messages = {
    "auth/email-already-in-use": "That email already has an account. Try signing in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Use a stronger password with at least 6 characters.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "permission-denied": "Permission denied. Check your published Firestore rules."
  };
  return messages[code] || error?.message || "Something went wrong.";
}

async function loadCommissions() {
  const snap = await getDocs(query(collection(db, "commissions"), where("ownerUid", "==", currentUser.uid)));
  const docs = snap.docs;

  // Existing records stay visible in the share-all portfolio, matching the original behavior.
  await Promise.all(
    docs
      .filter(item => item.data().isPublic !== true)
      .map(item => updateDoc(item.ref, { isPublic: true }))
  );

  allCommissions = docs
    .map(item => ({ id: item.id, ...item.data(), isPublic: true }))
    .sort((a, b) => timestamp(b) - timestamp(a));
}

function regionCard(region) {
  const items = allCommissions.filter(item => item.region === region.slug);
  const finished = items.filter(isDone).length;
  const active = items.length - finished;
  return `
    <button class="region-card" data-region="${region.slug}">
      <span class="region-index">${String(REGIONS.indexOf(region) + 1).padStart(2, "0")} · ${region.symbol}</span>
      <span class="region-name">${esc(region.name)}</span>
      <span class="region-count">${active} active · ${finished} finished</span>
      ${region.subs.length
        ? `<span class="subregion-list">${region.subs.map(sub => `<span>${esc(sub)}</span>`).join("")}</span>`
        : `<span class="subregion-list muted-sub">Explore the region</span>`}
      <span class="region-arrow">↗</span>
    </button>
  `;
}

function recentHistory(items) {
  if (!items.length) return `<p class="side-empty">Finished commissions will appear here when you mark work as done.</p>`;
  return `<div class="recent-list">${items.slice(0, 4).map(item => `
    <div class="recent-item">
      <span class="recent-dot">✓</span>
      <div class="recent-info"><strong>${esc(item.title || "Untitled commission")}</strong><small>${esc(regionBySlug(item.region)?.name || "Older record")} · ${fmtDate(item.updatedAt)}</small></div>
      <span class="recent-amount">${money(getAmount(item))}</span>
    </div>
  `).join("")}</div>`;
}

async function dashboard() {
  setHeader();
  appRoot.innerHTML = `<div class="loading-state"><div class="loader"></div><p>Loading your commissions...</p></div>`;

  try {
    await loadCommissions();
    const totalsNow = totals();
    const finished = allCommissions.filter(isDone).sort((a, b) => timestamp(b) - timestamp(a));
    const paidPercent = totalsNow.total > 0 ? Math.round((totalsNow.collected / totalsNow.total) * 100) : 0;

    appRoot.innerHTML = `
      <section class="dashboard-page">
        <div class="page-heading">
          <div>
            <div class="eyebrow">OVERVIEW</div>
            <h1>Admin Dashboard</h1>
            <p class="muted">A focused view of your commissions, regions, and payments.</p>
          </div>
          <div class="dashboard-actions">
            <button class="btn btn-secondary" id="share-all">↗ Share portfolio</button>
            <button class="btn btn-primary" id="new-commission">＋ New commission</button>
          </div>
        </div>

        <section class="dashboard-overview">
          <button class="overview-card balance-card" id="to-collect-card">
            <span class="overview-icon">₱</span><span class="overview-label">TO COLLECT</span>
            <strong>${money(totalsNow.toCollect)}</strong><small>${totalsNow.active} active commission${totalsNow.active === 1 ? "" : "s"}</small>
          </button>
          <button class="overview-card collected-card" id="collected-card">
            <span class="overview-icon">✓</span><span class="overview-label">COLLECTED</span>
            <strong>${money(totalsNow.collected)}</strong><small>${paidPercent}% of recorded commission value</small>
          </button>
          <button class="overview-card finished-card" id="finished-card">
            <span class="overview-icon">✦</span><span class="overview-label">FINISHED HISTORY</span>
            <strong>${totalsNow.finished}</strong><small>Completed commission${totalsNow.finished === 1 ? "" : "s"} in your records</small>
          </button>
        </section>

        <div class="dashboard-layout">
          <section>
            <div class="section-heading"><div><div class="eyebrow">YOUR WORLD</div><h2>Explore regions</h2><p class="muted">Choose a region to see its active and completed work.</p></div></div>
            <div class="region-grid">${REGIONS.map(regionCard).join("")}</div>
          </section>

          <aside class="dashboard-side-column">
            <section class="side-panel">
              <div class="side-panel-heading"><div><div class="eyebrow">RECENT</div><h3>Finished history</h3></div><button class="side-link text-button" id="recent-view-all">View all</button></div>
              ${recentHistory(finished)}
            </section>
            <section class="side-panel balance-panel">
              <div class="balance-label">CLIENT BALANCE</div>
              <div class="balance-amount">${money(totalsNow.toCollect)}</div>
              <p class="balance-copy">Outstanding across all shared commissions.</p>
              <div class="balance-progress"><span style="width:${Math.min(100, paidPercent)}%"></span></div>
              <div class="balance-meta"><span>Paid ${money(totalsNow.collected)}</span><span>${paidPercent}% collected</span></div>
              <button class="btn btn-secondary" id="share-all-side">Copy client link ↗</button>
            </section>
          </aside>
        </div>
      </section>
    `;

    document.querySelector("#new-commission").addEventListener("click", newCommissionForm);
    document.querySelector("#share-all").addEventListener("click", copyShare);
    document.querySelector("#share-all-side").addEventListener("click", copyShare);
    document.querySelector("#to-collect-card").addEventListener("click", () => navigate({ view: "collect" }));
    document.querySelector("#collected-card").addEventListener("click", () => navigate({ view: "collect" }));
    document.querySelector("#finished-card").addEventListener("click", () => navigate({ view: "finished" }));
    document.querySelector("#recent-view-all").addEventListener("click", () => navigate({ view: "finished" }));
    document.querySelectorAll("[data-region]").forEach(button => button.addEventListener("click", () => navigate({ region: button.dataset.region })));
  } catch (error) {
    appRoot.innerHTML = `<div class="empty-state"><h3>Could not load commissions</h3><p>${esc(authError(error))}</p></div>`;
  }
}

function newCommissionForm() {
  setHeader();
  const params = new URLSearchParams(location.search);
  let selectedRegion = params.get("region") || "";

  appRoot.innerHTML = `
    <section class="region-page">
      <button class="back-button" id="cancel-commission">← Back</button>
      <div class="page-heading"><div><div class="eyebrow">NEW WORK</div><h1>New commission</h1><p class="muted">Add a commission to your workspace.</p></div></div>
      <form id="commission-form" class="commission-form">
        <div class="form-section"><label class="form-label">Select region</label><div class="region-picker-grid">
          ${REGIONS.map(region => `<button type="button" class="region-choice ${selectedRegion === region.slug ? "selected" : ""}" data-region-choice="${region.slug}">${esc(region.name)}</button>`).join("")}
        </div><input type="hidden" id="commission-region" value="${esc(selectedRegion)}" required></div>
        <div class="form-section" id="subregion-section"><label class="form-label" for="commission-subregion">Subregion / Special Area</label><select id="commission-subregion"><option value="">Main region / No specific area</option></select></div>
        <div class="form-section"><label class="form-label" for="commission-title">Commission title</label><input id="commission-title" type="text" placeholder="Enter commission title" maxlength="100" required></div>
        <div class="form-section"><label class="form-label" for="commission-amount">Commission amount (PHP)</label><input id="commission-amount" type="number" placeholder="0.00" min="0.01" step="0.01" required></div>
        <div class="form-actions"><button type="button" class="btn btn-secondary" id="cancel-form">Cancel</button><button type="submit" class="btn btn-primary" id="save-commission">Save commission</button></div>
      </form>
    </section>
  `;

  const regionInput = document.querySelector("#commission-region");
  const subregionSelect = document.querySelector("#commission-subregion");
  const subregionSection = document.querySelector("#subregion-section");

  function updateSubregions() {
    const region = regionBySlug(selectedRegion);
    subregionSelect.innerHTML = `<option value="">Main region / No specific area</option>${(region?.subs || []).map(sub => `<option value="${esc(sub)}">${esc(sub)}</option>`).join("")}`;
    subregionSection.hidden = !region?.subs.length;
  }

  function returnBack() { navigate(params.get("region") ? { region: params.get("region") } : {}); }

  document.querySelectorAll("[data-region-choice]").forEach(button => button.addEventListener("click", () => {
    selectedRegion = button.dataset.regionChoice;
    regionInput.value = selectedRegion;
    document.querySelectorAll("[data-region-choice]").forEach(item => item.classList.toggle("selected", item.dataset.regionChoice === selectedRegion));
    updateSubregions();
  }));
  document.querySelector("#cancel-commission").addEventListener("click", returnBack);
  document.querySelector("#cancel-form").addEventListener("click", returnBack);
  updateSubregions();

  document.querySelector("#commission-form").addEventListener("submit", async event => {
    event.preventDefault();
    const title = document.querySelector("#commission-title").value.trim();
    const amount = Number(document.querySelector("#commission-amount").value);
    const subregion = subregionSelect.value;
    if (!selectedRegion) return toast("Please select a region.", "error");
    if (!title || !Number.isFinite(amount) || amount <= 0) return toast("Please enter a valid title and amount.", "error");

    const saveButton = document.querySelector("#save-commission");
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";
    try {
      await addDoc(collection(db, "commissions"), {
        ownerUid: currentUser.uid,
        region: selectedRegion,
        subregion,
        title,
        amount,
        done: false,
        paid: false,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      toast("Commission added successfully!");
      navigate(params.get("region") ? { region: selectedRegion } : {});
    } catch (error) {
      toast(authError(error), "error");
      saveButton.disabled = false;
      saveButton.textContent = "Save commission";
    }
  });
}

function commissionCard(item, index, client = false, allowRemove = false) {
  const done = isDone(item);
  const paid = isPaid(item);
  const region = regionBySlug(item.region);
  return `
    <article class="task-commission ${done ? "is-finished" : ""}">
      <div class="task-card-top"><span class="task-number">${String(index + 1).padStart(2, "0")}</span><span class="task-region">${esc(region?.name || "Older record")}</span></div>
      <h3>${esc(item.title || "Untitled commission")}</h3>
      <strong class="task-amount">${money(getAmount(item))}</strong>
      <div class="task-status-row"><span class="status-pill ${done ? "completed" : "pending"}">${done ? "Finished" : "In progress"}</span><span class="status-pill ${paid ? "completed" : "pending"}">${paid ? "Paid" : "Unpaid"}</span></div>
      ${client ? "" : `<div class="task-controls"><label class="toggle-check"><input type="checkbox" class="done-check" data-id="${item.id}" ${done ? "checked" : ""}><span class="fake-check"></span><span>Done</span></label><label class="toggle-check"><input type="checkbox" class="paid-check" data-id="${item.id}" ${paid ? "checked" : ""}><span class="fake-check"></span><span>Paid</span></label>${allowRemove ? `<button class="remove-finished" data-remove="${item.id}">Remove</button>` : ""}</div>`}
    </article>
  `;
}

async function regionPage(slug) {
  const region = regionBySlug(slug);
  if (!region) return navigate({});
  setHeader();
  await loadCommissions();
  const items = allCommissions.filter(item => item.region === slug);
  const active = items.filter(item => !isDone(item));
  const finished = items.filter(isDone);
  const due = items.filter(item => !isPaid(item)).reduce((sum, item) => sum + getAmount(item), 0);
  const collected = items.filter(isPaid).reduce((sum, item) => sum + getAmount(item), 0);

  appRoot.innerHTML = `
    <section class="region-page">
      <button class="back-button" id="back-dashboard">← All regions</button>
      <div class="page-heading"><div><div class="eyebrow">REGION COMMISSIONS</div><h1>${esc(region.name)}</h1><p class="muted">${region.subs.length ? region.subs.map(esc).join(" · ") : "All commissions assigned to this region."}</p></div><button class="btn btn-primary" id="new-commission">＋ New commission</button></div>
      <div class="region-totals"><div><small>ACTIVE</small><strong>${active.length}</strong></div><div><small>TO COLLECT</small><strong>${money(due)}</strong></div><div><small>COLLECTED</small><strong>${money(collected)}</strong></div></div>
      <div class="section-heading"><div><div class="eyebrow">CURRENT WORK</div><h2>Commissions <span class="count">${active.length}</span></h2></div></div>
      <div class="commission-grid">${active.length ? active.map((item, index) => commissionCard(item, index)).join("") : `<div class="empty-state"><div class="empty-icon">✦</div><h3>No active commissions here</h3><p>Add a commission for ${esc(region.name)} to see it here.</p></div>`}</div>
      <div class="section-heading" style="margin-top:38px"><div><div class="eyebrow">COMPLETED WORK</div><h2>Finished History <span class="count">${finished.length}</span></h2></div></div>
      <div class="commission-grid">${finished.length ? finished.map((item, index) => commissionCard(item, index)).join("") : `<div class="empty-state compact"><p>Finished commissions will appear here when you tick Done.</p></div>`}</div>
    </section>
  `;
  document.querySelector("#back-dashboard").addEventListener("click", () => navigate({}));
  document.querySelector("#new-commission").addEventListener("click", newCommissionForm);
  wireCommissionControls();
}

async function toCollectPage() {
  setHeader();
  await loadCommissions();
  const items = allCommissions.filter(item => !isPaid(item));
  const due = items.reduce((sum, item) => sum + getAmount(item), 0);

  appRoot.innerHTML = `
    <section class="region-page">
      <button class="back-button" id="back-dashboard">← Dashboard</button>
      <div class="eyebrow">OUTSTANDING PAYMENTS</div><h1>To Collect</h1><p class="muted">View unpaid commissions and share your complete commission report with clients.</p>
      <div class="region-totals"><div><small>COMMISSIONS</small><strong>${items.length}</strong></div><div><small>TOTAL TO COLLECT</small><strong>${money(due)}</strong></div><div><small>COLLECTED</small><strong>${money(totals().collected)}</strong></div></div>
      <div class="task-controls"><button class="share-mini" id="share-all">Share all commissions ↗</button></div>
      <div class="commission-grid">${items.length ? items.map((item, index) => commissionCard(item, index)).join("") : `<div class="empty-state"><h3>Nothing to collect</h3><p>All commissions are marked as paid.</p></div>`}</div>
    </section>
  `;
  document.querySelector("#back-dashboard").addEventListener("click", () => navigate({}));
  document.querySelector("#share-all").addEventListener("click", copyShare);
  wireCommissionControls();
}

async function finishedHistoryPage() {
  setHeader();
  await loadCommissions();
  const items = allCommissions.filter(isDone);
  const totalsNow = totals();

  appRoot.innerHTML = `
    <section class="region-page">
      <button class="back-button" id="back-dashboard">← Dashboard</button>
      <div class="eyebrow">COMPLETED WORK</div><h1>Finished History</h1><p class="muted">Your completed commission records.</p>
      <div class="region-totals"><div><small>FINISHED</small><strong>${items.length}</strong></div><div><small>TO COLLECT</small><strong>${money(totalsNow.toCollect)}</strong></div><div><small>COLLECTED</small><strong>${money(totalsNow.collected)}</strong></div></div>
      <div class="history-grid">${items.length ? items.map((item, index) => commissionCard(item, index, false, true)).join("") : `<div class="empty-state"><h3>No finished commissions yet</h3><p>Completed commissions will appear here.</p></div>`}</div>
    </section>
  `;
  document.querySelector("#back-dashboard").addEventListener("click", () => navigate({}));
  wireCommissionControls();
  document.querySelectorAll("[data-remove]").forEach(button => button.addEventListener("click", () => removeFinished(button.dataset.remove)));
}

async function removeFinished(id) {
  if (!confirm("Remove this commission from Finished History? This permanently deletes this commission record.")) return;
  try {
    await deleteDoc(doc(db, "commissions", id));
    toast("Finished commission removed.");
    await finishedHistoryPage();
  } catch (error) {
    toast(authError(error), "error");
  }
}

async function copyShare() {
  if (!currentUser) return toast("Please sign in first.", "error");
  const link = shareUrl();
  try {
    await navigator.clipboard.writeText(link);
    toast("Client portfolio link copied!");
  } catch {
    window.prompt("Copy your commission portfolio link:", link);
  }
}

function wireCommissionControls() {
  document.querySelectorAll(".done-check").forEach(element => element.addEventListener("change", () => setCommissionFlag(element.dataset.id, "done", element.checked)));
  document.querySelectorAll(".paid-check").forEach(element => element.addEventListener("change", () => setCommissionFlag(element.dataset.id, "paid", element.checked)));
}

async function setCommissionFlag(id, field, value) {
  try {
    await updateDoc(doc(db, "commissions", id), { [field]: value, updatedAt: serverTimestamp() });
    toast(field === "done" ? (value ? "Moved to Finished History." : "Moved back to active commissions.") : (value ? "Marked as paid." : "Marked as unpaid."));
    const params = new URLSearchParams(location.search);
    if (params.get("view") === "finished") await finishedHistoryPage();
    else if (params.get("view") === "collect") await toCollectPage();
    else if (params.get("region")) await regionPage(params.get("region"));
    else await dashboard();
  } catch (error) {
    toast(authError(error), "error");
  }
}

async function getCommission(id) {
  const snap = await getDoc(doc(db, "commissions", id));
  if (!snap.exists()) throw new Error("This client link is invalid or the commission no longer exists.");
  return { id: snap.id, ...snap.data() };
}

async function clientView(id) {
  currentUser = null;
  setHeader();
  appRoot.innerHTML = `<div class="loading-state"><div class="loader"></div><p>Loading read-only commission...</p></div>`;
  try {
    const item = await getCommission(id);
    if (!item.isPublic) throw new Error("This client link has been disabled by the account owner.");
    const region = regionBySlug(item.region);
    appRoot.innerHTML = `
      <section class="client-page">
        <div class="client-label"><span class="live-dot"></span> CLIENT COMMISSION VIEW <span class="report-date">UPDATED ${fmtDate(item.updatedAt).toUpperCase()}</span></div>
        <div class="client-title"><div class="eyebrow">COMMPULSE · READ ONLY</div><h1>${esc(item.title || "Untitled commission")}</h1><p class="muted">${esc(region?.name || "Commission")} · ${money(getAmount(item))}</p></div>
        <div class="client-stats"><div><small>REGION</small><strong>${esc(region?.name || "—")}</strong></div><div><small>WORK STATUS</small><strong class="${isDone(item) ? "green-text" : ""}">${isDone(item) ? "Finished" : "In progress"}</strong></div><div><small>PAYMENT STATUS</small><strong class="${isPaid(item) ? "green-text" : ""}">${isPaid(item) ? "Paid" : "Unpaid"}</strong></div></div>
        <div class="client-progress-card"><div class="eyebrow">COMMISSION SUMMARY</div><h2>${isDone(item) ? "Work completed" : "Work in progress"}</h2><p class="muted">${isPaid(item) ? "Payment has been received." : "Payment is still outstanding."}</p><div class="client-detail-row"><span>Commission total</span><strong>${money(getAmount(item))}</strong></div><div class="client-detail-row"><span>Work completed</span><strong>${isDone(item) ? "Yes" : "Not yet"}</strong></div></div>
        <div class="client-footer"><span>✦ commission.log</span><span>This page is view-only. Only the account owner can update commission details.</span></div>
      </section>
    `;
  } catch (error) {
    appRoot.innerHTML = `<section class="empty-state client-error"><div class="empty-icon">!</div><h2>Commission unavailable</h2><p>${esc(error.message)}</p><a class="text-button" href="${location.pathname}">Go to tracker</a></section>`;
  }
}

async function clientPortfolioView(ownerUid) {
  currentUser = null;
  setHeader();
  appRoot.innerHTML = `<div class="loading-state"><div class="loader"></div><p>Loading commission portfolio...</p></div>`;
  try {
    const snap = await getDocs(query(collection(db, "commissions"), where("ownerUid", "==", ownerUid), where("isPublic", "==", true)));
    const items = snap.docs.map(item => ({ id: item.id, ...item.data() })).sort((a, b) => timestamp(b) - timestamp(a));
    const outstanding = items.filter(item => !isPaid(item)).reduce((sum, item) => sum + getAmount(item), 0);
    const collected = items.filter(isPaid).reduce((sum, item) => sum + getAmount(item), 0);
    const finished = items.filter(isDone).length;

    appRoot.innerHTML = `
      <section class="client-page">
        <div class="client-label"><span class="live-dot"></span> CLIENT PORTFOLIO VIEW <span class="report-date">LIVE REPORT</span></div>
        <div class="client-title"><div class="eyebrow">COMMPULSE · COMMISSION REPORT</div><h1>Commission Portfolio</h1><p class="muted">All commissions, work progress, and payment records in one place.</p></div>
        <div class="portfolio-highlight"><div class="eyebrow">OUTSTANDING BALANCE</div><strong>${money(outstanding)}</strong><p>Remaining amount to be paid</p></div>
        <div class="client-stats portfolio-stats"><div><small>TOTAL COMMISSIONS</small><strong>${items.length}</strong></div><div><small>IN PROGRESS</small><strong>${items.length - finished}</strong></div><div><small>FINISHED</small><strong class="green-text">${finished}</strong></div><div><small>COLLECTED</small><strong>${money(collected)}</strong></div></div>
        <div class="portfolio-section-heading"><div class="eyebrow">FULL WORK RECORD</div><h2>All Commissions</h2><p class="muted">Every commission is listed below, including finished and unpaid work.</p></div>
        <div class="commission-grid">${items.length ? items.map((item, index) => commissionCard(item, index, true)).join("") : `<div class="empty-state"><h3>No commissions available</h3><p>There are currently no shared commission records.</p></div>`}</div>
        <div class="client-footer"><span>✦ commission.log</span><span>Read-only portfolio. Only the account owner can update records.</span></div>
      </section>
    `;
  } catch (error) {
    appRoot.innerHTML = `<section class="empty-state client-error"><div class="empty-icon">!</div><h2>Portfolio unavailable</h2><p>${esc(authError(error))}</p></section>`;
  }
}

async function route() {
  syncNavigation();
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const share = params.get("share");
  const region = params.get("region");
  const view = params.get("view");

  if (share) return clientPortfolioView(share);
  if (id) return clientView(id);
  if (!currentUser) return authScreen();
  if (region) return regionPage(region);
  if (view === "finished") return finishedHistoryPage();
  if (view === "collect") return toCollectPage();
  return dashboard();
}

function wireShell() {
  document.querySelectorAll("[data-nav]").forEach(button => button.addEventListener("click", () => {
    if (button.dataset.nav === "home") return navigate({});
    if (button.dataset.nav === "collect") return navigate({ view: "collect" });
    if (button.dataset.nav === "finished") return navigate({ view: "finished" });
    toast(button.dataset.nav === "settings" ? "Settings will be available soon." : "CommPulse keeps your work calm and organized.");
  }));

  const menu = document.querySelector("#mobile-menu");
  const scrim = document.querySelector("#sidebar-scrim");
  const toggleMenu = open => {
    document.body.classList.toggle("sidebar-open", open);
    menu.setAttribute("aria-expanded", String(open));
  };
  menu.addEventListener("click", () => toggleMenu(!document.body.classList.contains("sidebar-open")));
  scrim.addEventListener("click", () => toggleMenu(false));
}

wireShell();
window.addEventListener("popstate", route);

if (!configReady) {
  configScreen();
} else {
  const firebaseApp = initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);
  const params = new URLSearchParams(location.search);

  if (params.has("share")) clientPortfolioView(params.get("share"));
  else if (params.has("id")) clientView(params.get("id"));
  else onAuthStateChanged(auth, user => {
    currentUser = user;
    if (user) route();
    else authScreen();
  });
}
