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

const configReady =
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.apiKey !== "PASTE_YOUR_API_KEY" &&
  firebaseConfig.projectId !== "YOUR_PROJECT_ID";

const REGIONS = [
  { name: "Mondstadt", slug: "mondstadt", subs: ["Dragonspine", "Dornman Port"] },
  { name: "Liyue", slug: "liyue", subs: ["The Chasm · Underground Mines", "Chenyu Vale"] },
  { name: "Inazuma", slug: "inazuma", subs: ["Enkanomiya"] },
  { name: "Sumeru", slug: "sumeru", subs: [] },
  { name: "Fontaine", slug: "fontaine", subs: ["Sea of Bygone Eras"] },
  { name: "Natlan", slug: "natlan", subs: ["Ancient Sacred Mountain"] },
  { name: "Nod-Krai", slug: "nod-krai", subs: ["Temple of Space", "Frost Moon"] },
  { name: "Snezhnaya", slug: "snezhnaya", subs: [] }
];

let auth;
let db;
let currentUser = null;
let allCommissions = [];
let activeCommission = null;
let toastTimer;

function toast(message, type = "") {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.className = `toast show ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.className = "toast";
  }, 3000);
}

function esc(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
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
    : date.toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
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
  return Boolean(
    item.paid ??
    (Number(item.paidAmount) >= getAmount(item) && getAmount(item) > 0)
  );
}

function shareUrl(id) {
  const url = new URL(window.location.href);
  url.search = `?id=${encodeURIComponent(id)}`;
  url.hash = "";
  return url.toString();
}

function unpaidShareUrl(items = allCommissions.filter(item => isDone(item) && !isPaid(item))) {
  const url = new URL(window.location.href);
  url.search = new URLSearchParams({
    collection: "unpaid",
    owner: currentUser?.uid || "",
    ids: items.map(item => item.id).join(",")
  }).toString();
  url.hash = "";
  return url.toString();
}

function navigate(params = {}) {
  const url = new URL(window.location.href);
  url.search = new URLSearchParams(params).toString();
  history.pushState({}, "", url);
  route();
}

function setHeader() {
  if (!headerActions) return;

  if (currentUser) {
    headerActions.innerHTML = `
      <span class="user-email">${esc(currentUser.email || "Admin")}</span>
      <button class="btn btn-quiet btn-small" id="logout-btn">Sign out</button>
    `;

    document.querySelector("#logout-btn")?.addEventListener("click", () => signOut(auth));
  } else {
    headerActions.innerHTML = `<span class="header-note">CLIENT VIEW · READ ONLY</span>`;
  }
}

function configScreen() {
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
      <p class="muted small">Publish the Firestore security rules included with this update before sharing client links.</p>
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
        <p>A simple place to organize Genshin regions, track finished work, and keep clients updated.</p>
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
          <label>Email address
            <input id="email" type="email" autocomplete="email" placeholder="you@example.com" required>
          </label>
          <label>Password
            <input id="password" type="password" autocomplete="current-password" minlength="6" placeholder="At least 6 characters" required>
          </label>
          <button class="btn btn-primary full" id="auth-submit">Sign in</button>
        </form>

        <p class="auth-switch">
          <span id="switch-copy">New here?</span>
          <button class="text-button" id="auth-switch">Create an account</button>
        </p>
        <p class="tiny muted">Clients do not need an account. They can only view a commission through its share link.</p>
      </div>
    </section>
  `;

  let creating = false;
  const title = document.querySelector("#auth-title");
  const subtitle = document.querySelector("#auth-subtitle");
  const submit = document.querySelector("#auth-submit");
  const switchCopy = document.querySelector("#switch-copy");
  const switchBtn = document.querySelector("#auth-switch");

  switchBtn.addEventListener("click", () => {
    creating = !creating;
    title.textContent = creating ? "Create your account" : "Welcome back";
    subtitle.textContent = creating
      ? "Set up your private admin workspace."
      : "Sign in to manage your commissions.";
    submit.textContent = creating ? "Create account" : "Sign in";
    switchCopy.textContent = creating ? "Already registered?" : "New here?";
    switchBtn.textContent = creating ? "Sign in" : "Create an account";
  });

  document.querySelector("#auth-form").addEventListener("submit", async event => {
    event.preventDefault();
    submit.disabled = true;

    try {
      const email = document.querySelector("#email").value.trim();
      const password = document.querySelector("#password").value;

      if (creating) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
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

  return messages[code] || error.message || "Something went wrong.";
}

async function loadCommissions() {
  const commissionsQuery = query(
    collection(db, "commissions"),
    where("ownerUid", "==", currentUser.uid)
  );

  const snapshot = await getDocs(commissionsQuery);

  allCommissions = snapshot.docs
    .map(document => ({ id: document.id, ...document.data() }))
    .sort((a, b) =>
      (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0)
    );
}

function totals(items = allCommissions) {
  return {
    toCollect: items
      .filter(item => isDone(item) && !isPaid(item))
      .reduce((sum, item) => sum + getAmount(item), 0),
    collected: items
      .filter(isPaid)
      .reduce((sum, item) => sum + getAmount(item), 0),
    finished: items.filter(isDone).length,
    active: items.filter(item => !isDone(item)).length
  };
}

function regionCard(region) {
  const items = allCommissions.filter(item => item.region === region.slug);
  const finished = items.filter(isDone).length;
  const pending = items.filter(item => !isDone(item)).length;
  const amount = items.reduce((sum, item) => sum + getAmount(item), 0);

  return `
    <button class="region-card region-${region.slug}" data-region="${region.slug}">
      <span class="region-index">${String(REGIONS.indexOf(region) + 1).padStart(2, "0")}</span>
      <span class="region-glyph">${region.slug === "mondstadt" ? "✧" : region.slug === "liyue" ? "◇" : region.slug === "inazuma" ? "♢" : region.slug === "sumeru" ? "❧" : region.slug === "fontaine" ? "♎" : region.slug === "natlan" ? "◈" : "❄"}</span>
      <span class="region-name">${esc(region.name)}</span>
      <span class="region-count">${pending} quest${pending === 1 ? "" : "s"} · ${money(amount)}</span>
      ${
        region.subs.length
          ? `<span class="subregion-list">${region.subs.map(sub => `<span>${esc(sub)}</span>`).join("")}</span>`
          : `<span class="subregion-list muted-sub">Explore the region</span>`
      }
      <span class="region-arrow">↗</span>
    </button>
  `;
}

async function dashboard() {
  setHeader();

  appRoot.innerHTML = `
    <div class="loading-state">
      <div class="loader"></div>
      <p>Loading your commissions...</p>
    </div>
  `;

  try {
    await loadCommissions();
    const summary = totals();

    appRoot.innerHTML = `
      <section class="dashboard-screen">
        <aside class="side-rail">
          <div class="rail-brand"><span class="rail-star">✦</span><strong>CommPulse<span>✦</span></strong></div>
          <nav class="rail-nav" aria-label="Dashboard navigation">
            <button class="rail-link active"><span>⌂</span> Home</button>
            <button class="rail-link" id="rail-settings"><span>⚙</span> Settings</button>
            <button class="rail-link" id="rail-archive"><span>▣</span> Archive</button>
            <button class="rail-link" id="rail-about"><span>ⓘ</span> About</button>
          </nav>
          <div class="rail-caption">Track your<br><em>Genshin commissions</em><br>with ease!</div>
        </aside>

        <div class="dashboard-main">
          <section class="dashboard-hero">
            <div class="hero-compass">✧</div>
            <div>
              <div class="eyebrow">WELCOME, ADVENTURER</div>
              <h1>Admin Dashboard <span>✦</span></h1>
              <p>Manage quests, payments, and client updates</p>
            </div>
            <button class="btn btn-primary hero-new" id="new-commission">✦ &nbsp; New Commission</button>
          </section>

          <section class="dashboard-overview">
            <button class="overview-card history-card" id="finished-history">
              <span class="overview-icon">✓</span>
              <span><span class="overview-label">FINISHED HISTORY</span><strong>${summary.finished}</strong><small>Completed commissions</small></span>
              <b class="overview-arrow">›</b>
            </button>

            <button class="overview-card balance-card" id="to-collect">
              <span class="overview-icon">▣</span>
              <span><span class="overview-label">TO COLLECT</span><strong>${money(summary.toCollect)}</strong><small>Outstanding payments</small></span>
              <b class="overview-arrow">›</b>
            </button>
          </section>

          <div class="region-heading fantasy-heading"><span>✦</span><h2>Genshin Regions</h2><span>✦</span></div>
          <section class="region-grid">${REGIONS.map(regionCard).join("")}</section>
        </div>

        <aside class="dashboard-rail">
          <div class="paimon-orb">✦</div>
          <section class="side-panel">
            <div class="side-panel-heading"><span class="panel-icon">✓</span><h3>Finished History</h3><button id="rail-history">View All →</button></div>
            <div class="history-list">
              ${allCommissions.filter(isDone).slice(0, 5).map(item => `<div class="history-item"><span>✓</span><p>${esc(item.title || "Untitled commission")}<small>${esc(regionBySlug(item.region)?.name || "Commission")}</small></p><time>${fmtDate(item.updatedAt)}</time></div>`).join("") || `<p class="side-empty">No finished commissions yet.</p>`}
            </div>
          </section>
          <section class="side-panel balance-panel">
            <div class="side-panel-heading"><span class="panel-icon">▣</span><h3>Client Balance</h3><span class="need-pay">Need to Pay</span></div>
            <strong class="side-balance">${money(summary.toCollect)}</strong>
            <small>Total outstanding balance</small>
            <button class="btn btn-primary full" id="side-collect">▣ &nbsp; Share Unpaid Link</button>
          </section>
        </aside>
      </section>

      ${
        allCommissions.some(item => !item.region)
          ? `
            <section class="legacy-note">
              <strong>Older records preserved</strong>
              <p>Some commissions created before the region update do not have a region assigned. They are kept safely and shown below.</p>
              <div class="legacy-list">
                ${allCommissions
                  .filter(item => !item.region)
                  .map(item => `
                    <button class="legacy-item" data-id="${item.id}">
                      ${esc(item.title || "Older commission")} · ${money(getAmount(item))}
                    </button>
                  `).join("")}
              </div>
            </section>
          `
          : ""
      }
    `;

    document.querySelector("#new-commission")
      .addEventListener("click", newCommissionForm);

    document.querySelector("#finished-history")
      .addEventListener("click", () => navigate({ view: "finished" }));

    document.querySelector("#to-collect")
      .addEventListener("click", () => navigate({ view: "collect" }));

    document.querySelector("#rail-history")?.addEventListener("click", () => navigate({ view: "finished" }));
    document.querySelector("#side-collect")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(unpaidShareUrl());
        toast("Complete unpaid client link copied!");
      } catch {
        toast(unpaidShareUrl(), "error");
      }
    });
    document.querySelector("#rail-archive")?.addEventListener("click", () => navigate({ view: "finished" }));
    document.querySelector("#rail-settings")?.addEventListener("click", () => toast("Settings are coming soon."));
    document.querySelector("#rail-about")?.addEventListener("click", () => toast("CommPulse · your commission adventure ledger."));

    document.querySelectorAll(".region-card").forEach(button => {
      button.addEventListener("click", () => {
        navigate({ region: button.dataset.region });
      });
    });

    document.querySelectorAll(".legacy-item").forEach(button => {
      button.addEventListener("click", () => {
        openAdminCommission(button.dataset.id);
      });
    });
  } catch (error) {
    appRoot.innerHTML = `
      <div class="empty-state">
        <h3>Couldn't load commissions</h3>
        <p>${esc(authError(error))}</p>
      </div>
    `;
  }
}

