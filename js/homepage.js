/* =========================================================
   Digital Library & Information Hub — AB English Program
   homepage.js
   ---------------------------------------------------------
   Homepage behaviour:
   - render featured books from data/library-data.js
   - search the shared library data from the hero search bar
   - open the shared book details modal
   ========================================================= */

(function () {
  "use strict";

  var state = {
    books: [],
    loaded: false,
    loadError: false,
    initPromise: null
  };

  var elements = {};
  var ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    cacheElements();
    setupBookLinks();
    setupSearch();

    state.initPromise = loadHomepageData();
  }

  function cacheElements() {
    elements.featuredGrid = document.getElementById("featured-books");
    elements.featuredStatus = document.getElementById("featured-status");
    elements.searchForm = document.querySelector(".hero-search");
    elements.searchInput = document.getElementById("hero-search-input");
    elements.searchSection = document.getElementById("search-results-section");
    elements.searchTitle = document.getElementById("search-results-title");
    elements.searchSummary = document.getElementById("search-results-summary");
    elements.searchResults = document.getElementById("search-results");
    elements.clearSearch = document.getElementById("clear-search");
  }

  /* -------------------------------------------------------
     Library data
     ------------------------------------------------------- */
  function loadHomepageData() {
    if (elements.featuredStatus) {
      elements.featuredStatus.hidden = false;
      elements.featuredStatus.textContent = "Loading featured books…";
      elements.featuredStatus.classList.remove("status-message--error");
    }

    return window.LibraryAPI.load()
      .then(function (books) {
        state.books = books;
        state.loaded = true;
        state.loadError = false;
        renderFeaturedBooks();

        if (elements.featuredStatus) {
          elements.featuredStatus.hidden = true;
        }
      })
      .catch(function (error) {
        state.loadError = true;

        if (elements.featuredStatus) {
          elements.featuredStatus.hidden = false;
          elements.featuredStatus.textContent =
            "The library data could not be loaded. Please make sure data/library-data.js is present, then reload the page.";
          elements.featuredStatus.classList.add("status-message--error");
        }

        console.error("Library data error:", error);
      });
  }

  function renderFeaturedBooks() {
    if (!elements.featuredGrid) {
      return;
    }

    var featured = state.books.filter(function (book) {
      return book.featured;
    }).slice(0, 4);

    if (!featured.length) {
      elements.featuredGrid.innerHTML =
        '<p class="status-message">No featured books are available yet.</p>';
      return;
    }

    elements.featuredGrid.innerHTML = featured.map(createBookCard).join("");
  }

  function createBookCard(book) {
    var cover = window.LibraryAPI.resolvePath(book.cover);
    var detailsHref = window.LibraryAPI.resolvePath("pages/book-details.html") +
      "?id=" + encodeURIComponent(book.id);
    var formats = getFormats(book);
    var availabilityParts = [book.availability].concat(formats).filter(Boolean);
    var availability = availabilityParts.map(escapeHTML).join(
      ' <span aria-hidden="true">·</span> '
    );
    var author = book.author ? " by " + book.author : "";

    return (
      '<a class="book-card" href="' + escapeHTML(detailsHref) + '"' +
      ' data-book-id="' + escapeHTML(book.id) + '"' +
      ' aria-haspopup="dialog">' +
        '<img class="book-cover" src="' + escapeHTML(cover) + '"' +
        ' alt="' + escapeHTML("Cover of " + book.title + author) + '"' +
        ' width="400" height="600">' +
        '<div class="book-info">' +
          '<h3 class="book-title">' + escapeHTML(book.title) + "</h3>" +
          '<span class="' + escapeHTML(getBadgeClass(book.category)) + '">' +
            escapeHTML(book.category) +
          "</span>" +
          '<p class="book-availability">' + availability + "</p>" +
        "</div>" +
      "</a>"
    );
  }

  /* -------------------------------------------------------
     Search
     ------------------------------------------------------- */
  function setupSearch() {
    if (!elements.searchForm || !elements.searchSection) {
      return;
    }

    elements.searchForm.addEventListener("submit", handleSearchSubmit);

    if (elements.clearSearch) {
      elements.clearSearch.addEventListener("click", clearSearch);
    }

    if (elements.searchResults) {
      elements.searchResults.addEventListener("click", handleBookLinkClick);
    }
  }

  function handleSearchSubmit(event) {
    event.preventDefault();

    var query = elements.searchInput.value.trim();

    whenLibraryReady(function () {
      runSearch(query);
    });
  }

  /**
   * Run a callback once the library data is available, showing a small
   * loading or error state in the results area if necessary.
   */
  function whenLibraryReady(callback) {
    if (state.loaded) {
      callback();
      return;
    }

    if (state.loadError) {
      showSearchMessage(
        "Library unavailable",
        "The library data could not be loaded. Please make sure data/library-data.js is present, then reload the page."
      );
      return;
    }

    showSearchMessage("Loading the library…", "Please wait a moment while the catalogue loads.");
    var pending = state.initPromise || loadHomepageData();

    pending.then(function () {
      if (state.loaded) {
        callback();
      } else {
        showSearchMessage(
          "Library unavailable",
          "The library data could not be loaded. Please make sure data/library-data.js is present, then reload the page."
        );
      }
    });
  }

  function runSearch(query) {
    var cleanQuery = query.trim();

    if (!cleanQuery) {
      showSearchMessage(
        "Enter a title, author, category, or keyword to begin.",
        "You can search for a book title, an author, a genre, or a topic such as poetry or grammar."
      );
      return;
    }

    var results = window.LibraryAPI.search(state.books, cleanQuery);
    var resultHtml;

    if (!results.length) {
      resultHtml =
        '<div class="results-empty">' +
          '<p class="results-empty-title">No matching resources found</p>' +
          "<p>Try a different spelling, a shorter keyword, or browse the full library.</p>" +
          '<a class="btn btn-outline" href="' +
            escapeHTML(window.LibraryAPI.resolvePath("pages/catalogue.html")) +
          '">Browse the Catalogue</a>' +
        "</div>";

      displayResults("No results found for “" + cleanQuery + "”.", resultHtml);
      return;
    }

    var countLabel = results.length === 1 ? "result" : "results";
    resultHtml = results.map(createResultCard).join("");

    displayResults(
      results.length + " " + countLabel + " for “" + cleanQuery + "”",
      resultHtml
    );
  }

  function createResultCard(book) {
    var cover = window.LibraryAPI.resolvePath(book.cover);
    var detailsHref = window.LibraryAPI.resolvePath("pages/book-details.html") +
      "?id=" + encodeURIComponent(book.id);
    var meta = [book.category, book.resourceType].filter(Boolean).map(escapeHTML).join(" · ");
    var author = formatAuthor(book.author);

    return (
      '<a class="result-card" href="' + escapeHTML(detailsHref) + '"' +
      ' data-book-id="' + escapeHTML(book.id) + '"' +
      ' aria-haspopup="dialog">' +
        '<img class="result-cover" src="' + escapeHTML(cover) + '"' +
        ' alt="' + escapeHTML("Cover of " + book.title) + '"' +
        ' width="400" height="600" loading="lazy">' +
        '<div class="result-info">' +
          '<p class="result-kicker">' + meta + "</p>" +
          '<h3 class="result-title">' + escapeHTML(book.title) + "</h3>" +
          '<p class="result-author">' + escapeHTML(author) + "</p>" +
          '<p class="result-description">' +
            escapeHTML(truncate(book.description, 150)) +
          "</p>" +
          '<span class="result-action">View details' +
            '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M4 12h16M14 6l6 6-6 6"></path>' +
            "</svg>" +
          "</span>" +
        "</div>" +
      "</a>"
    );
  }

  function displayResults(summary, html) {
    elements.searchSection.hidden = false;
    elements.searchTitle.textContent = "Search Results";
    elements.searchSummary.textContent = summary;
    elements.searchResults.innerHTML = html;
    revealSearchResults();
  }

  function showSearchMessage(summary, message) {
    elements.searchSection.hidden = false;
    elements.searchTitle.textContent = "Search Results";
    elements.searchSummary.textContent = summary;
    elements.searchResults.innerHTML =
      '<div class="results-empty"><p>' + escapeHTML(message) + "</p></div>";
    revealSearchResults();
  }

  function revealSearchResults() {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    elements.searchSection.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start"
    });

    /* Move focus to the results for keyboard and screen-reader users. */
    elements.searchSection.focus({ preventScroll: true });
  }

  function clearSearch() {
    elements.searchSection.hidden = true;
    elements.searchResults.innerHTML = "";
    elements.searchSummary.textContent = "";
    elements.searchTitle.textContent = "Search Results";
    elements.searchInput.value = "";
    elements.searchInput.focus();
  }

  /* -------------------------------------------------------
     Book details modal (shared component)
     ------------------------------------------------------- */
  function setupBookLinks() {
    if (elements.featuredGrid) {
      elements.featuredGrid.addEventListener("click", handleBookLinkClick);
    }
  }

  function handleBookLinkClick(event) {
    var link = event.target.closest("[data-book-id]");

    if (!link) {
      return;
    }

    if (openBookDetails(link.getAttribute("data-book-id"), link)) {
      event.preventDefault();
    }
  }

  function openBookDetails(bookId, trigger) {
    var book = state.books.find(function (item) {
      return item.id === bookId;
    });

    if (!book || !window.BookModal) {
      return false;
    }

    return window.BookModal.open(book, trigger);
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

  function truncate(text, maxLength) {
    var value = String(text || "");

    if (value.length <= maxLength) {
      return value;
    }

    return value.slice(0, maxLength).replace(/\s+\S*$/, "") + "…";
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return ESCAPE_MAP[character];
    });
  }
})();
