(() => {
  "use strict";

  const STORAGE_KEY = "animeArchiveCollectionV1";
  const STATUS_OPTIONS = ["All", "Favorites", "Completed", "Watching", "Planned", "Dropped"];

  const state = {
    collection: loadCollection(),
    search: "",
    status: "All",
    genre: "All",
    sort: "highest",
    editorSearch: ""
  };

  const els = {
    siteHeader: document.getElementById("siteHeader"),
    statsGrid: document.getElementById("statsGrid"),
    topRatedRow: document.getElementById("topRatedRow"),
    animeGrid: document.getElementById("animeGrid"),
    cardTemplate: document.getElementById("animeCardTemplate"),
    resultCount: document.getElementById("resultCount"),
    searchInput: document.getElementById("searchInput"),
    genreSelect: document.getElementById("genreSelect"),
    sortSelect: document.getElementById("sortSelect"),
    statusTabs: document.getElementById("statusTabs"),
    clearFiltersButton: document.getElementById("clearFiltersButton"),
    emptyState: document.getElementById("emptyState"),
    emptyClearButton: document.getElementById("emptyClearButton"),
    reviewDialog: document.getElementById("reviewDialog"),
    reviewDialogContent: document.getElementById("reviewDialogContent"),
    closeReviewButton: document.getElementById("closeReviewButton"),
    editorDialog: document.getElementById("editorDialog"),
    closeEditorButton: document.getElementById("closeEditorButton"),
    openEditorButton: document.getElementById("openEditorButton"),
    mobileEditButton: document.getElementById("mobileEditButton"),
    newAnimeButton: document.getElementById("newAnimeButton"),
    exportButton: document.getElementById("exportButton"),
    importInput: document.getElementById("importInput"),
    resetCollectionButton: document.getElementById("resetCollectionButton"),
    editorList: document.getElementById("editorList"),
    editorSearchInput: document.getElementById("editorSearchInput"),
    animeForm: document.getElementById("animeForm"),
    formOriginalId: document.getElementById("formOriginalId"),
    formTitle: document.getElementById("formTitle"),
    formPoster: document.getElementById("formPoster"),
    formRating: document.getElementById("formRating"),
    formStatus: document.getElementById("formStatus"),
    formYear: document.getElementById("formYear"),
    formDateAdded: document.getElementById("formDateAdded"),
    formGenres: document.getElementById("formGenres"),
    formReview: document.getElementById("formReview"),
    formPros: document.getElementById("formPros"),
    formCons: document.getElementById("formCons"),
    formFavorite: document.getElementById("formFavorite"),
    formRecommended: document.getElementById("formRecommended"),
    formHeading: document.getElementById("formHeading"),
    formMessage: document.getElementById("formMessage"),
    cancelEditButton: document.getElementById("cancelEditButton"),
    mobileMenuButton: document.getElementById("mobileMenuButton"),
    mobileMenu: document.getElementById("mobileMenu"),
    headerSearchButton: document.getElementById("headerSearchButton"),
    topRatedButton: document.getElementById("topRatedButton"),
    showAllTopButton: document.getElementById("showAllTopButton"),
    currentYear: document.getElementById("currentYear"),
    heroTopScore: document.getElementById("heroTopScore")
  };

  function cloneDefault() {
    return JSON.parse(JSON.stringify(window.DEFAULT_ANIME || []));
  }

  function loadCollection() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return cloneDefault();
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : cloneDefault();
    } catch {
      return cloneDefault();
    }
  }

  function saveCollection() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.collection));
  }

  function escapeHtml(value = "") {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function slugify(value) {
    return value
      .toLowerCase()
      .trim()
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || `anime-${Date.now()}`;
  }

  function splitComma(value) {
    return value.split(",").map(item => item.trim()).filter(Boolean);
  }

  function splitLines(value) {
    return value.split(/\r?\n/).map(item => item.trim()).filter(Boolean);
  }

  function ratingLabel(rating) {
    if (rating >= 9) return "Exceptional";
    if (rating >= 8) return "Great";
    if (rating >= 7) return "Good";
    if (rating >= 6) return "Decent";
    return "Weak";
  }

  function getFilteredCollection() {
    const query = state.search.trim().toLowerCase();

    const filtered = state.collection.filter(anime => {
      const matchesSearch = !query ||
        anime.title.toLowerCase().includes(query) ||
        (anime.alternateTitle || "").toLowerCase().includes(query);

      const matchesStatus =
        state.status === "All" ||
        (state.status === "Favorites" && anime.favorite) ||
        anime.status === state.status;

      const matchesGenre =
        state.genre === "All" ||
        (anime.genres || []).includes(state.genre);

      return matchesSearch && matchesStatus && matchesGenre;
    });

    return filtered.sort((a, b) => {
      switch (state.sort) {
        case "lowest": return a.rating - b.rating;
        case "az": return a.title.localeCompare(b.title);
        case "za": return b.title.localeCompare(a.title);
        case "newest": return new Date(b.dateAdded || 0) - new Date(a.dateAdded || 0);
        case "oldest": return new Date(a.dateAdded || 0) - new Date(b.dateAdded || 0);
        case "highest":
        default: return b.rating - a.rating;
      }
    });
  }

  function renderStats() {
    const collection = state.collection;
    const total = collection.length;
    const average = total
      ? collection.reduce((sum, anime) => sum + Number(anime.rating || 0), 0) / total
      : 0;
    const favorites = collection.filter(anime => anime.favorite).length;
    const watching = collection.filter(anime => anime.status === "Watching").length;
    const highest = [...collection].sort((a, b) => b.rating - a.rating)[0];

    const stats = [
      { label: "Total anime rated", value: String(total) },
      { label: "Average rating", value: average.toFixed(1) },
      { label: "Favorites", value: String(favorites) },
      { label: "Currently watching", value: String(watching) },
      { label: "Highest rated", value: highest ? highest.title : "—", small: true }
    ];

    els.statsGrid.innerHTML = stats.map(stat => `
      <article class="stat-card">
        <span class="stat-label">${escapeHtml(stat.label)}</span>
        <strong class="stat-value${stat.small ? " small-value" : ""}">${escapeHtml(stat.value)}</strong>
      </article>
    `).join("");

    if (highest) els.heroTopScore.textContent = Number(highest.rating).toFixed(1);
  }

  function renderTopRated() {
    const top = [...state.collection]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 4);

    els.topRatedRow.innerHTML = top.map(anime => `
      <button class="top-mini-card" type="button" data-anime-id="${escapeHtml(anime.id)}">
        <img src="${escapeHtml(anime.poster || "")}" alt="${escapeHtml(anime.title)} poster" loading="lazy" />
        <span>
          <h3>${escapeHtml(anime.title)}</h3>
          <span class="rating"><span aria-hidden="true">★</span> <b>${Number(anime.rating).toFixed(1)}</b> / 10</span>
          <span class="mini-genres">${escapeHtml((anime.genres || []).slice(0, 3).join(" · "))}</span>
        </span>
      </button>
    `).join("");

    els.topRatedRow.querySelectorAll("[data-anime-id]").forEach(button => {
      button.addEventListener("click", () => openReview(button.dataset.animeId));
      const image = button.querySelector("img");
      image.addEventListener("error", () => {
        image.style.opacity = ".08";
      });
    });
  }

  function renderGenres() {
    const genres = [...new Set(state.collection.flatMap(anime => anime.genres || []))]
      .sort((a, b) => a.localeCompare(b));

    const current = state.genre;
    els.genreSelect.innerHTML = `<option value="All">All genres</option>` +
      genres.map(genre => `<option value="${escapeHtml(genre)}">${escapeHtml(genre)}</option>`).join("");

    if (genres.includes(current)) {
      els.genreSelect.value = current;
    } else {
      state.genre = "All";
      els.genreSelect.value = "All";
    }
  }

  function renderStatusTabs() {
    els.statusTabs.innerHTML = STATUS_OPTIONS.map(status => `
      <button class="status-tab${state.status === status ? " active" : ""}" type="button" data-status="${status}">
        ${status}
      </button>
    `).join("");

    els.statusTabs.querySelectorAll("[data-status]").forEach(button => {
      button.addEventListener("click", () => {
        state.status = button.dataset.status;
        renderCollection();
      });
    });
  }

  function createCard(anime) {
    const fragment = els.cardTemplate.content.cloneNode(true);
    const article = fragment.querySelector(".anime-card");
    const button = fragment.querySelector(".anime-card-button");
    const image = fragment.querySelector(".poster-image");
    const fallback = fragment.querySelector(".poster-fallback");
    const fallbackText = fallback.querySelector("span");
    const favorite = fragment.querySelector(".favorite-badge");
    const title = fragment.querySelector("h3");
    const rating = fragment.querySelector(".rating b");
    const year = fragment.querySelector(".year");
    const status = fragment.querySelector(".status-pill");

    article.dataset.id = anime.id;
    button.setAttribute("aria-label", `Open review for ${anime.title}`);
    button.title = anime.title;
    image.src = anime.poster || "";
    image.alt = `${anime.title} poster`;
    fallbackText.textContent = anime.title;
    favorite.hidden = !anime.favorite;
    title.textContent = anime.title;
    rating.textContent = Number(anime.rating).toFixed(1);
    year.textContent = anime.year || "";
    status.textContent = anime.status || "Unlisted";

    if (!anime.poster) image.hidden = true;
    image.addEventListener("error", () => {
      image.hidden = true;
    });

    button.addEventListener("click", () => openReview(anime.id));
    return fragment;
  }

  function renderCollection() {
    renderStatusTabs();
    const filtered = getFilteredCollection();
    els.animeGrid.replaceChildren(...filtered.map(createCard));
    els.resultCount.innerHTML = `Showing <strong>${filtered.length}</strong> of ${state.collection.length} anime`;

    const noResults = filtered.length === 0;
    els.emptyState.hidden = !noResults;
    els.animeGrid.hidden = noResults;

    const hasFilters =
      state.search !== "" ||
      state.status !== "All" ||
      state.genre !== "All" ||
      state.sort !== "highest";
    els.clearFiltersButton.hidden = !hasFilters;
  }

  function openReview(id) {
    const anime = state.collection.find(item => item.id === id);
    if (!anime) return;

    const pros = anime.pros || [];
    const cons = anime.cons || [];
    const genres = anime.genres || [];

    els.reviewDialogContent.innerHTML = `
      <div class="review-layout">
        <div class="review-poster-column">
          <img src="${escapeHtml(anime.poster || "")}" alt="${escapeHtml(anime.title)} poster" />
        </div>
        <article class="review-copy">
          <span class="section-kicker">${escapeHtml(ratingLabel(Number(anime.rating)))}</span>
          <h2 id="reviewTitle">${escapeHtml(anime.title)}</h2>
          ${anime.alternateTitle ? `<p class="alt-title">${escapeHtml(anime.alternateTitle)}</p>` : ""}
          <div class="review-meta">
            <span class="large-rating"><span aria-hidden="true">★</span> ${Number(anime.rating).toFixed(1)} / 10</span>
            <span class="meta-chip">${escapeHtml(anime.status || "Unlisted")}</span>
            ${anime.year ? `<span class="meta-chip">${escapeHtml(anime.year)}</span>` : ""}
            ${anime.favorite ? `<span class="meta-chip">♥ Favorite</span>` : ""}
          </div>
          ${genres.length ? `<div class="genre-list">${genres.map(genre => `<span class="genre-chip">${escapeHtml(genre)}</span>`).join("")}</div>` : ""}
          <h3>Personal review</h3>
          <p class="review-text">${escapeHtml(anime.review || "No written review yet.")}</p>
          ${anime.recommended !== undefined ? `<div class="recommendation">${anime.recommended ? "✓ Recommended" : "Not currently recommended"}</div>` : ""}
          ${(pros.length || cons.length) ? `
            <div class="pros-cons">
              ${pros.length ? `<div class="list-panel"><strong>What worked</strong><ul>${pros.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>` : ""}
              ${cons.length ? `<div class="list-panel"><strong>What did not</strong><ul>${cons.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>` : ""}
            </div>
          ` : ""}
        </article>
      </div>
    `;

    const image = els.reviewDialogContent.querySelector("img");
    image.addEventListener("error", () => {
      image.style.opacity = ".12";
    });

    els.reviewDialog.showModal();
    document.body.style.overflow = "hidden";
  }

  function closeReview() {
    if (els.reviewDialog.open) els.reviewDialog.close();
    if (!els.editorDialog.open) document.body.style.overflow = "";
  }

  function clearFilters() {
    state.search = "";
    state.status = "All";
    state.genre = "All";
    state.sort = "highest";
    els.searchInput.value = "";
    els.genreSelect.value = "All";
    els.sortSelect.value = "highest";
    renderCollection();
  }

  function openEditor() {
    renderEditorList();
    clearEditorForm();
    els.editorDialog.showModal();
    document.body.style.overflow = "hidden";
    closeMobileMenu();
  }

  function closeEditor() {
    if (els.editorDialog.open) els.editorDialog.close();
    if (!els.reviewDialog.open) document.body.style.overflow = "";
  }

  function renderEditorList() {
    const query = state.editorSearch.toLowerCase().trim();
    const matches = state.collection.filter(anime =>
      !query || anime.title.toLowerCase().includes(query)
    );

    els.editorList.innerHTML = matches.map(anime => `
      <div class="editor-list-item" data-editor-id="${escapeHtml(anime.id)}" role="button" tabindex="0">
        <img src="${escapeHtml(anime.poster || "")}" alt="" />
        <span class="editor-item-copy">
          <strong>${escapeHtml(anime.title)}</strong>
          <span>${Number(anime.rating).toFixed(1)} · ${escapeHtml(anime.status)}</span>
        </span>
        <button class="delete-mini" type="button" data-delete-id="${escapeHtml(anime.id)}" aria-label="Delete ${escapeHtml(anime.title)}">×</button>
      </div>
    `).join("") || `<p class="alt-title">No matching anime.</p>`;

    els.editorList.querySelectorAll("[data-editor-id]").forEach(item => {
      const load = () => loadAnimeIntoForm(item.dataset.editorId);
      item.addEventListener("click", event => {
        if (!event.target.closest("[data-delete-id]")) load();
      });
      item.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          load();
        }
      });
      const image = item.querySelector("img");
      image.addEventListener("error", () => image.style.opacity = ".1");
    });

    els.editorList.querySelectorAll("[data-delete-id]").forEach(button => {
      button.addEventListener("click", event => {
        event.stopPropagation();
        deleteAnime(button.dataset.deleteId);
      });
    });
  }

  function clearEditorForm() {
    els.animeForm.reset();
    els.formOriginalId.value = "";
    els.formStatus.value = "Completed";
    els.formDateAdded.value = new Date().toISOString().slice(0, 10);
    els.formHeading.textContent = "Add a new anime";
    els.formMessage.textContent = "";
    els.editorList.querySelectorAll(".active").forEach(item => item.classList.remove("active"));
  }

  function loadAnimeIntoForm(id) {
    const anime = state.collection.find(item => item.id === id);
    if (!anime) return;

    els.formOriginalId.value = anime.id;
    els.formTitle.value = anime.title || "";
    els.formPoster.value = anime.poster || "";
    els.formRating.value = anime.rating ?? "";
    els.formStatus.value = anime.status || "Completed";
    els.formYear.value = anime.year || "";
    els.formDateAdded.value = anime.dateAdded || "";
    els.formGenres.value = (anime.genres || []).join(", ");
    els.formReview.value = anime.review || "";
    els.formPros.value = (anime.pros || []).join("\n");
    els.formCons.value = (anime.cons || []).join("\n");
    els.formFavorite.checked = Boolean(anime.favorite);
    els.formRecommended.checked = Boolean(anime.recommended);
    els.formHeading.textContent = `Editing: ${anime.title}`;
    els.formMessage.textContent = "";

    els.editorList.querySelectorAll("[data-editor-id]").forEach(item => {
      item.classList.toggle("active", item.dataset.editorId === id);
    });
  }

  function collectFormData() {
    const title = els.formTitle.value.trim();
    const originalId = els.formOriginalId.value;
    let id = originalId || slugify(title);

    if (!originalId) {
      const base = id;
      let count = 2;
      while (state.collection.some(anime => anime.id === id)) {
        id = `${base}-${count++}`;
      }
    }

    return {
      id,
      title,
      poster: els.formPoster.value.trim(),
      rating: Number(els.formRating.value),
      status: els.formStatus.value,
      favorite: els.formFavorite.checked,
      year: els.formYear.value ? Number(els.formYear.value) : undefined,
      genres: splitComma(els.formGenres.value),
      review: els.formReview.value.trim(),
      recommended: els.formRecommended.checked,
      pros: splitLines(els.formPros.value),
      cons: splitLines(els.formCons.value),
      dateAdded: els.formDateAdded.value || new Date().toISOString().slice(0, 10)
    };
  }

  function saveAnime(event) {
    event.preventDefault();
    const anime = collectFormData();

    if (!anime.title || Number.isNaN(anime.rating) || anime.rating < 0 || anime.rating > 10) {
      els.formMessage.textContent = "Enter a title and a rating from 0 to 10.";
      els.formMessage.style.color = "var(--danger)";
      return;
    }

    const originalId = els.formOriginalId.value;
    if (originalId) {
      const index = state.collection.findIndex(item => item.id === originalId);
      if (index >= 0) state.collection[index] = anime;
    } else {
      state.collection.unshift(anime);
    }

    saveCollection();
    refreshAll();
    renderEditorList();
    loadAnimeIntoForm(anime.id);
    els.formMessage.textContent = "Saved successfully.";
    els.formMessage.style.color = "var(--success)";
  }

  function deleteAnime(id) {
    const anime = state.collection.find(item => item.id === id);
    if (!anime) return;
    if (!window.confirm(`Delete "${anime.title}" from this browser's collection?`)) return;

    state.collection = state.collection.filter(item => item.id !== id);
    saveCollection();
    clearEditorForm();
    refreshAll();
    renderEditorList();
  }

  function exportCollection() {
    const blob = new Blob([JSON.stringify(state.collection, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `anime-archive-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function importCollection(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!Array.isArray(parsed)) throw new Error("JSON must contain an array.");
        if (!parsed.every(item => item && typeof item.title === "string" && typeof item.rating === "number")) {
          throw new Error("Each anime needs at least a title and numeric rating.");
        }
        state.collection = parsed;
        saveCollection();
        refreshAll();
        renderEditorList();
        clearEditorForm();
        els.formMessage.textContent = "Collection imported successfully.";
        els.formMessage.style.color = "var(--success)";
      } catch (error) {
        window.alert(`Could not import collection: ${error.message}`);
      } finally {
        els.importInput.value = "";
      }
    };
    reader.readAsText(file);
  }

  function resetCollection() {
    if (!window.confirm("Reset all browser edits and restore the original sample collection?")) return;
    state.collection = cloneDefault();
    localStorage.removeItem(STORAGE_KEY);
    refreshAll();
    renderEditorList();
    clearEditorForm();
  }

  function refreshAll() {
    renderStats();
    renderTopRated();
    renderGenres();
    renderCollection();
  }

  function showFavorites() {
    state.status = "Favorites";
    renderCollection();
    document.getElementById("collection").scrollIntoView({ behavior: "smooth" });
    closeMobileMenu();
  }

  function showTopRated() {
    state.sort = "highest";
    state.status = "All";
    state.search = "";
    state.genre = "All";
    els.searchInput.value = "";
    els.sortSelect.value = "highest";
    els.genreSelect.value = "All";
    renderCollection();
    document.getElementById("collection").scrollIntoView({ behavior: "smooth" });
  }

  function openMobileMenu() {
    const isOpen = !els.mobileMenu.hidden;
    els.mobileMenu.hidden = isOpen;
    els.mobileMenuButton.setAttribute("aria-expanded", String(!isOpen));
  }

  function closeMobileMenu() {
    els.mobileMenu.hidden = true;
    els.mobileMenuButton.setAttribute("aria-expanded", "false");
  }

  function updateActiveNav() {
    const hash = location.hash.replace("#", "") || "home";
    document.querySelectorAll("[data-nav]").forEach(link => {
      link.classList.toggle("active", link.dataset.nav === hash);
    });
  }

  function bindEvents() {
    window.addEventListener("scroll", () => {
      els.siteHeader.classList.toggle("scrolled", window.scrollY > 14);
    }, { passive: true });

    window.addEventListener("hashchange", updateActiveNav);

    els.searchInput.addEventListener("input", event => {
      state.search = event.target.value;
      renderCollection();
    });

    els.genreSelect.addEventListener("change", event => {
      state.genre = event.target.value;
      renderCollection();
    });

    els.sortSelect.addEventListener("change", event => {
      state.sort = event.target.value;
      renderCollection();
    });

    els.clearFiltersButton.addEventListener("click", clearFilters);
    els.emptyClearButton.addEventListener("click", clearFilters);
    els.headerSearchButton.addEventListener("click", () => {
      document.getElementById("collection").scrollIntoView({ behavior: "smooth" });
      setTimeout(() => els.searchInput.focus(), 450);
    });

    els.topRatedButton.addEventListener("click", () => {
      document.getElementById("topRatedSection").scrollIntoView({ behavior: "smooth" });
    });
    els.showAllTopButton.addEventListener("click", showTopRated);

    document.querySelectorAll('[data-action="show-favorites"]').forEach(button => {
      button.addEventListener("click", showFavorites);
    });

    els.mobileMenuButton.addEventListener("click", openMobileMenu);
    els.mobileMenu.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMobileMenu));

    els.openEditorButton.addEventListener("click", openEditor);
    els.mobileEditButton.addEventListener("click", openEditor);
    els.closeEditorButton.addEventListener("click", closeEditor);
    els.closeReviewButton.addEventListener("click", closeReview);
    els.newAnimeButton.addEventListener("click", () => {
      clearEditorForm();
      els.formTitle.focus();
    });
    els.cancelEditButton.addEventListener("click", clearEditorForm);
    els.animeForm.addEventListener("submit", saveAnime);
    els.exportButton.addEventListener("click", exportCollection);
    els.importInput.addEventListener("change", event => importCollection(event.target.files[0]));
    els.resetCollectionButton.addEventListener("click", resetCollection);
    els.editorSearchInput.addEventListener("input", event => {
      state.editorSearch = event.target.value;
      renderEditorList();
    });

    els.reviewDialog.addEventListener("click", event => {
      if (event.target === els.reviewDialog) closeReview();
    });
    els.editorDialog.addEventListener("click", event => {
      if (event.target === els.editorDialog) closeEditor();
    });

    document.addEventListener("keydown", event => {
      if (event.key === "/" && !event.ctrlKey && !event.metaKey &&
          !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        event.preventDefault();
        document.getElementById("collection").scrollIntoView();
        els.searchInput.focus();
      }
    });
  }

  function init() {
    els.currentYear.textContent = new Date().getFullYear();
    bindEvents();
    refreshAll();
    updateActiveNav();
  }

  init();
})();