function newCommissionForm() {
  appRoot.innerHTML = `
    <section class="narrow-page">
      <button class="back-button" id="back-dashboard">← Back to dashboard</button>
      <div class="eyebrow">NEW COMMISSION</div>
      <h1>Add a commission</h1>
      <p class="muted">Choose a region, classify the work, and enter its title and amount.</p>

      <form class="form-card" id="new-form">
        <fieldset class="region-picker-field compact-region-field">
          <legend>Select region</legend>
          <div class="region-picker-grid">
            ${REGIONS.map(region => `
              <label class="region-pick">
                <input type="radio" name="commission-region" value="${region.slug}" required>
                <span>${esc(region.name)}</span>
              </label>
            `).join("")}
          </div>
        </fieldset>

        <div class="commission-title-row">
          <label class="commission-type-field">
            Type
            <select id="commission-type" required>
              <option value="WORLD QUEST">WORLD QUEST</option>
              <option value="EXPLORATION">EXPLORATION</option>
              <option value="OTHERS">OTHERS</option>
            </select>
          </label>

          <label class="commission-name-field">
            Commission title
            <input id="commission-title" required maxlength="100" placeholder="Enter commission title">
          </label>
        </div>

        <label>How much? (₱)
          <input id="commission-amount" type="number" min="0" step="0.01" value="0" required>
        </label>

        <button class="btn btn-primary full">＋ Add commission</button>
      </form>
    </section>
  `;

  document.querySelector("#back-dashboard")
    .addEventListener("click", () => navigate({}));

  document.querySelector("#new-form").addEventListener("submit", async event => {
    event.preventDefault();

    const button = event.submitter;
    button.disabled = true;

    try {
      const region = document.querySelector('input[name="commission-region"]:checked')?.value;

      if (!region) {
        toast("Please choose a region.", "error");
        button.disabled = false;
        return;
      }

      const title = document.querySelector("#commission-title").value.trim();

      if (!title) {
        toast("Please enter a commission title.", "error");
        button.disabled = false;
        return;
      }

      const amount = Number(document.querySelector("#commission-amount").value);

      if (!Number.isFinite(amount) || amount < 0) {
        toast("Please enter a valid amount.", "error");
        button.disabled = false;
        return;
      }

      await addDoc(collection(db, "commissions"), {
        ownerUid: currentUser.uid,
        region,
        commissionType: document.querySelector("#commission-type").value,
        title,
        amount,
        done: false,
        paid: false,
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      toast("Commission added!");
      navigate({ region });
    } catch (error) {
      toast(authError(error), "error");
      button.disabled = false;
    }
  });
}

function commissionCard(item, index, client = false, allowRemove = false) {
  const done = isDone(item);
  const paid = isPaid(item);
  const amount = getAmount(item);
  const region = regionBySlug(item.region);

  return `
    <article class="task-commission ${done ? "is-finished" : ""}">
      <div class="task-card-top">
        <span class="task-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="task-region">${esc(region?.name || "Older record")}</span>
      </div>

      ${item.commissionType ? `<span class="commission-type-tag ${item.commissionType === "WORLD QUEST" ? "type-world-quest" : item.commissionType === "EXPLORATION" ? "type-exploration" : "type-other"}">${esc(item.commissionType)}</span>` : ""}
      <h3>${esc(item.title || "Untitled commission")}</h3>
      <strong class="task-amount">${money(amount)}</strong>

      <div class="task-status-row">
        <span class="status-pill ${done ? "completed" : "pending"}">${done ? "Finished" : "In progress"}</span>
        <span class="status-pill ${paid ? "completed" : "pending"}">${paid ? "Paid" : "Unpaid"}</span>
      </div>

      ${
        client
          ? ""
          : `
            <div class="task-controls">
              <label class="toggle-check">
                <input type="checkbox" class="done-check" data-id="${item.id}" ${done ? "checked" : ""}>
                <span class="fake-check"></span>
                <span>Done</span>
              </label>

              <label class="toggle-check">
                <input type="checkbox" class="paid-check" data-id="${item.id}" ${paid ? "checked" : ""}>
                <span class="fake-check"></span>
                <span>Paid</span>
              </label>

              ${allowRemove ? `<button class="remove-finished" data-remove="${item.id}">Remove</button>` : ""}
            </div>
          `
      }
    </article>
  `;
}

async function regionPage(slug) {
  const region = regionBySlug(slug);

  if (!region) {
    navigate({});
    return;
  }

  setHeader();

  try {
    await loadCommissions();

    const items = allCommissions.filter(item => item.region === slug);
    const active = items.filter(item => !isDone(item));
    const finished = items.filter(isDone);
    const due = items
      .filter(item => !isPaid(item))
      .reduce((sum, item) => sum + getAmount(item), 0);
    const collected = items
      .filter(isPaid)
      .reduce((sum, item) => sum + getAmount(item), 0);

    appRoot.innerHTML = `
      <section class="region-page">
        <button class="back-button" id="back-dashboard">← All regions</button>

        <div class="page-heading">
          <div>
            <div class="eyebrow">REGION COMMISSIONS</div>
            <h1>${esc(region.name)}</h1>
            <p class="muted">
              ${region.subs.length
                ? region.subs.map(esc).join(" · ")
                : "All commissions assigned to this region."}
            </p>
          </div>
          <button class="btn btn-primary" id="new-commission">＋ New commission</button>
        </div>

        <div class="region-totals">
          <div><small>ACTIVE</small><strong>${active.length}</strong></div>
          <div><small>TO COLLECT</small><strong>${money(due)}</strong></div>
          <div><small>COLLECTED</small><strong>${money(collected)}</strong></div>
        </div>

        <div class="section-heading">
          <div>
            <div class="eyebrow">CURRENT WORK</div>
            <h2>Commissions <span class="count">${active.length}</span></h2>
          </div>
        </div>

        <div class="commission-grid">
          ${
            active.length
              ? active.map((item, index) => commissionCard(item, index)).join("")
              : `
                <div class="empty-state">
                  <div class="empty-icon">✦</div>
                  <h3>No active commissions here</h3>
                  <p>Add a commission for ${esc(region.name)} to see it here.</p>
                </div>
              `
          }
        </div>

        <div class="section-heading">
          <div>
            <div class="eyebrow">COMPLETED WORK</div>
            <h2>Finished History <span class="count">${finished.length}</span></h2>
          </div>
        </div>

        <div class="commission-grid">
          ${
            finished.length
              ? finished.map((item, index) => commissionCard(item, index)).join("")
              : `<div class="empty-state compact"><p>Finished commissions will appear here when you tick Done.</p></div>`
          }
        </div>
      </section>
    `;

    document.querySelector("#back-dashboard")
      .addEventListener("click", () => navigate({}));

    document.querySelector("#new-commission")
      .addEventListener("click", newCommissionForm);

    wireCommissionControls();
  } catch (error) {
    appRoot.innerHTML = `
      <div class="empty-state">
        <h3>Couldn't load this region</h3>
        <p>${esc(authError(error))}</p>
      </div>
    `;
  }
}

function finishedHistoryPage() {
  setHeader();

  const items = allCommissions.filter(isDone);
  const summary = totals();

  appRoot.innerHTML = `
    <section class="region-page">
      <button class="back-button" id="back-dashboard">← Dashboard</button>
      <div class="eyebrow">COMPLETED WORK</div>
      <h1>Finished History</h1>
      <p class="muted">Every commission you've marked as Done.</p>

      <div class="region-totals">
        <div><small>FINISHED</small><strong>${items.length}</strong></div>
        <div><small>TO COLLECT</small><strong>${money(summary.toCollect)}</strong></div>
        <div><small>COLLECTED</small><strong>${money(summary.collected)}</strong></div>
      </div>

      <div class="commission-grid history-grid">
        ${
          items.length
            ? items.map((item, index) => `
                <div>
                  ${commissionCard(item, index)}
                  <div class="history-remove-wrap">
                    <button class="history-remove" data-remove="${item.id}">Remove from history</button>
                  </div>
                </div>
              `).join("")
            : `
              <div class="empty-state">
                <h3>No finished commissions yet</h3>
                <p>Tick Done on a commission to move it here.</p>
              </div>
            `
        }
      </div>
    </section>
  `;

  document.querySelector("#back-dashboard")
    .addEventListener("click", () => navigate({}));

  wireCommissionControls();
}

function toCollectPage() {
  setHeader();

  const items = allCommissions.filter(item => isDone(item) && !isPaid(item));
  const due = items.reduce((sum, item) => sum + getAmount(item), 0);

  appRoot.innerHTML = `
    <section class="region-page">
      <button class="back-button" id="back-dashboard">← Dashboard</button>
      <div class="eyebrow">PAYMENT OVERVIEW</div>
      <h1>To Collect</h1>
      <p class="muted">Share one read-only progress page with your client. It shows every commission that still has an unpaid balance.</p>

      <div class="region-totals">
        <div><small>OUTSTANDING</small><strong>${money(due)}</strong></div>
        <div><small>UNPAID COMMISSIONS</small><strong>${items.length}</strong></div>
      </div>

      <div class="share-all-panel">
        <div><div class="eyebrow">ONE CLIENT LINK · ${items.length} UNPAID COMMISSION${items.length === 1 ? "" : "S"}</div><h2>Share the complete balance</h2><p class="muted">Your client can see every unpaid commission, its region, work status, and amount from one read-only page.</p></div>
        <button class="btn btn-primary" id="share-unpaid">Copy client view ↗</button>
      </div>

      ${items.length ? `<div class="commission-grid collect-preview-grid">${items.map((item, index) => `
        <article class="task-commission"><div class="task-card-top"><span class="task-number">${String(index + 1).padStart(2, "0")}</span><span class="task-region">${esc(regionBySlug(item.region)?.name || "Older record")}</span></div><h3>${esc(item.title || "Untitled commission")}</h3><strong class="task-amount">${money(getAmount(item))}</strong><div class="task-status-row"><span class="status-pill ${isDone(item) ? "completed" : "pending"}">${isDone(item) ? "Finished" : "In progress"}</span><span class="status-pill pending">Unpaid</span></div></article>
      `).join("")}</div>` : `<div class="empty-state"><h3>Nothing to collect</h3><p>All commissions are marked as paid.</p></div>`}
    </section>
  `;

  document.querySelector("#back-dashboard")
    .addEventListener("click", () => navigate({}));

  document.querySelector("#share-unpaid")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(unpaidShareUrl());
      toast("Complete unpaid client link copied!");
    } catch {
      toast(unpaidShareUrl(), "error");
    }
  });
}

