/* ============================================
   EVENTHUB — APP LOGIC (multi-page version)
   ============================================ */

// ---------- Sample Data ----------
const EVENTS = [
  { id: 1, title: "Night Market Bazaar", cat: "Bazaar", city: "Manila", venue: "BGC High Street", emoji: "🛍️", date: "2026-10-12", dateLabel: "Oct 12", month: "OCT", day: "12", time: "6:00 PM", price: 0, priceLabel: "Free", desc: "Over 80 local vendors, artisan crafts, street food & live acoustic sets.", popularity: 98, tags: ["Weekend", "Family"] },
  { id: 2, title: "Street Food Fest 2026", cat: "Food", city: "Quezon City", venue: "Maginhawa Street", emoji: "🍜", date: "2026-10-11", dateLabel: "Oct 11", month: "OCT", day: "11", time: "11:00 AM", price: 150, priceLabel: "₱150", desc: "A culinary crawl through 50+ stalls featuring regional Filipino favorites.", popularity: 92, tags: ["Food", "Weekend"] },
  { id: 3, title: "Indie Sound Sessions", cat: "Music", city: "Makati", venue: "The Grey Room", emoji: "🎵", date: "2026-10-18", dateLabel: "Oct 18", month: "OCT", day: "18", time: "8:00 PM", price: 650, priceLabel: "₱650", desc: "An intimate evening with five of the country's most exciting indie acts.", popularity: 87, tags: ["Music", "18+"] },
  { id: 4, title: "Modern Art Pop-up", cat: "Art", city: "Cebu", venue: "Qube Gallery", emoji: "🎨", date: "2026-10-15", dateLabel: "Oct 15", month: "OCT", day: "15", time: "3:00 PM", price: 0, priceLabel: "Free", desc: "Emerging Cebuano artists showcase bold new works in this one-night gallery.", popularity: 76, tags: ["Art", "Free"] },
  { id: 5, title: "Vintage Pop-up Shop", cat: "Pop-up", city: "Manila", venue: "Poblacion", emoji: "✨", date: "2026-10-13", dateLabel: "Oct 13", month: "OCT", day: "13", time: "2:00 PM", price: 100, priceLabel: "₱100", desc: "Curated vintage clothing, vinyl, and retro homeware from local collectors.", popularity: 84, tags: ["Vintage", "Weekend"] },
  { id: 6, title: "Weekend Farmers Market", cat: "Market", city: "Davao", venue: "Roxas Avenue", emoji: "🧺", date: "2026-10-12", dateLabel: "Oct 12", month: "OCT", day: "12", time: "7:00 AM", price: 0, priceLabel: "Free", desc: "Fresh produce, homemade preserves, and organic goods from Davao farmers.", popularity: 89, tags: ["Organic", "Family"] },
  { id: 7, title: "Coffee & Crafts Fair", cat: "Bazaar", city: "Quezon City", venue: "Cubao Expo", emoji: "☕", date: "2026-10-19", dateLabel: "Oct 19", month: "OCT", day: "19", time: "10:00 AM", price: 200, priceLabel: "₱200", desc: "Specialty coffee roasters meet local ceramicists and craft makers.", popularity: 79, tags: ["Coffee", "Crafts"] },
  { id: 8, title: "Neon Night Market", cat: "Bazaar", city: "Makati", venue: "Circuit Makati", emoji: "🌃", date: "2026-10-25", dateLabel: "Oct 25", month: "OCT", day: "25", time: "7:00 PM", price: 250, priceLabel: "₱250", desc: "Glow-in-the-dark bazaar with DJ sets, food trucks, and pop-up bars.", popularity: 95, tags: ["Nightlife", "18+"] },
  { id: 9, title: "Handmade Holiday Market", cat: "Market", city: "Cebu", venue: "Ayala Central Bloc", emoji: "🎁", date: "2026-10-26", dateLabel: "Oct 26", month: "OCT", day: "26", time: "12:00 PM", price: 0, priceLabel: "Free", desc: "Start your holiday shopping early with 60+ artisan gift vendors.", popularity: 82, tags: ["Holiday", "Family"] },
];

const CATEGORIES = [
  { name: "Bazaar", icon: "🛍️", key: "Bazaar" },
  { name: "Food", icon: "🍜", key: "Food" },
  { name: "Music", icon: "🎵", key: "Music" },
  { name: "Art", icon: "🎨", key: "Art" },
  { name: "Pop-up", icon: "✨", key: "Pop-up" },
  { name: "Market", icon: "🧺", key: "Market" },
];

