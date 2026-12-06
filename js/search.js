/* =========================================================
   Digital Library & Information Hub — AB English Program
   search.js
   ---------------------------------------------------------
   Shared library-data loader and search helpers used by
   the homepage and the catalogue page.

   Exposed to other scripts as window.LibraryAPI:
     LibraryAPI.load()          -> Promise<Array of resources>
     LibraryAPI.search(books, q)
     LibraryAPI.resolvePath(p)
   ========================================================= */

(function () {
  "use strict";

  var siteRoot = (document.documentElement.getAttribute("data-root") || ".").replace(/\/$/, "");
  var loadPromise = null;

  /**
   * Turn a site-relative path from the library data into a usable URL.
   * On the homepage data-root="."; nested pages can use data-root="..".
   */
  function resolvePath(path) {
    if (!path) {
      return "";
    }

    /* Leave full URLs, protocol-relative URLs, and root-relative paths alone. */
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\/)/i.test(path)) {
      return path;
    }

    return siteRoot + "/" + path.replace(/^\.?\//, "");
  }

  /**
   * Load the shared library data once and remember the promise.
   * data/library-data.js sets window.LIBRARY_DATA, so this works
   * over http:// and when index.html is opened through file://.
   */
  function loadLibrary() {
    if (!loadPromise) {
      loadPromise = Promise.resolve().then(function () {
        var payload = window.LIBRARY_DATA;

        if (!payload || !Array.isArray(payload.resources)) {
          throw new Error(
            "Library data is missing or not in the expected format. Check data/library-data.js."
          );
        }

        return payload.resources;
      });
    }

    return loadPromise;
  }

  /**
   * Lowercase and tidy a value for simple, case-insensitive matching.
   */
  function normalize(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Search across title, author, category, type, description, keywords,
   * and publication year. Every word in the query must match somewhere.
   */
  function searchLibrary(resources, query) {
    var phrase = normalize(query);

    if (!phrase || !Array.isArray(resources)) {
      return [];
    }

    var tokens = phrase.split(" ").filter(Boolean);
    var matches = [];

    resources.forEach(function (book) {
      var title = normalize(book.title);
      var author = normalize(book.author);
      var category = normalize(book.category);
      var type = normalize(book.resourceType);
      var description = normalize(book.description);
      var keywords = normalize(
        Array.isArray(book.keywords) ? book.keywords.join(" ") : book.keywords
      );
      var year = String(book.publicationYear || "");
      var haystack = [title, author, category, type, description, keywords, year].join(" ");

      var matchesEveryWord = tokens.every(function (token) {
        return haystack.indexOf(token) !== -1;
      });

      if (!matchesEveryWord) {
        return;
      }

      var score = 0;

      if (title === phrase) {
        score += 100;
      } else if (title.indexOf(phrase) === 0) {
        score += 60;
      } else if (title.indexOf(phrase) !== -1) {
        score += 40;
      }

      if (author.indexOf(phrase) !== -1) {
        score += 30;
      }
      if (category.indexOf(phrase) !== -1) {
        score += 20;
      }
      if (keywords.indexOf(phrase) !== -1) {
        score += 15;
      }
      if (type.indexOf(phrase) !== -1) {
        score += 10;
      }

      tokens.forEach(function (token) {
        if (title.indexOf(token) !== -1) {
          score += 8;
        }
        if (author.indexOf(token) !== -1) {
          score += 5;
        }
        if (keywords.indexOf(token) !== -1) {
          score += 3;
        }
        if (description.indexOf(token) !== -1) {
          score += 1;
        }
      });

      matches.push({ book: book, score: score });
    });

    matches.sort(function (a, b) {
      return b.score - a.score || a.book.title.localeCompare(b.book.title);
    });

    return matches.map(function (entry) {
      return entry.book;
    });
  }

  window.LibraryAPI = {
    load: loadLibrary,
    search: searchLibrary,
    resolvePath: resolvePath
  };
})();