async function copyShare(id) {
  try {
    await navigator.clipboard.writeText(shareUrl(id));
    toast("Read-only client link copied!");
  } catch {
    toast(shareUrl(id), "error");
  }
}

/*
 * Attach event handlers to controls currently displayed on the page.
 * This function intentionally does NOT call itself.
 */
function wireCommissionControls() {
  document.querySelectorAll("[data-remove]").forEach(element => {
    element.addEventListener("click", () => {
      removeFinishedCommission(element.dataset.remove);
    });
  });

  document.querySelectorAll(".done-check").forEach(element => {
    element.addEventListener("change", () => {
      setCommissionFlag(element.dataset.id, "done", element.checked);
    });
  });

  document.querySelectorAll(".paid-check").forEach(element => {
    element.addEventListener("change", () => {
      setCommissionFlag(element.dataset.id, "paid", element.checked);
    });
  });
}

async function removeFinishedCommission(id) {
  const item = allCommissions.find(commission => commission.id === id);

  if (!item || !isDone(item)) {
    toast("Only finished commissions can be removed here.", "error");
    return;
  }

  if (!confirm(`Remove finished commission “${item.title || "Untitled"}”? This permanently deletes this record.`)) {
    return;
  }

  try {
    await deleteDoc(doc(db, "commissions", id));
    toast("Finished commission removed.");
    await loadCommissions();

    const params = new URLSearchParams(location.search);

    if (params.get("region")) {
      await regionPage(params.get("region"));
    } else {
      finishedHistoryPage();
    }
  } catch (error) {
    toast(authError(error), "error");
  }
}