// ---------- State ----------
const state = {
  search: "",
  city: "",
  date: "",
  category: "",
  sort: "popular",
  view: "grid",
  saved: new Set(),
};

// ---------- Helpers ----------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function toast(msg) {
  const container = $("#toastContainer");
  if (!container) return;
  const el = document.createElement("div");
  el.className = "toast-msg";
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ---------- Year ----------
const yearEl = $("#year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ---------- Live count (only on home) ----------
const liveCountEl = $("#liveCount");
if (liveCountEl) liveCountEl.textContent = `${EVENTS.length * 17} events this week`;

// ---------- Navbar scroll ----------
const nav = $("#mainNav");
if (nav) {
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 20);
  }, { passive: true });
}

// ---------- Render Categories (only on home) ----------
function renderCategories() {
  const grid = $("#categoriesGrid");
  if (!grid) return;

  grid.innerHTML = CATEGORIES.map(cat => {
    const count = EVENTS.filter(e => e.cat === cat.key).length;
    return `
      <div class="category-card" data-cat="${cat.key}">
        <span class="category-icon">${cat.icon}</span>
        <div class="category-name">${cat.name}</div>
        <div class="category-count">${count * 12} events</div>
      </div>
    `;
  }).join("");

  grid.querySelectorAll(".category-card").forEach(card => {
    card.addEventListener("click", () => {
      const cat = card.dataset.cat;
      state.category = state.category === cat ? "" : cat;
      renderEvents();
      const featured = document.getElementById("featured");
      if (featured) featured.scrollIntoView({ behavior: "smooth" });
      toast(state.category ? `Filtering: ${cat}` : "Showing all categories");
    });
  });
}

// ---------- Render Events (only on home) ----------
function renderEvents() {
  const container = $("#eventsContainer");
  if (!container) return;

  const empty = $("#emptyState");
  const title = $("#resultsTitle");
  const count = $("#resultsCount");

  let filtered = EVENTS.filter(ev => {
    const q = state.search.toLowerCase();
    const matchSearch = !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.city.toLowerCase().includes(q) ||
      ev.cat.toLowerCase().includes(q) ||
      ev.venue.toLowerCase().includes(q);
    const matchCity = !state.city || ev.city === state.city;
    const matchCat = !state.category || ev.cat === state.category;
    return matchSearch && matchCity && matchCat;
  });

  if (state.sort === "popular") filtered.sort((a, b) => b.popularity - a.popularity);
  if (state.sort === "date") filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
  if (state.sort === "price") filtered.sort((a, b) => a.price - b.price);

  if (title) {
    title.textContent = (state.search || state.city || state.category)
      ? "Search Results" : "Featured Events";
  }
  if (count) count.textContent = filtered.length;

  if (filtered.length === 0) {
    container.innerHTML = "";
    if (empty) empty.classList.remove("d-none");
    return;
  }
  if (empty) empty.classList.add("d-none");

  container.className = "events-grid" + (state.view === "list" ? " list-view" : "");
  container.innerHTML = filtered.map((ev, i) => `
    <article class="event-card" data-cat="${ev.cat}" data-id="${ev.id}" style="animation-delay:${i * 60}ms">
      <div class="event-cover">
        <div class="date-badge">
          <div class="month">${ev.month}</div>
          <div class="day">${ev.day}</div>
        </div>
        <button class="save-btn ${state.saved.has(ev.id) ? 'saved' : ''}" data-save="${ev.id}" aria-label="Save event">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
        <span class="event-emoji">${ev.emoji}</span>
      </div>
      <div class="event-body">
        <div class="event-cat">${ev.cat}</div>
        <h3 class="event-title">${ev.title}</h3>
        <p class="event-desc">${ev.desc}</p>
        <div class="event-meta">
          <span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            ${ev.venue}, ${ev.city}
          </span>
          <span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
            ${ev.time}
          </span>
        </div>
        <div class="event-footer">
          <div class="event-price ${ev.price === 0 ? 'free' : ''}">
            ${ev.price === 0 ? 'FREE' : `<span class="currency">₱</span>${ev.price.toLocaleString()}`}
          </div>
          <button class="event-cta" data-details="${ev.id}">View Details</button>
        </div>
      </div>
    </article>
  `).join("");

  container.querySelectorAll("[data-save]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.save);
      toggleSave(id);
      btn.classList.toggle("saved", state.saved.has(id));
    });
  });

  container.querySelectorAll("[data-details]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.details);
      const ev = EVENTS.find(x => x.id === id);
      toast(`🎟️ ${ev.title} — ${ev.dateLabel} @ ${ev.venue}`);
    });
  });
}

