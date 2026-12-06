/* =========================================================
   Digital Library & Information Hub — AB English Program
   book-modal.js
   ---------------------------------------------------------
   Shared book-details modal used by the homepage and the
   catalogue page. Each page includes the same <dialog> markup
   and loads this script before its page controller.

   Exposed as window.BookModal:
     BookModal.open(book, trigger) -> boolean
     BookModal.close()
     BookModal.isOpen()
   ========================================================= */

(function () {
  "use strict";

  var elements = {};
  var lastTrigger = null;
  var ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };

  function init() {
    if (elements.modal) {
      return;
    }

    elements.modal = document.getElementById("book-modal");
    elements.content = document.getElementById("book-modal-content");
    elements.closeButton = document.getElementById("book-modal-close");

    if (!elements.modal || !elements.content || !elements.closeButton) {
      return;
    }

    elements.closeButton.addEventListener("click", close);

    elements.modal.addEventListener("click", function (event) {
      /* Clicks on the backdrop target the dialog itself. */
      if (event.target === elements.modal) {
        close();
      }
    });

    elements.modal.addEventListener("close", handleClosed);
  }

  function open(book, trigger) {
    init();

    if (!book || !elements.modal || !elements.content) {
      return false;
    }

    lastTrigger = trigger || document.activeElement;
    elements.content.innerHTML = createContent(book);

    if (typeof elements.modal.showModal === "function") {
      elements.modal.showModal();
    } else {
      elements.modal.setAttribute("open", "");
    }

    document.body.classList.add("modal-open");
    return true;
  }

  function close() {
    if (!elements.modal) {
      return;
    }

    if (typeof elements.modal.close === "function") {
      elements.modal.close();
    } else {
      elements.modal.removeAttribute("open");
      handleClosed();
    }
  }

  function isOpen() {
    return Boolean(elements.modal && elements.modal.open);
  }

  function handleClosed() {
    document.body.classList.remove("modal-open");

    if (lastTrigger && document.body.contains(lastTrigger)) {
      lastTrigger.focus();
    }

    lastTrigger = null;
  }

  function createContent(book) {
    var formats = getFormats(book);
    var cover = resolvePath(book.cover);
    var author = formatAuthor(book.author);
    var yearText = book.publicationYear
      ? "First published " + escapeHTML(book.publicationYear)
      : "Publication year not listed";
    var formatChips = formats.length
      ? formats.map(function (format) {
          return '<span class="format-chip">' + escapeHTML(format) + "</span>";
        }).join("")
      : '<span class="format-chip">Not specified</span>';
    var actions = createActions(book);
    var recordNotes = [];

    if (book.rights) {
      recordNotes.push("Rights: " + escapeHTML(book.rights) + ".");
    }
    if (book.placeholder) {
      recordNotes.push("This is a sample catalogue record; the cover artwork is a placeholder.");
    }

    return (
      '<div class="modal-book">' +
        '<div class="modal-cover-wrap">' +
          '<img class="modal-cover" src="' + escapeHTML(cover) + '"' +
          ' alt="' + escapeHTML("Cover of " + book.title + (book.author ? " by " + book.author : "")) + '"' +
          ' width="400" height="600">' +
        "</div>" +
        '<div class="modal-details">' +
          '<p class="modal-kicker">' +
            escapeHTML([book.category, book.resourceType].filter(Boolean).join(" · ")) +
          "</p>" +
          '<h2 class="modal-title" id="book-modal-title">' + escapeHTML(book.title) + "</h2>" +
          '<p class="modal-author">' + escapeHTML(author) + "</p>" +
          '<div class="modal-badges">' +
            '<span class="' + escapeHTML(getBadgeClass(book.category)) + '">' +
              escapeHTML(book.category) +
            "</span>" +
            '<span class="modal-year">' + yearText + "</span>" +
            (book.placeholder ? '<span class="modal-sample">Sample record</span>' : "") +
          "</div>" +
          '<p class="modal-description">' + escapeHTML(book.description) + "</p>" +
          '<div class="modal-block">' +
            '<p class="modal-label">Available formats</p>' +
            '<div class="format-chips">' + formatChips + "</div>" +
          "</div>" +
          '<p class="modal-availability">' +
            '<span class="availability-dot" aria-hidden="true"></span>' +
            escapeHTML(book.availability || "Availability not specified") +
          "</p>" +
          '<div class="modal-actions">' + actions + "</div>" +
          (recordNotes.length
            ? '<p class="modal-record-note">' + recordNotes.join(" ") + "</p>"
            : "") +
        "</div>" +
      "</div>"
    );
  }

  function createActions(book) {
    var actions = "";

    if (book.readUrl) {
      actions +=
        '<a class="btn btn-primary" href="' +
        escapeHTML(resolvePath(book.readUrl)) + '"' +
        externalLinkAttributes(book.readUrl) + ">Read now</a>";
    }

    if (book.downloadUrl) {
      actions +=
        '<a class="btn btn-outline" href="' +
        escapeHTML(resolvePath(book.downloadUrl)) + '"' +
        externalLinkAttributes(book.downloadUrl) + " download>Download</a>";
    }

    if (!actions) {
      actions =
        '<div class="modal-unavailable">' +
          "<strong>Reading copy coming soon</strong>" +
          "<span>A reading copy is not available for this sample record yet.</span>" +
        "</div>";
    }

    return actions;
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

  function resolvePath(path) {
    return window.LibraryAPI ? window.LibraryAPI.resolvePath(path) : path;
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

  window.BookModal = {
    init: init,
    open: open,
    close: close,
    isOpen: isOpen
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