async function setCommissionFlag(id, field, value) {
  try {
    await updateDoc(doc(db, "commissions", id), {
      [field]: value,
      updatedAt: serverTimestamp()
    });

    toast(
      field === "done"
        ? (value ? "Moved to Finished History." : "Moved back to active commissions.")
        : (value ? "Marked as paid." : "Marked as unpaid.")
    );

    const params = new URLSearchParams(location.search);

    if (params.get("view") === "finished") {
      await loadCommissions();
      finishedHistoryPage();
    } else if (params.get("region")) {
      await regionPage(params.get("region"));
    } else {
      await dashboard();
    }
  } catch (error) {
    toast(authError(error), "error");
  }
}

async function getCommission(id) {
  const snapshot = await getDoc(doc(db, "commissions", id));

  if (!snapshot.exists()) {
    throw new Error("This client link is invalid or the commission no longer exists.");
  }

  return {
    id: snapshot.id,
    ...snapshot.data()
  };
}

async function openAdminCommission(id) {
  try {
    activeCommission = await getCommission(id);

    if (activeCommission.ownerUid !== currentUser.uid) {
      throw new Error("You don't have permission to manage this commission.");
    }

    renderAdminCommission();
  } catch (error) {
    toast(authError(error), "error");
    dashboard();
  }
}

