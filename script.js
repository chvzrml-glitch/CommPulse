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
