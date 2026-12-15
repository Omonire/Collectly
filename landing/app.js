/* ============================================================
   COLLECTLY LANDING PAGE
   ============================================================ */

/* ============================================================
   WAITLIST CONFIG — EDIT THIS ONE LINE
   Replace the placeholder below with your Google Apps Script
   Web App URL (ends in /exec). See WAITLIST-SETUP.md.
   ============================================================ */
const WAITLIST_ENDPOINT = "PASTE_YOUR_APPS_SCRIPT_URL_HERE";

/* ============================================================
   Everything below is site logic. You should not need to edit it.
   ============================================================ */

(function () {
  "use strict";

  var reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reducedMotion = reduceMotionQuery.matches;

  reduceMotionQuery.addEventListener("change", function (event) {
    reducedMotion = event.matches;
    if (reducedMotion) {
      resetHeroDepth();
    } else {
      updateHeroDepth();
    }
  });

  /* ---------- Hero 3D scroll reveal ---------- */
  var hero = document.querySelector(".hero");
  var heroVisible = true;
  var ticking = false;

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function resetHeroDepth() {
    if (hero) {
      hero.style.setProperty("--p", "0");
    }
    ticking = false;
  }

  function updateHeroDepth() {
    ticking = false;
    if (!hero || reducedMotion || !heroVisible) {
      return;
    }
    var rect = hero.getBoundingClientRect();
    var travel = Math.max(rect.height * 0.85, 1);
    var progress = clamp(-rect.top / travel, 0, 1);
    hero.style.setProperty("--p", progress.toFixed(4));
  }

  function onHeroScroll() {
    if (ticking || reducedMotion || !heroVisible) {
      return;
    }
    ticking = true;
    window.requestAnimationFrame(updateHeroDepth);
  }

  if (hero) {
    if ("IntersectionObserver" in window) {
      var heroObserver = new IntersectionObserver(
        function (entries) {
          heroVisible = entries[0].isIntersecting;
          if (heroVisible) {
            onHeroScroll();
          }
        },
        { rootMargin: "120px 0px" }
      );
      heroObserver.observe(hero);
    }

    window.addEventListener("scroll", onHeroScroll, { passive: true });
    window.addEventListener("resize", onHeroScroll, { passive: true });

    if (reducedMotion) {
      resetHeroDepth();
    } else {
      updateHeroDepth();
    }
  }

  /* ---------- Reveal sections on scroll ---------- */
  var revealItems = document.querySelectorAll("[data-reveal]");

  if (!reducedMotion && "IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- Waitlist form ---------- */
  var form = document.getElementById("waitlist-form");
  if (!form) {
    return;
  }

  var nameInput = document.getElementById("wl-name");
  var emailInput = document.getElementById("wl-email");
  var companyInput = document.getElementById("wl-company");
  var submitBtn = document.getElementById("wl-submit");
  var submitLabel = submitBtn.querySelector(".btn__label");
  var statusEl = document.getElementById("wl-status");
  var nameError = document.getElementById("wl-name-error");
  var emailError = document.getElementById("wl-email-error");

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PLACEHOLDER_PATTERN = /PASTE_YOUR_APPS_SCRIPT_URL_HERE/i;
  var isSending = false;

  function setStatus(message, type) {
    statusEl.textContent = message;
    statusEl.classList.remove("is-success", "is-error");
    if (type) {
      statusEl.classList.add("is-" + type);
    }
  }

  function setFieldError(input, errorEl, message) {
    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute("aria-invalid", "true");
    } else {
      errorEl.textContent = "";
      errorEl.hidden = true;
      input.removeAttribute("aria-invalid");
    }
  }

  function validateForm() {
    var name = nameInput.value.trim();
    var email = emailInput.value.trim();
    var company = companyInput.value.trim();
    var valid = true;

    if (!name) {
      setFieldError(nameInput, nameError, "Please enter your name.");
      valid = false;
    } else if (name.length < 2) {
      setFieldError(nameInput, nameError, "Please enter at least 2 characters.");
      valid = false;
    } else {
      setFieldError(nameInput, nameError, "");
    }

    if (!email) {
      setFieldError(emailInput, emailError, "Please enter your email address.");
      valid = false;
    } else if (!EMAIL_PATTERN.test(email)) {
      setFieldError(emailInput, emailError, "Please enter a valid email, like sam@yourfirm.com.");
      valid = false;
    } else {
      setFieldError(emailInput, emailError, "");
    }

    return valid
      ? { name: name, email: email.toLowerCase(), company: company }
      : null;
  }

  function setSending(sending) {
    isSending = sending;
    submitBtn.disabled = sending;
    submitBtn.classList.toggle("is-loading", sending);
    submitBtn.setAttribute("aria-busy", sending ? "true" : "false");
    submitLabel.textContent = sending ? "Joining…" : "Join the waitlist";
  }

  function isConfigured() {
    var endpoint = String(WAITLIST_ENDPOINT || "").trim();
    return endpoint !== "" && !PLACEHOLDER_PATTERN.test(endpoint) && /^https:\/\//i.test(endpoint);
  }

  nameInput.addEventListener("input", function () {
    if (nameInput.getAttribute("aria-invalid") === "true") {
      setFieldError(nameInput, nameError, "");
    }
  });

  emailInput.addEventListener("input", function () {
    if (emailInput.getAttribute("aria-invalid") === "true") {
      setFieldError(emailInput, emailError, "");
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (isSending) {
      return;
    }

    var entry = validateForm();
    if (!entry) {
      setStatus("Please fix the fields above and try again.", "error");
      var firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    if (!isConfigured()) {
      // Safe fallback: the endpoint is still the placeholder, so nothing was saved.
      console.warn("[Collectly waitlist] Submit attempt (NOT saved: WAITLIST_ENDPOINT is not configured).", entry);
      setStatus(
        "The waitlist is not connected yet, so your details were not saved. Please check back soon.",
        "error"
      );
      return;
    }

    setSending(true);
    setStatus("Sending your signup…", null);
    console.info("[Collectly waitlist] Submit attempt.", { email: entry.email, company: entry.company });

    fetch(WAITLIST_ENDPOINT, {
      method: "POST",
      // text/plain keeps this a simple request, so the browser sends no CORS preflight.
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(entry),
      redirect: "follow"
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Unexpected response: " + response.status);
        }
        return response.text();
      })
      .then(function (text) {
        var data = null;
        try {
          data = JSON.parse(text);
        } catch (parseError) {
          data = null;
        }
        if (data && data.result === "error") {
          throw new Error(data.message || "The server rejected the signup.");
        }
        if (data && data.result !== "success") {
          throw new Error("Unexpected server response.");
        }
        console.info("[Collectly waitlist] Signup saved.", { email: entry.email });
        form.reset();
        setStatus("You're on the list. We'll email you when early access opens.", "success");
      })
      .catch(function (error) {
        console.error("[Collectly waitlist] Signup failed.", error);
        setStatus(
          "We could not reach the waitlist. Please try again in a moment, or check your connection.",
          "error"
        );
      })
      .finally(function () {
        setSending(false);
      });
  });
})();