function renderAdminCommission() {
  const commission = activeCommission;

  appRoot.innerHTML = `
    <section class="detail-page">
      <button class="back-button" id="back-region">← Back to region</button>
      <div class="eyebrow">COMMISSION DETAILS</div>
      <h1>${esc(commission.title || "Untitled commission")}</h1>
      <p class="muted">${esc(regionBySlug(commission.region)?.name || "Older record")} · ${money(getAmount(commission))}</p>

      <div class="summary-grid three">
        <div class="summary-card"><small>WORK STATUS</small><strong>${isDone(commission) ? "Finished" : "In progress"}</strong></div>
        <div class="summary-card"><small>PAYMENT STATUS</small><strong>${isPaid(commission) ? "Paid" : "Unpaid"}</strong></div>
        <div class="summary-card"><small>AMOUNT</small><strong>${money(getAmount(commission))}</strong></div>
      </div>

      <div class="share-panel">
        <div>
          <div class="eyebrow">CLIENT VIEW LINK</div>
          <p>Clients can view this commission but cannot edit it.</p>
          <span class="share-url">${esc(shareUrl(commission.id))}</span>
        </div>
        <button class="btn btn-primary" id="copy-link">Copy link</button>
      </div>

      <div class="settings-panel">
        <div>
          <strong>Commission controls</strong>
          <p class="muted">Done and Paid are separate. Mark each when appropriate.</p>
        </div>
        <div class="detail-toggles">
          <label class="toggle-check">
            <input type="checkbox" id="detail-done" ${isDone(commission) ? "checked" : ""}>
            <span class="fake-check"></span><span>Done</span>
          </label>
          <label class="toggle-check">
            <input type="checkbox" id="detail-paid" ${isPaid(commission) ? "checked" : ""}>
            <span class="fake-check"></span><span>Paid</span>
          </label>
        </div>
      </div>

      <div class="danger-zone">
        <button class="text-button danger" id="delete-commission">Delete this commission</button>
      </div>
    </section>
  `;

  document.querySelector("#back-region").addEventListener("click", () => {
    commission.region
      ? navigate({ region: commission.region })
      : navigate({});
  });

  document.querySelector("#copy-link").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(commission.id));
      toast("Read-only client link copied!");
    } catch {
      toast("Copy the link shown on screen.", "error");
    }
  });

  document.querySelector("#detail-done")
    .addEventListener("change", event => setDetailFlag("done", event.target.checked));

  document.querySelector("#detail-paid")
    .addEventListener("change", event => setDetailFlag("paid", event.target.checked));

  document.querySelector("#delete-commission")
    .addEventListener("click", deleteCommission);
}

