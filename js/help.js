/* =========================================================
   Digital Library & Information Hub — AB English Program
   help.js
   ---------------------------------------------------------
   - live filtering of the help questions
   - section and topic-list visibility
   - expand/collapse controls
   - Escape closes an open question
   ========================================================= */

(function () {
  "use strict";

  var state = {
    items: [],
    sections: [],
    tocLinks: [],
    query: ""
  };

  var elements = {};
  var filterTimer = null;

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    elements.form = document.getElementById("help-search-form");
    elements.input = document.getElementById("help-search-input");
    elements.count = document.getElementById("help-result-count");
    elements.empty = document.getElementById("help-empty");
    elements.clear = document.getElementById("help-clear");
    elements.expand = document.getElementById("help-expand");
    elements.collapse = document.getElementById("help-collapse");

    state.items = Array.prototype.slice.call(
      document.querySelectorAll(".faq-item")
    );
    state.sections = Array.prototype.slice.call(
      document.querySelectorAll("[data-help-section]")
    );
    state.tocLinks = Array.prototype.slice.call(
      document.querySelectorAll("[data-help-toc]")
    );

    if (!state.items.length) {
      return;
    }

    state.items.forEach(function (item) {
      item.setAttribute("data-search-text", normalize(item.textContent));
    });

    setupSearch();
    setupControls();
    setupEscape();
    updateCount();
  }

  function setupSearch() {
    if (elements.form) {
      elements.form.addEventListener("submit", function (event) {
        event.preventDefault();
        applyFilter(elements.input ? elements.input.value : "");
      });
    }

    if (!elements.input) {
      return;
    }

    elements.input.addEventListener("input", function () {
      window.clearTimeout(filterTimer);
      filterTimer = window.setTimeout(function () {
        applyFilter(elements.input.value);
      }, 140);
    });

    if (elements.clear) {
      elements.clear.addEventListener("click", clearSearch);
    }
  }

  function setupControls() {
    if (elements.expand) {
      elements.expand.addEventListener("click", function () {
        setVisibleItemsOpen(true);
      });
    }

    if (elements.collapse) {
      elements.collapse.addEventListener("click", function () {
        setVisibleItemsOpen(false);
      });
    }
  }

  function setupEscape() {
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") {
        return;
      }

      /* Let Escape clear an active search before closing a question. */
      if (
        elements.input &&
        document.activeElement === elements.input &&
        elements.input.value
      ) {
        clearSearch();
        return;
      }

      var openItem = document.querySelector(".faq-item[open]");

      if (openItem) {
        openItem.open = false;
        var summary = openItem.querySelector("summary");
        if (summary) {
          summary.focus();
        }
      }
    });
  }

  function applyFilter(value) {
    state.query = normalize(value);
    var tokens = state.query.split(" ").filter(Boolean);
    var visible = 0;

    state.items.forEach(function (item) {
      var text = item.getAttribute("data-search-text") || "";
      var matches = tokens.every(function (token) {
        return text.indexOf(token) !== -1;
      });

      item.hidden = !matches;

      if (matches) {
        visible += 1;
      }
    });

    state.sections.forEach(function (section) {
      var hasVisible = Boolean(section.querySelector(".faq-item:not([hidden])"));
      section.hidden = !hasVisible;

      var id = section.getAttribute("data-help-section");
      var tocLink = state.tocLinks.filter(function (link) {
        return link.getAttribute("data-help-toc") === id;
      })[0];

      if (tocLink && tocLink.parentElement) {
        tocLink.parentElement.hidden = !hasVisible;
      }
    });

    if (elements.empty) {
      elements.empty.hidden = visible !== 0;
    }

    updateCount(visible);
  }

  function updateCount(visibleOverride) {
    if (!elements.count) {
      return;
    }

    var visible = typeof visibleOverride === "number"
      ? visibleOverride
      : state.items.filter(function (item) {
          return !item.hidden;
        }).length;

    if (state.query) {
      elements.count.textContent =
        visible + " " + (visible === 1 ? "question matches" : "questions match") +
        " “" + state.query + "”";
      return;
    }

    var sectionCount = state.sections.filter(function (section) {
      return !section.hidden;
    }).length;

    elements.count.textContent =
      sectionCount + " " + (sectionCount === 1 ? "topic" : "topics") +
      " · " + visible + " " + (visible === 1 ? "question" : "questions");
  }

  function setVisibleItemsOpen(open) {
    state.items.forEach(function (item) {
      if (!item.hidden) {
        item.open = open;
      }
    });
  }

  function clearSearch() {
    window.clearTimeout(filterTimer);

    if (elements.input) {
      elements.input.value = "";
      elements.input.focus();
    }

    applyFilter("");
  }

  function normalize(value) {
    return String(value == null ? "" : value)
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }
})();