// ---------- Save / Unsave ----------
function toggleSave(id) {
  const ev = EVENTS.find(x => x.id === id);
  if (state.saved.has(id)) {
    state.saved.delete(id);
    toast(`Removed from saved`);
  } else {
    state.saved.add(id);
    toast(`Saved: ${ev.title}`);
  }
  updateSavedUI();
}

function updateSavedUI() {
  const countEl = $("#savedCount");
  if (countEl) countEl.textContent = state.saved.size;

  const list = $("#savedList");
  if (!list) return;

  if (state.saved.size === 0) {
    list.innerHTML = `
      <div class="drawer-empty">
        <div class="empty-icon">🤍</div>
        <p>No saved events yet.<br>Tap the heart on any event to save it.</p>
      </div>
    `;
    return;
  }

  const savedEvents = EVENTS.filter(e => state.saved.has(e.id));
  list.innerHTML = savedEvents.map(ev => `
    <div class="saved-item">
      <div class="saved-item-cover" style="background: linear-gradient(135deg, var(--plum-800), var(--coral-500))">
        ${ev.emoji}
      </div>
      <div class="saved-item-info">
        <div class="saved-item-title">${ev.title}</div>
        <div class="saved-item-meta">${ev.dateLabel} · ${ev.city}</div>
      </div>
      <button class="saved-item-remove" data-remove="${ev.id}" aria-label="Remove">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
  `).join("");

  list.querySelectorAll("[data-remove]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.remove);
      state.saved.delete(id);
      updateSavedUI();
      renderEvents();
    });
  });
}

// ---------- Filters (only on home) ----------
const searchBtn = $("#searchBtn");
if (searchBtn) {
  searchBtn.addEventListener("click", () => {
    state.search = $("#searchInput").value.trim();
    state.city = $("#cityFilter").value;
    state.date = $("#dateFilter").value;
    renderEvents();
    const featured = document.getElementById("featured");
    if (featured) featured.scrollIntoView({ behavior: "smooth" });
  });
}

const searchInput = $("#searchInput");
if (searchInput) {
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchBtn.click();
  });
  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value.trim();
    renderEvents();
  });
}

const cityFilter = $("#cityFilter");
if (cityFilter) {
  cityFilter.addEventListener("change", (e) => {
    state.city = e.target.value;
    renderEvents();
  });
}

const dateFilter = $("#dateFilter");
if (dateFilter) {
  dateFilter.addEventListener("change", (e) => {
    state.date = e.target.value;
    renderEvents();
  });
}

const sortSelect = $("#sortSelect");
if (sortSelect) {
  sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderEvents();
  });
}

// Quick chips
$$(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    const q = chip.dataset.quick;
    if (searchInput) searchInput.value = q;
    state.search = q;
    state.category = "";
    renderEvents();
    const featured = document.getElementById("featured");
    if (featured) featured.scrollIntoView({ behavior: "smooth" });
  });
});

// View toggle
$$(".view-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    $$(".view-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.view = btn.dataset.view;
    renderEvents();
  });
});

// Reset
const resetBtn = $("#resetBtn");
if (resetBtn) {
  resetBtn.addEventListener("click", () => {
    state.search = "";
    state.city = "";
    state.date = "";
    state.category = "";
    if (searchInput) searchInput.value = "";
    if (cityFilter) cityFilter.value = "";
    if (dateFilter) dateFilter.value = "";
    renderEvents();
  });
}

// Contact form (only on contact page)
const contactForm = $("#contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    toast("✅ Message sent! We'll get back to you soon.");
    contactForm.reset();
  });
}

// ---------- Saved Drawer ----------
const drawer = $("#savedDrawer");
const overlay = $("#drawerOverlay");

function openDrawer() {
  if (!drawer) return;
  drawer.classList.add("open");
  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}
function closeDrawer() {
  if (!drawer) return;
  drawer.classList.remove("open");
  overlay.classList.remove("show");
  document.body.style.overflow = "";
}

const savedBtn = $("#savedBtn");
const drawerClose = $("#drawerClose");
if (savedBtn) savedBtn.addEventListener("click", openDrawer);
if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
if (overlay) overlay.addEventListener("click", closeDrawer);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

// ---------- Init ----------
renderCategories();
renderEvents();
updateSavedUI();

// Reveal observer for hero
const obs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = "running";
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

$$(".reveal").forEach(el => {
  el.style.animationPlayState = "paused";
  obs.observe(el);
});