async function setDetailFlag(field, value) {
  try {
    await updateDoc(doc(db, "commissions", activeCommission.id), {
      [field]: value,
      updatedAt: serverTimestamp()
    });

    activeCommission[field] = value;

    toast(
      field === "done"
        ? (value ? "Marked as done." : "Moved back to active.")
        : (value ? "Marked as paid." : "Marked as unpaid.")
    );

    renderAdminCommission();
  } catch (error) {
    toast(authError(error), "error");
  }
}

async function deleteCommission() {
  if (!confirm("Permanently delete this commission?")) return;

  try {
    await deleteDoc(doc(db, "commissions", activeCommission.id));
    toast("Commission deleted.");
    navigate({});
  } catch (error) {
    toast(authError(error), "error");
  }
}

async function loadPublicUnpaid(ownerUid, ids = "") {
  const requestedIds = ids.split(",").map(id => id.trim()).filter(Boolean);

  if (requestedIds.length) {
    const items = await Promise.all(requestedIds.map(async id => {
      try {
        const item = await getCommission(id);
        return item.ownerUid === ownerUid && item.isPublic && !isPaid(item) ? item : null;
      } catch {
        return null;
      }
    }));

    return items.filter(Boolean);
  }

  // Backward-compatible fallback for links created before the ID-based link update.
  const publicQuery = query(collection(db, "commissions"), where("ownerUid", "==", ownerUid), where("isPublic", "==", true));
  const snapshot = await getDocs(publicQuery);
  return snapshot.docs.map(document => ({ id: document.id, ...document.data() })).filter(item => !isPaid(item));
}

