/* =========================================================
   Digital Library & Information Hub — AB English Program
   main.js
   ---------------------------------------------------------
   Site-wide behaviour:
   - responsive navigation menu
   - dynamic copyright year
   ========================================================= */

(function () {
  "use strict";

  /* -----------------------------------------------------
     Responsive navigation
     ----------------------------------------------------- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");

  if (header && toggle && nav) {
    var closeMenu = function (returnFocus) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
      if (returnFocus) {
        toggle.focus();
      }
    };

    var openMenu = function () {
      nav.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Close navigation menu");
    };

    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.contains("is-open");
      if (isOpen) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    /* Close the menu after a navigation link is selected. */
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        closeMenu(false);
      }
    });

    /* Close with the Escape key and return focus to the toggle. */
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu(true);
      }
    });

    /* Close when clicking outside the header. */
    document.addEventListener("click", function (event) {
      if (nav.classList.contains("is-open") && !header.contains(event.target)) {
        closeMenu(false);
      }
    });

    /* Reset the menu when resizing back to the desktop layout. */
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1240 && nav.classList.contains("is-open")) {
        closeMenu(false);
      }
    });
  }

  /* -----------------------------------------------------
     Dynamic copyright year
     ----------------------------------------------------- */
  var year = document.getElementById("copyright-year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }
})();
