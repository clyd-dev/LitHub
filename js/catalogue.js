/* =========================================================
   Digital Library & Information Hub — AB English Program
   catalogue.js
   ---------------------------------------------------------
   Catalogue behaviour:
   - render the full library from data/library-data.js
   - live search with debounce
   - category, resource-type, and format filters
   - sorting by title, author, and date added
   - shareable URL query parameters
   - shared book details modal
   ========================================================= */

(function () {
  "use strict";

  var VALID_SORTS = ["title-asc", "title-desc", "author-asc", "newest", "oldest"];
  var ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  var state = {
    books: [],
    loaded: false,
    loadError: false,
    query: "",
    categories: [],
    types: [],
    formats: [],
    sort: "title-asc",
    allCategories: [],
    allTypes: [],
    allFormats: []
  };

  var elements = {};
  var searchTimer = null;

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    cacheElements();
    hydrateFromURL();
    setupSearch();
    setupFilters();
    setupSort();
    setupGrid();
    setupActiveFilters();
    loadCatalogue();
  }

  function cacheElements() {
    elements.searchForm = document.querySelector(".catalogue-search");
    elements.searchInput = document.getElementById("catalogue-search-input");
    elements.filtersForm = document.getElementById("filters-form");
    elements.categoryFilters = document.getElementById("category-filters");
    elements.typeFilters = document.getElementById("type-filters");
    elements.formatFilters = document.getElementById("format-filters");
    elements.clearFilters = document.getElementById("clear-filters");
    elements.sortSelect = document.getElementById("sort-select");
    elements.grid = document.getElementById("catalogue-grid");
    elements.count = document.getElementById("catalogue-count");
    elements.status = document.getElementById("catalogue-status");
    elements.activeFilters = document.getElementById("active-filters");
  }

  /* -------------------------------------------------------
     Initial state from the URL
     ------------------------------------------------------- */
  function hydrateFromURL() {
    var params = new URLSearchParams(window.location.search);

    state.query = (params.get("q") || "").trim();
    state.categories = params.getAll("category").map(cleanValue).filter(Boolean);
    state.types = params.getAll("type").map(cleanValue).filter(Boolean);
    state.formats = params.getAll("format").map(cleanValue).filter(Boolean);

    var sort = params.get("sort");
    if (VALID_SORTS.indexOf(sort) !== -1) {
      state.sort = sort;
    }

    if (elements.searchInput) {
      elements.searchInput.value = state.query;
    }
    if (elements.sortSelect) {
      elements.sortSelect.value = state.sort;
    }
  }

  function cleanValue(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  /* -------------------------------------------------------
     Library data
     ------------------------------------------------------- */
  function loadCatalogue() {
    setStatus("Loading catalogue…");
    elements.grid.setAttribute("aria-busy", "true");

    window.LibraryAPI.load()
      .then(function (books) {
        state.books = books;
        state.loaded = true;
        state.loadError = false;

        populateFilters();
        hideStatus();
        elements.grid.setAttribute("aria-busy", "false");
        applyFilters();
      })
      .catch(function (error) {
        state.loadError = true;
        elements.grid.setAttribute("aria-busy", "false");
        elements.count.textContent = "Catalogue unavailable";
        showStatus(
          "The library data could not be loaded. Please make sure data/library-data.js is present, then reload the page.",
          true
        );
        console.error("Library data error:", error);
      });
  }

  function populateFilters() {
    state.allCategories = uniqueValues(state.books.map(function (book) {
      return book.category;
    }));
    state.allTypes = uniqueValues(state.books.map(function (book) {
      return book.resourceType;
    }));
    state.allFormats = uniqueValues(state.books.reduce(function (formats, book) {
      return formats.concat(getFormats(book));
    }, []));

    /* URL values may use a different letter case; map them to the real values. */
    state.categories = canonicalValues(state.categories, state.allCategories);
    state.types = canonicalValues(state.types, state.allTypes);
    state.formats = canonicalValues(state.formats, state.allFormats);

    renderFilterOptions(elements.categoryFilters, "category", state.allCategories, state.categories);
    renderFilterOptions(elements.typeFilters, "type", state.allTypes, state.types);
    renderFilterOptions(elements.formatFilters, "format", state.allFormats, state.formats);
  }

  function uniqueValues(values) {
    var seen = {};
    var result = [];

    values.forEach(function (value) {
      var clean = cleanValue(value);
      var key = clean.toLowerCase();

      if (clean && !seen[key]) {
        seen[key] = true;
        result.push(clean);
      }
    });

    return result.sort(function (a, b) {
      return a.localeCompare(b);
    });
  }

  function canonicalValues(selected, available) {
    var byLowercase = {};
    var result = [];
    var seen = {};

    available.forEach(function (value) {
      byLowercase[value.toLowerCase()] = value;
    });

    selected.forEach(function (value) {
      var canonical = byLowercase[String(value).toLowerCase()];
      var key = canonical ? canonical.toLowerCase() : "";

      if (canonical && !seen[key]) {
        seen[key] = true;
        result.push(canonical);
      }
    });

    return result;
  }

  function renderFilterOptions(container, name, values, selected) {
    if (!container) {
      return;
    }

    container.innerHTML = values.map(function (value) {
      var checked = selected.indexOf(value) !== -1;

      return (
        '<label class="filter-option">' +
          '<input type="checkbox" name="' + escapeHTML(name) + '" value="' + escapeHTML(value) + '"' +
          (checked ? " checked" : "") + ">" +
          "<span>" + escapeHTML(value) + "</span>" +
        "</label>"
      );
    }).join("");
  }

  /* -------------------------------------------------------
     Search, filters, and sorting
     ------------------------------------------------------- */
  function setupSearch() {
    if (!elements.searchForm || !elements.searchInput) {
      return;
    }

    elements.searchForm.addEventListener("submit", function (event) {
      event.preventDefault();
      window.clearTimeout(searchTimer);
      state.query = elements.searchInput.value.trim();
      applyFilters();
      scrollToResults();
    });

    elements.searchInput.addEventListener("input", function () {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(function () {
        state.query = elements.searchInput.value.trim();
        applyFilters();
      }, 160);
    });
  }

  function setupFilters() {
    if (!elements.filtersForm) {
      return;
    }

    elements.filtersForm.addEventListener("change", function (event) {
      if (!event.target.matches('input[type="checkbox"]')) {
        return;
      }

      state.categories = getCheckedValues("category");
      state.types = getCheckedValues("type");
      state.formats = getCheckedValues("format");
      applyFilters();
    });

    if (elements.clearFilters) {
      elements.clearFilters.addEventListener("click", clearAllFilters);
    }
  }

  function setupSort() {
    if (!elements.sortSelect) {
      return;
    }

    elements.sortSelect.addEventListener("change", function () {
      state.sort = VALID_SORTS.indexOf(elements.sortSelect.value) !== -1
        ? elements.sortSelect.value
        : "title-asc";
      applyFilters();
    });
  }

  function getCheckedValues(name) {
    var inputs = elements.filtersForm.querySelectorAll('input[name="' + name + '"]:checked');

    return Array.prototype.map.call(inputs, function (input) {
      return input.value;
    });
  }

  function clearAllFilters() {
    state.query = "";
    state.categories = [];
    state.types = [];
    state.formats = [];

    if (elements.searchInput) {
      elements.searchInput.value = "";
    }

    Array.prototype.forEach.call(
      elements.filtersForm.querySelectorAll('input[type="checkbox"]'),
      function (input) {
        input.checked = false;
      }
    );

    applyFilters();

    if (elements.searchInput) {
      elements.searchInput.focus({ preventScroll: true });
    }
  }

  function applyFilters() {
    var books = state.books;

    if (state.query) {
      books = window.LibraryAPI.search(books, state.query);
    }

    var results = books.filter(function (book) {
      if (state.categories.length && state.categories.indexOf(book.category) === -1) {
        return false;
      }

      if (state.types.length && state.types.indexOf(book.resourceType) === -1) {
        return false;
      }

      if (state.formats.length) {
        var formats = getFormats(book);
        var matchesFormat = state.formats.some(function (format) {
          return formats.indexOf(format) !== -1;
        });

        if (!matchesFormat) {
          return false;
        }
      }

      return true;
    });

    results = sortBooks(results);

    renderGrid(results);
    updateCount(results.length);
    renderActiveFilters();
    syncURL();
  }

  function sortBooks(books) {
    return books.slice().sort(function (a, b) {
      switch (state.sort) {
        case "title-desc":
          return b.title.localeCompare(a.title);
        case "author-asc":
          return String(a.author || "").localeCompare(String(b.author || "")) ||
            a.title.localeCompare(b.title);
        case "newest":
          return dateValue(b.dateAdded) - dateValue(a.dateAdded) ||
            a.title.localeCompare(b.title);
        case "oldest":
          return dateValue(a.dateAdded) - dateValue(b.dateAdded) ||
            a.title.localeCompare(b.title);
        case "title-asc":
        default:
          return a.title.localeCompare(b.title);
      }
    });
  }

  function dateValue(date) {
    var parsed = Date.parse(String(date || ""));
    return isNaN(parsed) ? 0 : parsed;
  }

  /* -------------------------------------------------------
     Rendering
     ------------------------------------------------------- */
  function renderGrid(books) {
    if (!books.length) {
      elements.grid.innerHTML = createEmptyState();
      return;
    }

    elements.grid.innerHTML = books.map(createCatalogueCard).join("");
  }

  function createCatalogueCard(book) {
    var cover = window.LibraryAPI.resolvePath(book.cover);
    var detailsHref = window.LibraryAPI.resolvePath("pages/book-details.html") +
      "?id=" + encodeURIComponent(book.id);
    var formats = getFormats(book);
    var availabilityParts = [book.availability].concat(formats).filter(Boolean);
    var availability = availabilityParts.map(escapeHTML).join(
      ' <span aria-hidden="true">·</span> '
    );
    var author = formatAuthor(book.author);

    return (
      '<a class="book-card catalogue-card" href="' + escapeHTML(detailsHref) + '"' +
      ' data-book-id="' + escapeHTML(book.id) + '" aria-haspopup="dialog">' +
        '<img class="book-cover" src="' + escapeHTML(cover) + '"' +
        ' alt="' + escapeHTML("Cover of " + book.title + (book.author ? " by " + book.author : "")) + '"' +
        ' width="400" height="600" loading="lazy">' +
        '<div class="book-info">' +
          '<h3 class="book-title">' + escapeHTML(book.title) + "</h3>" +
          (author ? '<p class="book-author">' + escapeHTML(author) + "</p>" : "") +
          '<span class="' + escapeHTML(getBadgeClass(book.category)) + '">' +
            escapeHTML(book.category) +
          "</span>" +
          '<p class="book-availability">' + availability + "</p>" +
        "</div>" +
      "</a>"
    );
  }

  function createEmptyState() {
    var title = state.query
      ? "No resources found for “" + state.query + "”"
      : "No resources match these filters";

    return (
      '<div class="catalogue-empty">' +
        '<p class="catalogue-empty-title">' + escapeHTML(title) + "</p>" +
        "<p>Try a different keyword, remove a filter, or clear everything to browse the full library.</p>" +
        '<button class="btn btn-outline" type="button" data-clear-filters>Clear all filters</button>' +
      "</div>"
    );
  }

  function updateCount(shown) {
    var total = state.books.length;
    var active = hasActiveFilters();
    var label = total === 1 ? "resource" : "resources";

    if (!total) {
      elements.count.textContent = "No resources available";
      return;
    }

    if (!active && shown === total) {
      elements.count.textContent = "Showing all " + total + " " + label;
      return;
    }

    elements.count.textContent =
      "Showing " + shown + " of " + total + " " + label;
  }

  function hasActiveFilters() {
    return Boolean(
      state.query ||
      state.categories.length ||
      state.types.length ||
      state.formats.length
    );
  }

  function renderActiveFilters() {
    if (!elements.activeFilters) {
      return;
    }

    var chips = [];

    if (state.query) {
      chips.push(createFilterChip("query", state.query, "Search: “" + state.query + "”"));
    }

    state.categories.forEach(function (value) {
      chips.push(createFilterChip("category", value, value));
    });

    state.types.forEach(function (value) {
      chips.push(createFilterChip("type", value, value));
    });

    state.formats.forEach(function (value) {
      chips.push(createFilterChip("format", value, value));
    });

    if (!chips.length) {
      elements.activeFilters.hidden = true;
      elements.activeFilters.innerHTML = "";
      return;
    }

    elements.activeFilters.innerHTML =
      '<span class="active-filters-label">Active:</span>' + chips.join("");
    elements.activeFilters.hidden = false;
  }

  function createFilterChip(kind, value, label) {
    return (
      '<span class="filter-chip">' +
        escapeHTML(label) +
        '<button type="button" data-remove-kind="' + escapeHTML(kind) + '"' +
        ' data-remove-value="' + escapeHTML(value) + '"' +
        ' aria-label="Remove ' + escapeHTML(label) + ' filter">&times;</button>' +
      "</span>"
    );
  }

  function setupActiveFilters() {
    if (!elements.activeFilters) {
      return;
    }

    elements.activeFilters.addEventListener("click", function (event) {
      var button = event.target.closest("[data-remove-kind]");

      if (!button) {
        return;
      }

      removeFilter(
        button.getAttribute("data-remove-kind"),
        button.getAttribute("data-remove-value")
      );
    });
  }

  function removeFilter(kind, value) {
    if (kind === "query") {
      state.query = "";
      if (elements.searchInput) {
        elements.searchInput.value = "";
      }
    } else if (kind === "category") {
      state.categories = withoutValue(state.categories, value);
      uncheckValue("category", value);
    } else if (kind === "type") {
      state.types = withoutValue(state.types, value);
      uncheckValue("type", value);
    } else if (kind === "format") {
      state.formats = withoutValue(state.formats, value);
      uncheckValue("format", value);
    }

    applyFilters();
  }

  function withoutValue(values, value) {
    return values.filter(function (item) {
      return item !== value;
    });
  }

  function uncheckValue(name, value) {
    var input = elements.filtersForm.querySelector(
      'input[name="' + name + '"][value="' + cssEscape(value) + '"]'
    );

    if (input) {
      input.checked = false;
    }
  }

  /* -------------------------------------------------------
     Book details and empty-state actions
     ------------------------------------------------------- */
  function setupGrid() {
    if (!elements.grid) {
      return;
    }

    elements.grid.addEventListener("click", function (event) {
      if (event.target.closest("[data-clear-filters]")) {
        clearAllFilters();
        return;
      }

      var link = event.target.closest("[data-book-id]");

      if (!link) {
        return;
      }

      var book = state.books.find(function (item) {
        return item.id === link.getAttribute("data-book-id");
      });

      if (book && window.BookModal && window.BookModal.open(book, link)) {
        event.preventDefault();
      }
    });
  }

  /* -------------------------------------------------------
     URL and status helpers
     ------------------------------------------------------- */
  function syncURL() {
    if (!window.history || !window.history.replaceState) {
      return;
    }

    var params = new URLSearchParams();

    if (state.query) {
      params.set("q", state.query);
    }
    state.categories.forEach(function (value) {
      params.append("category", value);
    });
    state.types.forEach(function (value) {
      params.append("type", value);
    });
    state.formats.forEach(function (value) {
      params.append("format", value);
    });
    if (state.sort !== "title-asc") {
      params.set("sort", state.sort);
    }

    var query = params.toString();
    var url = window.location.pathname + (query ? "?" + query : "");

    try {
      window.history.replaceState(null, "", url);
    } catch (error) {
      /* file:// browsers may not allow history updates; ignore. */
    }
  }

  function scrollToResults() {
    var target = document.getElementById("catalogue-results");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (target) {
      target.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });
    }
  }

  function setStatus(message) {
    if (!elements.status) {
      return;
    }

    elements.status.hidden = false;
    elements.status.classList.remove("status-message--error");
    elements.status.textContent = message;
  }

  function showStatus(message, isError) {
    if (!elements.status) {
      return;
    }

    elements.status.hidden = false;
    elements.status.classList.toggle("status-message--error", Boolean(isError));
    elements.status.textContent = message;
  }

  function hideStatus() {
    if (elements.status) {
      elements.status.hidden = true;
    }
  }

  /* -------------------------------------------------------
     Small helpers
     ------------------------------------------------------- */
  function getFormats(book) {
    if (Array.isArray(book.format)) {
      return book.format.filter(Boolean);
    }
    return book.format ? [book.format] : [];
  }

  function getBadgeClass(category) {
    var slug = String(category || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    return slug ? "genre-badge genre-badge--" + slug : "genre-badge";
  }

  function formatAuthor(author) {
    if (!author) {
      return "";
    }
    return /^various authors$/i.test(author) ? author : "by " + author;
  }

  function cssEscape(value) {
    if (window.CSS && typeof window.CSS.escape === "function") {
      return window.CSS.escape(value);
    }
    return String(value).replace(/["\\]/g, "\\$&");
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return ESCAPE_MAP[character];
    });
  }
})();