async function clientUnpaidView(ownerUid, ids = "") {
  currentUser = null;
  setHeader();
  appRoot.innerHTML = `<div class="loading-state"><div class="loader"></div><p>Loading unpaid commissions...</p></div>`;

  try {
    const items = await loadPublicUnpaid(ownerUid, ids);
    const total = items.reduce((sum, item) => sum + getAmount(item), 0);
    appRoot.innerHTML = `
      <section class="client-page client-collection-page">
        <div class="client-label"><span class="live-dot"></span> CLIENT BALANCE VIEW <span class="report-date">READ ONLY</span></div>
        <div class="client-title"><div class="eyebrow">COMMPULSE · SHARED BALANCE</div><h1>Outstanding commissions</h1><p class="muted">Here is the complete list of finished commissions that still have an unpaid balance.</p></div>
        <div class="collection-total"><div><small>TOTAL OUTSTANDING</small><strong>${money(total)}</strong></div><span>${items.length} unpaid commission${items.length === 1 ? "" : "s"}</span></div>
        <div class="client-collection-list">${items.length ? items.map((item, index) => `<article class="client-collection-card"><span class="task-number">${String(index + 1).padStart(2, "0")}</span><div><h3>${esc(item.title || "Untitled commission")}</h3><p>${esc(regionBySlug(item.region)?.name || "Commission")} · ${isDone(item) ? "Finished" : "In progress"}</p></div><strong>${money(getAmount(item))}</strong></article>`).join("") : `<div class="empty-state"><h3>Nothing outstanding</h3><p>All commissions have been paid.</p></div>`}</div>
        <div class="client-footer"><span>✦ commission.log</span><span>This page is view-only. Only the account owner can update commission details.</span></div>
      </section>`;
  } catch (error) {
    appRoot.innerHTML = `<section class="empty-state client-error"><div class="empty-icon">!</div><h2>Balance unavailable</h2><p>${esc(error.message)}</p><a class="text-button" href="${location.pathname}">Go to tracker</a></section>`;
  }
}

