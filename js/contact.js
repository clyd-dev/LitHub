/* =========================================================
   Digital Library & Information Hub — AB English Program
   contact.js
   ---------------------------------------------------------
   The site is static, so the contact form does not post to a
   server. It validates the fields in the browser and prepares
   a mailto: draft for the visitor's email application.
   ========================================================= */

(function () {
  "use strict";

  var LIBRARY_EMAIL = "abenglish.library@example.edu";

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    var form = document.getElementById("contact-form");
    var status = document.getElementById("contact-form-status");

    if (!form || !status) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearStatus(status);

      var invalidField = form.querySelector(":invalid");
      if (invalidField) {
        showError(status, "Please complete the required fields before creating your draft.");
        invalidField.focus();
        if (typeof invalidField.reportValidity === "function") {
          invalidField.reportValidity();
        }
        return;
      }

      var message = document.getElementById("contact-message");
      var trimmedMessage = String(message ? message.value : "").trim();

      if (trimmedMessage.length < 20) {
        showError(status, "Please write at least 20 characters in your message.");
        if (message) {
          message.focus();
        }
        return;
      }

      var name = fieldValue("contact-name");
      var email = fieldValue("contact-email");
      var role = fieldValue("contact-role");
      var topic = fieldValue("contact-topic");
      var mailto = buildMailto(name, email, role, topic, trimmedMessage);

      showDraft(status, mailto);
    });
  }

  function fieldValue(id) {
    var field = document.getElementById(id);
    return field ? String(field.value || "").trim() : "";
  }

  function buildMailto(name, email, role, topic, message) {
    var subject = "[Digital Library] " + topic;
    var body = [
      "Name: " + name,
      "Email: " + email,
      "Role: " + role,
      "",
      message
    ].join("\n");

    return "mailto:" + LIBRARY_EMAIL +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);
  }

  function showDraft(status, mailto) {
    status.hidden = false;
    status.classList.remove("form-status--error");
    status.textContent = "Your email draft is ready. ";

    var link = document.createElement("a");
    link.href = mailto;
    link.textContent = "Open the draft in your email app";
    status.appendChild(link);

    status.appendChild(
      document.createTextNode(" or write to " + LIBRARY_EMAIL + " directly.")
    );
  }

  function showError(status, message) {
    status.hidden = false;
    status.classList.add("form-status--error");
    status.textContent = message;
  }

  function clearStatus(status) {
    status.hidden = true;
    status.textContent = "";
    status.classList.remove("form-status--error");
  }
})();
