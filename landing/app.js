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

  /* ---------- Interactive product demo ---------- */
  var demoApp = document.getElementById("demo-app");

  if (demoApp) {
    var demoInvoices = [
      { id: "INV-2041", client: "Northwind Studio", amount: 4800, due: "Dec 01", status: "overdue", note: "Overdue 4 days", draft: "Hi Northwind, just checking in on invoice #INV-2041 — can we expect payment this week?" },
      { id: "INV-2038", client: "Brightline Media", amount: 3200, due: "Dec 05", status: "overdue", note: "Overdue 10 days", draft: "Hi Brightline, invoice #INV-2038 is now 10 days past due. Could you confirm the payment date today?" },
      { id: "INV-2044", client: "Harbor & Co.", amount: 6900, due: "Dec 12", status: "promised", note: "Promised Dec 19", promise: "Dec 19", draft: "Hi Harbor, thank you for confirming payment of invoice #INV-2044 by Dec 19. I will check in that day if it has not arrived." },
      { id: "INV-2033", client: "Cedar Consulting", amount: 2300, due: "Dec 15", status: "promised", note: "Promised Dec 16", promise: "Dec 16", draft: "Hi Cedar, thanks for the note. Invoice #INV-2033 is due on Dec 16 as promised. Let me know if you need anything from us." },
      { id: "INV-2029", client: "Lumen Labs", amount: 5400, due: "Dec 08", status: "paid", note: "Paid Dec 08", paidOn: "Dec 08" },
      { id: "INV-2047", client: "Atlas Interiors", amount: 7000, due: "Dec 10", status: "paid", note: "Paid Dec 10", paidOn: "Dec 10" }
    ];

    var DEMO_FILTERS = [
      { key: "all", label: "All" },
      { key: "overdue", label: "Overdue" },
      { key: "promised", label: "Promised" },
      { key: "paid", label: "Paid" }
    ];

    var demoState = {
      filter: "all",
      selectedId: "INV-2041",
      editingId: null,
      sendingId: null
    };

    var demoStatsEl = document.getElementById("demo-stats");
    var demoFiltersEl = document.getElementById("demo-filters");
    var demoRowsEl = document.getElementById("demo-rows");
    var demoEmptyEl = document.getElementById("demo-empty");
    var demoTitleEl = document.getElementById("demo-detail-title");
    var demoMetaEl = document.getElementById("demo-detail-meta");
    var demoBadgeEl = document.getElementById("demo-detail-badge");
    var demoAmountEl = document.getElementById("demo-detail-amount");
    var demoDateEl = document.getElementById("demo-detail-date");
    var demoDraftEl = document.getElementById("demo-draft");
    var demoTextEl = document.getElementById("demo-draft-text");
    var demoEditEl = document.getElementById("demo-draft-edit");
    var demoSendBtn = document.getElementById("demo-send");
    var demoSendLabel = document.getElementById("demo-send-label");
    var demoEditBtn = document.getElementById("demo-edit");
    var demoMsgEl = document.getElementById("demo-msg");
    var demoPaidEl = document.getElementById("demo-paid");

    function demoMoney(value) {
      return "$" + value.toLocaleString("en-US");
    }

    function demoStatusLabel(status) {
      if (status === "overdue") return "Overdue";
      if (status === "promised") return "Promised";
      return "Paid";
    }

    function demoInvoice(id) {
      for (var i = 0; i < demoInvoices.length; i++) {
        if (demoInvoices[i].id === id) return demoInvoices[i];
      }
      return null;
    }

    function demoVisible() {
      return demoInvoices.filter(function (inv) {
        return demoState.filter === "all" || inv.status === demoState.filter;
      });
    }

    function demoRenderStats() {
      var outstanding = 0, overdue = 0, promised = 0, paid = 0;
      demoInvoices.forEach(function (inv) {
        if (inv.status === "overdue") {
          overdue += inv.amount;
          outstanding += inv.amount;
        } else if (inv.status === "promised") {
          promised += inv.amount;
          outstanding += inv.amount;
        } else {
          paid += inv.amount;
        }
      });
      var tiles = [
        { label: "Outstanding", value: demoMoney(outstanding), tone: "" },
        { label: "Overdue", value: demoMoney(overdue), tone: "amber" },
        { label: "Promised", value: demoMoney(promised), tone: "indigo" },
        { label: "Paid this month", value: demoMoney(paid), tone: "mint" }
      ];
      demoStatsEl.innerHTML = tiles.map(function (tile) {
        return '<div class="demo-stat' + (tile.tone ? " demo-stat--" + tile.tone : "") + '">' +
          '<p class="demo-stat__label">' + tile.label + '</p>' +
          '<p class="demo-stat__value mono">' + tile.value + '</p>' +
          '</div>';
      }).join("");
    }

    function demoRenderFilters() {
      demoFiltersEl.innerHTML = DEMO_FILTERS.map(function (item) {
        var count = demoInvoices.filter(function (inv) {
          return item.key === "all" || inv.status === item.key;
        }).length;
        return '<button class="demo-tab" type="button" data-filter="' + item.key + '" aria-pressed="' +
          (demoState.filter === item.key ? "true" : "false") + '">' + item.label +
          ' <span class="demo-tab__count mono">' + count + '</span></button>';
      }).join("");
    }

    function demoRenderRows() {
      var visible = demoVisible();
      demoEmptyEl.hidden = visible.length > 0;
      demoRowsEl.innerHTML = visible.map(function (inv) {
        var selected = inv.id === demoState.selectedId;
        return '<li><button class="demo-row' + (selected ? " is-selected" : "") + '" type="button" data-id="' + inv.id + '"' +
          (selected ? ' aria-current="true"' : '') + '>' +
          '<span class="demo-row__main"><span class="demo-row__client">' + inv.client + '</span>' +
          '<span class="demo-row__id mono">#' + inv.id + ' &#183; Due ' + inv.due + '</span></span>' +
          '<span class="demo-row__right"><span class="demo-row__amount mono">' + demoMoney(inv.amount) + '</span>' +
          '<span class="demo-badge demo-badge--' + inv.status + '">' + demoStatusLabel(inv.status) + '</span></span>' +
          '</button></li>';
      }).join("");
    }

    function demoRenderDetail() {
      var inv = demoInvoice(demoState.selectedId);
      if (!inv) {
        return;
      }

      demoTitleEl.textContent = inv.client;
      demoMetaEl.textContent = "#" + inv.id + " \u00b7 Due " + inv.due;
      demoAmountEl.textContent = demoMoney(inv.amount);
      demoBadgeEl.textContent = inv.note;
      demoBadgeEl.className = "demo-badge demo-badge--" + inv.status;

      if (inv.status === "promised" && inv.promise) {
        demoDateEl.textContent = "Promise to pay: " + inv.promise;
      } else if (inv.status === "paid") {
        demoDateEl.textContent = "Paid on " + inv.paidOn;
      } else {
        demoDateEl.textContent = "No promise date yet";
      }

      var isPaid = inv.status === "paid";
      demoDraftEl.hidden = isPaid;
      demoPaidEl.hidden = !isPaid;
      if (isPaid) {
        demoPaidEl.textContent = inv.client + " paid invoice #" + inv.id + " in full on " + inv.paidOn + ". No follow-up needed.";
        return;
      }

      var editing = demoState.editingId === inv.id;
      var sending = demoState.sendingId === inv.id;

      demoTextEl.hidden = editing;
      demoEditEl.hidden = !editing;
      if (editing) {
        if (document.activeElement !== demoEditEl) {
          demoEditEl.value = inv.draft;
        }
      } else {
        demoTextEl.textContent = inv.draft;
      }

      demoEditBtn.textContent = editing ? "Save draft" : "Edit draft";
      demoEditBtn.hidden = !!inv.reminded || sending;

      demoSendBtn.disabled = sending || !!inv.reminded;
      demoSendLabel.textContent = sending
        ? "Sending\u2026"
        : inv.reminded
          ? "Reminder sent"
          : inv.status === "promised"
            ? "Send reminder"
            : "Approve & send";

      demoMsgEl.textContent = inv.lastMessage || "";
    }

    function demoFocusSelectedRow() {
      var row = demoRowsEl.querySelector('button[aria-current="true"]');
      if (row) {
        row.focus();
      }
    }

    function demoRenderAll() {
      var visible = demoVisible();
      var stillVisible = visible.some(function (inv) {
        return inv.id === demoState.selectedId;
      });
      if (!stillVisible && visible.length) {
        demoState.selectedId = visible[0].id;
        demoState.editingId = null;
      }
      demoRenderStats();
      demoRenderFilters();
      demoRenderRows();
      demoRenderDetail();
    }

    demoFiltersEl.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-filter]");
      if (!btn) return;
      demoState.filter = btn.getAttribute("data-filter");
      demoState.editingId = null;
      demoRenderAll();
      var next = demoFiltersEl.querySelector('button[data-filter="' + demoState.filter + '"]');
      if (next) next.focus();
    });

    demoRowsEl.addEventListener("click", function (event) {
      var btn = event.target.closest("button[data-id]");
      if (!btn) return;
      demoState.selectedId = btn.getAttribute("data-id");
      demoState.editingId = null;
      demoRenderRows();
      demoRenderDetail();
      demoFocusSelectedRow();
    });

    demoEditBtn.addEventListener("click", function () {
      var inv = demoInvoice(demoState.selectedId);
      if (!inv || inv.status === "paid" || inv.reminded || demoState.sendingId) return;

      if (demoState.editingId === inv.id) {
        var value = demoEditEl.value.trim();
        if (value) {
          inv.draft = value;
        }
        demoState.editingId = null;
        demoRenderDetail();
        demoEditBtn.focus();
      } else {
        demoState.editingId = inv.id;
        demoRenderDetail();
        demoEditEl.focus();
      }
    });

    demoSendBtn.addEventListener("click", function () {
      var inv = demoInvoice(demoState.selectedId);
      if (!inv || inv.status === "paid" || inv.reminded || demoState.sendingId) return;

      demoState.sendingId = inv.id;
      demoState.editingId = null;
      demoRenderDetail();

      window.setTimeout(function () {
        demoState.sendingId = null;
        inv.reminded = true;
        if (inv.status === "overdue") {
          inv.status = "promised";
          inv.promise = "Dec 19";
          inv.note = "Promised Dec 19";
          inv.lastMessage = "Reminder sent to " + inv.client + ". Promise date set for Dec 19.";
        } else {
          inv.lastMessage = "Reminder sent to " + inv.client + ". Promise date stays " + (inv.promise || "the same") + ".";
        }
        demoRenderAll();
        demoFocusSelectedRow();
      }, 550);
    });

    demoRenderAll();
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
        setFieldError(nameInput, nameError, "");
        setFieldError(emailInput, emailError, "");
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