async function clientView(id) {
  currentUser = null;
  setHeader();

  appRoot.innerHTML = `
    <div class="loading-state">
      <div class="loader"></div>
      <p>Loading read-only commission...</p>
    </div>
  `;

  try {
    const commission = await getCommission(id);

    if (!commission.isPublic) {
      throw new Error("This client link has been disabled by the account owner.");
    }

    const region = regionBySlug(commission.region);

    appRoot.innerHTML = `
      <section class="client-page">
        <div class="client-label">
          <span class="live-dot"></span>
          CLIENT COMMISSION VIEW
          <span class="report-date">UPDATED ${fmtDate(commission.updatedAt).toUpperCase()}</span>
        </div>

        <div class="client-title">
          <div class="eyebrow">COMMPULSE · READ ONLY</div>
          <h1>${esc(commission.title || "Untitled commission")}</h1>
          <p class="muted">${esc(region?.name || "Commission")} · ${money(getAmount(commission))}</p>
        </div>

        <div class="client-stats">
          <div><small>REGION</small><strong>${esc(region?.name || "—")}</strong></div>
          <div><small>WORK STATUS</small><strong class="${isDone(commission) ? "green-text" : ""}">${isDone(commission) ? "Finished" : "In progress"}</strong></div>
          <div><small>PAYMENT STATUS</small><strong class="${isPaid(commission) ? "green-text" : ""}">${isPaid(commission) ? "Paid" : "Unpaid"}</strong></div>
        </div>

        <div class="client-progress-card">
          <div class="eyebrow">COMMISSION SUMMARY</div>
          <h2>${isDone(commission) ? "Work completed" : "Work in progress"}</h2>
          <p class="muted">${isPaid(commission) ? "Payment has been received." : "Payment is still outstanding."}</p>
          <div class="client-detail-row"><span>Commission total</span><strong>${money(getAmount(commission))}</strong></div>
          <div class="client-detail-row"><span>Work completed</span><strong>${isDone(commission) ? "Yes" : "Not yet"}</strong></div>
        </div>

        <div class="client-footer">
          <span>✦ commission.log</span>
          <span>This page is view-only. Only the account owner can update commission details.</span>
        </div>
      </section>
    `;
  } catch (error) {
    appRoot.innerHTML = `
      <section class="empty-state client-error">
        <div class="empty-icon">!</div>
        <h2>Commission unavailable</h2>
        <p>${esc(error.message)}</p>
        <a class="text-button" href="${location.pathname}">Go to tracker</a>
      </section>
    `;
  }
}

async function route() {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const collectionView = params.get("collection");
  const owner = params.get("owner");
  const unpaidIds = params.get("ids") || "";
  const region = params.get("region");
  const view = params.get("view");

  if (id) {
    await clientView(id);
    return;
  }

  if (collectionView === "unpaid" && owner) {
    await clientUnpaidView(owner, unpaidIds);
    return;
  }

  if (!currentUser) {
    authScreen();
    return;
  }

  if (region) {
    await regionPage(region);
    return;
  }

  if (view === "finished") {
    await loadCommissions();
    finishedHistoryPage();
    return;
  }

  if (view === "collect") {
    await loadCommissions();
    toCollectPage();
    return;
  }

  await dashboard();
}

window.addEventListener("popstate", route);

if (!configReady) {
  configScreen();
} else {
  const firebaseApp = initializeApp(firebaseConfig);
  auth = getAuth(firebaseApp);
  db = getFirestore(firebaseApp);

  const sharedId = new URLSearchParams(location.search).get("id");
  const sharedCollection = new URLSearchParams(location.search).get("collection");
  const sharedOwner = new URLSearchParams(location.search).get("owner");
  const sharedUnpaidIds = new URLSearchParams(location.search).get("ids") || "";

  if (sharedId) {
    clientView(sharedId);
  } else if (sharedCollection === "unpaid" && sharedOwner) {
    clientUnpaidView(sharedOwner, sharedUnpaidIds);
  } else {
    onAuthStateChanged(auth, user => {
      currentUser = user;

      if (user) {
        route();
      } else {
        authScreen();
      }
    });
  }
}
