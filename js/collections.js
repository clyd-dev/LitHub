/* =========================================================
   Digital Library & Information Hub — AB English Program
   collections.js
   ---------------------------------------------------------
   Fills each collection card with a live count from the shared
   library data. Nothing is hard-coded, so the counts stay
   accurate when records are added or removed.
   ========================================================= */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    var counters = document.querySelectorAll("[data-collection-count]");

    if (!counters.length || !window.LibraryAPI) {
      return;
    }

    window.LibraryAPI.load()
      .then(function (books) {
        Array.prototype.forEach.call(counters, function (element) {
          var kind = element.getAttribute("data-filter-kind");
          var value = normalize(element.getAttribute("data-filter-value"));
          var count = books.filter(function (book) {
            return matches(book, kind, value);
          }).length;

          element.textContent = count === 0
            ? "No titles yet"
            : count === 1
              ? "1 title"
              : count + " titles";
        });
      })
      .catch(function (error) {
        /* Leave the fallback label in place if the data cannot load. */
        console.error("Collection counts could not be loaded:", error);
      });
  }

  function matches(book, kind, value) {
    if (kind === "category") {
      return normalize(book.category) === value;
    }

    if (kind === "type") {
      return normalize(book.resourceType) === value;
    }

    if (kind === "format") {
      return getFormats(book).some(function (format) {
        return normalize(format) === value;
      });
    }

    return false;
  }

  function getFormats(book) {
    if (Array.isArray(book.format)) {
      return book.format.filter(Boolean);
    }
    return book.format ? [book.format] : [];
  }

  function normalize(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }
})();
