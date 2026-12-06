/* =========================================================
   Digital Library & Information Hub — AB English Program
   book-details.js
   ---------------------------------------------------------
   Renders a standalone resource record from the shared data
   file. The page reads ?id=<record-id> and shows the full
   metadata, access actions, and related titles.
   ========================================================= */

(function () {
  "use strict";

  var ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    var root = document.getElementById("detail-root");

    if (!root || !window.LibraryAPI) {
      return;
    }

    var params = new URLSearchParams(window.location.search);
    var id = String(params.get("id") || "").trim();

    if (!id) {
      renderNotFound(
        "No resource was specified",
        "Open a title from the catalogue to see its complete record."
      );
      return;
    }

    window.LibraryAPI.load()
      .then(function (books) {
        var book = books.find(function (item) {
          return item.id === id;
        });

        if (!book) {
          renderNotFound(
            "We couldn't find that resource",
            "The link may be incomplete, or the record may have been removed from the catalogue."
          );
          return;
        }

        renderBook(book, books);
      })
      .catch(function (error) {
        renderNotFound(
          "The library data could not be loaded",
          "Please make sure data/library-data.js is present, then reload the page."
        );
        console.error("Library data error:", error);
      });
  }

  function renderBook(book, books) {
    var root = document.getElementById("detail-root");
    var crumb = document.getElementById("detail-crumb");
    var cover = window.LibraryAPI.resolvePath(book.cover);
    var formats = getFormats(book);
    var author = formatAuthor(book.author);
    var formatText = formats.length ? formats.join(", ") : "Not specified";
    var yearText = book.publicationYear || "Not listed";
    var addedText = formatDate(book.dateAdded);
    var actions = createActions(book);
    var coverFormats = formats.length
      ? formats.map(function (format) {
          return '<span class="format-chip">' + escapeHTML(format) + "</span>";
        }).join("")
      : '<span class="format-chip">Not specified</span>';
    var note = book.placeholder
      ? "This is a sample catalogue record. The cover artwork is a placeholder, not a scanned published cover."
      : "Record details are provided for discovery and citation. Check the rights note before reusing the text.";

    root.innerHTML =
      '<div class="detail-layout">' +
        '<aside class="detail-cover-panel">' +
          '<img class="detail-cover" src="' + escapeHTML(cover) + '"' +
          ' alt="' + escapeHTML("Cover of " + book.title + (book.author ? " by " + book.author : "")) + '"' +
          ' width="400" height="600">' +
          '<div class="detail-cover-formats">' + coverFormats + "</div>" +
          (book.placeholder
            ? '<p class="detail-cover-note">Placeholder cover artwork for a sample record.</p>'
            : "") +
        "</aside>" +
        '<div class="detail-body">' +
          '<p class="detail-kicker">' +
            escapeHTML([book.category, book.resourceType].filter(Boolean).join(" · ")) +
          "</p>" +
          '<h1 class="detail-title">' + escapeHTML(book.title) + "</h1>" +
          (author ? '<p class="detail-author">' + escapeHTML(author) + "</p>" : "") +
          '<div class="detail-badges">' +
            '<span class="' + escapeHTML(getBadgeClass(book.category)) + '">' +
              escapeHTML(book.category) +
            "</span>" +
            '<span class="detail-type-badge">' + escapeHTML(book.resourceType) + "</span>" +
          "</div>" +
          '<p class="detail-description">' + escapeHTML(book.description) + "</p>" +
          '<dl class="detail-meta-grid">' +
            createMetaItem("Author", book.author || "Not listed") +
            createMetaItem("Publication year", yearText) +
            createMetaItem("Category", book.category || "Not listed") +
            createMetaItem("Resource type", book.resourceType || "Not listed") +
            createMetaItem("Formats", formatText) +
            createMetaItem("Availability", book.availability || "Not specified") +
            createMetaItem("Rights", book.rights || "Not specified") +
            createMetaItem("Added to library", addedText) +
          "</dl>" +
          '<div class="detail-actions">' + actions +
            '<a class="btn btn-outline" href="catalogue.html">Back to catalogue</a>' +
          "</div>" +
          createCitationBox(book) +
          '<p class="detail-note">' + escapeHTML(note) + "</p>" +
        "</div>" +
      "</div>";

    setupCitationCopy();

    if (crumb) {
      crumb.textContent = book.title;
    }

    document.title = book.title + " — Digital Library & Information Hub";
    updateMetaDescription(book.description);
    renderRelated(book, books);
  }

  function createMetaItem(label, value) {
    return (
      '<div class="detail-meta-item">' +
        '<dt class="detail-meta-label">' + escapeHTML(label) + "</dt>" +
        '<dd class="detail-meta-value">' + escapeHTML(value) + "</dd>" +
      "</div>"
    );
  }

  function createActions(book) {
    var actions = "";

    if (book.readUrl) {
      actions +=
        '<a class="btn btn-primary" href="' +
        escapeHTML(window.LibraryAPI.resolvePath(book.readUrl)) + '"' +
        externalLinkAttributes(book.readUrl) + ">Read now</a>";
    }

    if (book.downloadUrl) {
      actions +=
        '<a class="btn btn-outline" href="' +
        escapeHTML(window.LibraryAPI.resolvePath(book.downloadUrl)) + '"' +
        externalLinkAttributes(book.downloadUrl) + " download>Download</a>";
    }

    if (!actions) {
      actions =
        '<div class="detail-unavailable">' +
          "<strong>Reading copy coming soon</strong>" +
          "<span>A reading copy is not available for this record yet.</span>" +
        "</div>";
    }

    return actions;
  }

  function createCitationBox(book) {
    var citation = buildMlaCitation(book);

    return (
      '<section class="citation-box" aria-labelledby="detail-citation-title">' +
        '<div class="citation-box-head">' +
          '<h2 id="detail-citation-title">Suggested MLA Citation</h2>' +
          '<button class="citation-copy-btn no-print" id="copy-citation-btn" type="button" data-citation="' + escapeHTML(citation) + '">' +
            "Copy citation" +
          "</button>" +
        "</div>" +
        '<p class="citation-box-text" id="detail-citation-text">' + escapeHTML(citation) + "</p>" +
        '<p class="citation-copy-status" id="citation-copy-status" role="status" aria-live="polite"></p>' +
      "</section>"
    );
  }

  function buildMlaCitation(book) {
    var authorPart = formatMlaAuthor(book.author);
    var isArticle = /article/i.test(String(book.resourceType || ""));
    var titlePart = isArticle
      ? "“" + book.title + ".”"
      : book.title + ".";
    var parts = [];

    if (authorPart) {
      parts.push(authorPart);
    }
    parts.push(titlePart);
    parts.push("Digital Library & Information Hub, AB English Program" + (book.publicationYear ? ", " + book.publicationYear : "") + ".");

    return parts.join(" ");
  }

  function formatMlaAuthor(author) {
    var clean = String(author || "").trim();
    if (!clean || /^various authors$/i.test(clean)) {
      return clean ? clean + "." : "";
    }
    var words = clean.split(/\s+/);
    if (words.length < 2) {
      return clean + ".";
    }
    var last = words.pop();
    return last + ", " + words.join(" ") + ".";
  }

  function setupCitationCopy() {
    var button = document.getElementById("copy-citation-btn");
    var status = document.getElementById("citation-copy-status");
    if (!button || !status) {
      return;
    }

    button.addEventListener("click", function () {
      var text = button.getAttribute("data-citation") || "";
      if (!text) {
        return;
      }

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(text).then(function () {
          status.textContent = "MLA citation copied to clipboard.";
        }).catch(function () {
          fallbackCopy(text, status);
        });
      } else {
        fallbackCopy(text, status);
      }
    });
  }

  function fallbackCopy(text, status) {
    try {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      status.textContent = "MLA citation copied to clipboard.";
    } catch (e) {
      status.textContent = "Select the citation text above to copy it.";
    }
  }

  function renderRelated(book, books) {
    var section = document.getElementById("related-section");
    var grid = document.getElementById("related-grid");
    var heading = document.getElementById("related-title");

    if (!section || !grid) {
      return;
    }

    var sameCategory = books.filter(function (item) {
      return item.id !== book.id &&
        String(item.category || "").toLowerCase() ===
          String(book.category || "").toLowerCase();
    });

    var others = books.filter(function (item) {
      return item.id !== book.id && sameCategory.indexOf(item) === -1;
    }).sort(function (a, b) {
      return dateValue(b.dateAdded) - dateValue(a.dateAdded) ||
        a.title.localeCompare(b.title);
    });

    var related = sameCategory.concat(others).slice(0, 3);

    if (!related.length) {
      section.hidden = true;
      return;
    }

    var onlySameCategory = related.every(function (item) {
      return sameCategory.indexOf(item) !== -1;
    });

    if (heading) {
      heading.textContent = onlySameCategory
        ? "More in " + book.category
        : "More to explore";
    }

    grid.innerHTML = related.map(createRelatedCard).join("");
    section.hidden = false;
  }

  function createRelatedCard(book) {
    var cover = window.LibraryAPI.resolvePath(book.cover);
    var author = formatAuthor(book.author);
    var href = "book-details.html?id=" + encodeURIComponent(book.id);
    var meta = [book.resourceType].concat(getFormats(book)).filter(Boolean)
      .map(escapeHTML)
      .join(' <span aria-hidden="true">·</span> ');

    return (
      '<a class="book-card" href="' + escapeHTML(href) + '">' +
        '<img class="book-cover" src="' + escapeHTML(cover) + '"' +
        ' alt="' + escapeHTML("Cover of " + book.title + (book.author ? " by " + book.author : "")) + '"' +
        ' width="400" height="600" loading="lazy">' +
        '<div class="book-info">' +
          '<h3 class="book-title">' + escapeHTML(book.title) + "</h3>" +
          (author ? '<p class="book-author">' + escapeHTML(author) + "</p>" : "") +
          '<span class="' + escapeHTML(getBadgeClass(book.category)) + '">' +
            escapeHTML(book.category) +
          "</span>" +
          '<p class="book-availability">' + meta + "</p>" +
        "</div>" +
      "</a>"
    );
  }

  function renderNotFound(title, message) {
    var root = document.getElementById("detail-root");
    var crumb = document.getElementById("detail-crumb");
    var related = document.getElementById("related-section");

    if (!root) {
      return;
    }

    root.innerHTML =
      '<div class="detail-error">' +
        '<p class="eyebrow">Resource not found</p>' +
        "<h1>" + escapeHTML(title) + "</h1>" +
        "<p>" + escapeHTML(message) + "</p>" +
        '<div class="page-actions">' +
          '<a class="btn btn-primary" href="catalogue.html">Browse the catalogue</a>' +
          '<a class="btn btn-outline" href="collections.html">View collections</a>' +
        "</div>" +
      "</div>";

    if (crumb) {
      crumb.textContent = "Resource not found";
    }

    if (related) {
      related.hidden = true;
    }

    document.title = "Resource Not Found — Digital Library & Information Hub";
    updateMetaDescription("The requested library resource could not be found.");
  }

  function updateMetaDescription(text) {
    var meta = document.querySelector('meta[name="description"]');

    if (!meta) {
      return;
    }

    var clean = String(text || "").replace(/\s+/g, " ").trim();
    meta.setAttribute(
      "content",
      clean.length > 157 ? clean.slice(0, 157).trimEnd() + "…" : clean
    );
  }

  function formatDate(value) {
    if (!value) {
      return "Not listed";
    }

    var date = new Date(value + "T00:00:00");

    if (isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function dateValue(value) {
    var parsed = Date.parse(String(value || ""));
    return isNaN(parsed) ? 0 : parsed;
  }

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

  function externalLinkAttributes(url) {
    return /^(?:https?:)?\/\//i.test(url)
      ? ' target="_blank" rel="noopener noreferrer"'
      : "";
  }

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return ESCAPE_MAP[character];
    });
  }
})();
