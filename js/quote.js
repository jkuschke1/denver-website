/* ==========================================================================
   Denver Protective Service · quote.js
   Three-step lead screening form. Works without JS as a single long form.
   Submits to Formspree (set the endpoint in quote/index.html, see SETUP.md).
   ========================================================================== */
(function () {
  "use strict";

  var form = document.getElementById("quote-form");
  if (!form) return;

  var steps = Array.from(form.querySelectorAll(".fstep"));
  var progress = Array.from(document.querySelectorAll(".progress__step"));
  var backBtn = form.querySelector("[data-back]");
  var nextBtn = form.querySelector("[data-next]");
  var submitBtn = form.querySelector("[data-submit]");
  var status = form.querySelector(".form-status");
  var success = document.getElementById("quote-success");
  var card = document.getElementById("quote-card");
  var current = 0;
  var PHONE = "303-766-7233";

  /* ---------- Start date: no past dates ---------- */
  var dateInput = form.querySelector('input[name="start_date"]');
  if (dateInput) {
    var d = new Date();
    var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    dateInput.min = iso;
  }

  /* ---------- Preselect service from ?service= ---------- */
  var params = new URLSearchParams(location.search);
  var svc = params.get("service");
  if (svc) {
    var match = form.querySelector('input[name="service"][value="' + svc.replace(/[^a-z0-9-]/gi, "") + '"]');
    if (match) match.checked = true;
  }

  /* ---------- Coverage help text follows the chosen service ---------- */
  var coverage = form.querySelector('input[name="coverage_needed"]');
  var coverageHelp = document.getElementById("coverage-help");
  var coverageCopy = {
    "roving-patrols": ["Example: 2 patrols a night, 7 nights a week", "Tell us how many patrols you need and on which nights. Most properties use 1 to 3 patrols per 8-hour window."],
    "fire-watch": ["Example: 24 hours a day until the repair is finished", "Tell us the hours per day and how long the system will be down, if you know."],
    "on-site-security": ["Example: 6 p.m. to 6 a.m., Friday through Sunday", "Tell us the hours, days and number of officers you have in mind."],
    "alarm-response": ["Example: 2 buildings, alarms a few times a month", "Tell us how many properties and roughly how often alarms go off."],
    "not-sure": ["Tell us what you have in mind", "A rough idea is fine. We will help you work out the right coverage."]
  };
  function updateCoverage() {
    var chosen = form.querySelector('input[name="service"]:checked');
    var copy = coverageCopy[chosen ? chosen.value : "not-sure"] || coverageCopy["not-sure"];
    if (coverage) coverage.placeholder = copy[0];
    if (coverageHelp) coverageHelp.textContent = copy[1];
    var subject = form.querySelector('input[name="_subject"]');
    if (subject && chosen) subject.value = "New quote request: " + chosen.getAttribute("data-label");
  }
  form.addEventListener("change", function (e) {
    if (e.target.name === "service") updateCoverage();
    if (e.target.name === "urgency") updateUrgent();
    var field = e.target.closest(".field");
    if (field && field.classList.contains("is-invalid")) validateField(field);
  });
  updateCoverage();

  /* ---------- Urgent path: point to the phone ---------- */
  var urgentNote = document.getElementById("urgent-note");
  function updateUrgent() {
    var u = form.querySelector('input[name="urgency"]:checked');
    var show = u && (u.value === "today" || u.value === "48-hours");
    if (urgentNote) urgentNote.classList.toggle("is-visible", !!show);
  }
  updateUrgent();

  /* ---------- Validation ---------- */
  function fieldValid(field) {
    var radios = field.querySelectorAll('input[type="radio"]');
    if (radios.length) {
      if (!radios[0].required) return true;
      return Array.from(radios).some(function (r) { return r.checked; });
    }
    var input = field.querySelector("input, select, textarea");
    if (!input) return true;
    var v = (input.value || "").trim();
    if (!input.required && !v) return true;
    if (input.required && !v) return false;
    if (input.type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (input.type === "tel") return v.replace(/\D/g, "").length >= 10;
    if (input.type === "date" && input.min) return v >= input.min;
    return true;
  }
  function validateField(field) {
    var ok = fieldValid(field);
    field.classList.toggle("is-invalid", !ok);
    var control = field.querySelector("input:not([type=radio]), select, textarea");
    if (control) control.setAttribute("aria-invalid", ok ? "false" : "true");
    var group = field.querySelector('[role="radiogroup"]');
    if (group) group.setAttribute("aria-invalid", ok ? "false" : "true");
    return ok;
  }
  function validateStep(i) {
    var fields = Array.from(steps[i].querySelectorAll(".field"));
    var firstBad = null;
    fields.forEach(function (f) { if (!validateField(f) && !firstBad) firstBad = f; });
    if (firstBad) {
      var focusable = firstBad.querySelector("input, select, textarea");
      if (focusable) focusable.focus();
      return false;
    }
    return true;
  }
  /* Clear errors while typing, so nothing shifts under the cursor on blur */
  form.addEventListener("input", function (e) {
    var field = e.target.closest && e.target.closest(".field");
    if (field && field.classList.contains("is-invalid") && fieldValid(field)) validateField(field);
  });
  /* Flag new problems when leaving a field that has a value */
  form.addEventListener("blur", function (e) {
    var field = e.target.closest && e.target.closest(".field");
    if (field && e.target.value && e.target.type !== "radio" && !field.classList.contains("is-invalid")) validateField(field);
  }, true);

  /* ---------- Steps ---------- */
  function scrollToCard() {
    var top = card.getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
  }
  function show(i, moveFocus) {
    current = i;
    steps.forEach(function (s, idx) { s.hidden = idx !== i; });
    progress.forEach(function (p, idx) {
      p.classList.toggle("is-current", idx === i);
      p.classList.toggle("is-done", idx < i);
      if (idx === i) p.setAttribute("aria-current", "step"); else p.removeAttribute("aria-current");
    });
    backBtn.hidden = i === 0;
    nextBtn.hidden = i === steps.length - 1;
    submitBtn.hidden = i !== steps.length - 1;
    var legend = steps[i].querySelector("legend");
    if (legend && moveFocus) { legend.setAttribute("tabindex", "-1"); legend.focus({ preventScroll: true }); }
  }
  document.documentElement.classList.add("js");
  show(0);

  nextBtn.addEventListener("click", function () {
    if (!validateStep(current)) return;
    show(current + 1, true);
    scrollToCard();
  });
  backBtn.addEventListener("click", function () {
    show(current - 1, true);
    scrollToCard();
  });

  /* ---------- Submit ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.className = "form-status";
    status.textContent = "";
    for (var i = 0; i < steps.length; i++) {
      if (!validateStep(i)) { show(i, false); validateStep(i); return; }
    }
    if (form.querySelector('input[name="_gotcha"]').value) return;

    var endpoint = form.getAttribute("action") || "";
    if (endpoint.indexOf("YOUR_FORM_ID") !== -1) {
      console.warn("Quote form endpoint is not configured. See SETUP.md.");
      var demoName = (form.querySelector('input[name="name"]').value || "").trim().split(" ")[0];
      var demoGreet = document.getElementById("success-name");
      if (demoGreet && demoName) demoGreet.textContent = ", " + demoName;
      form.hidden = true;
      document.querySelector(".progress").hidden = true;
      success.hidden = false;
      success.querySelector("h2").setAttribute("tabindex", "-1");
      success.querySelector("h2").focus();
      scrollToCard();
      return;
    }

    submitBtn.disabled = true;
    var label = submitBtn.querySelector("[data-label]");
    var original = label.textContent;
    label.textContent = "Sending";

    fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("bad status " + res.status);
        var name = (form.querySelector('input[name="name"]').value || "").trim().split(" ")[0];
        var greet = document.getElementById("success-name");
        if (greet && name) greet.textContent = ", " + name;
        form.hidden = true;
        document.querySelector(".progress").hidden = true;
        success.hidden = false;
        success.querySelector("h2").setAttribute("tabindex", "-1");
        success.querySelector("h2").focus();
        scrollToCard();
      })
      .catch(function () {
        status.className = "form-status is-error";
        status.textContent = "We could not send your request. Please try again, or call us 24/7 at " + PHONE + ".";
      })
      .finally(function () {
        submitBtn.disabled = false;
        label.textContent = original;
      });
  });
})();
