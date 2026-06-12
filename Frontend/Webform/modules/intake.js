(function () {
  function serializeForm(form) {
    var formData = new FormData(form);
    return Object.fromEntries(formData.entries());
  }

  function renderIchChecklist(raw) {
    var container = document.getElementById("missingCriteriaList");
    var badge = document.getElementById("ichStatusBadge");
    var missing = window.AppSchema.getMissingIchFields(raw);

    container.innerHTML = window.AppSchema.ICH_REQUIRED_FIELDS.map(function (field) {
      var complete = !missing.some(function (item) { return item.key === field.key; });
      return "<div class=\"check-item\">" +
        "<span>" + field.label + "</span>" +
        "<strong class=\"state " + (complete ? "complete" : "missing") + "\">" + (complete ? "Complete" : "Missing") + "</strong>" +
      "</div>";
    }).join("");

    badge.textContent = missing.length === 0 ? "ICH complete" : "ICH incomplete";
    badge.className = "status-badge " + (missing.length === 0 ? "success" : "warn");
    return missing;
  }

  function toggleReporterFields() {
    var reporterType = document.getElementById("reporterType").value;
    var hcpFields = document.getElementById("hcpFields");
    hcpFields.classList.toggle("hidden", reporterType !== "hcp");
  }

  function populateManagedOptions() {
    var values = window.ReferenceData && Array.isArray(window.ReferenceData.DOSAGE_FORM_OPTIONS)
      ? window.ReferenceData.DOSAGE_FORM_OPTIONS
      : [];
    var select = document.getElementById("dosageForm");

    if (!select) {
      return;
    }

    select.innerHTML = "<option value=\"\">Select dosage form</option>" + values.map(function (value) {
      return "<option value=\"" + value + "\">" + value + "</option>";
    }).join("");
  }

  function getAgeValidationError(raw) {
    var result = window.AppSchema.normalizePatientAgeOrDob(raw.patientAgeOrDob);
    return result.isValid ? "" : result.errorMessage;
  }

  function bindIntakeModule(app) {
    var form = document.getElementById("intakeForm");
    var error = document.getElementById("intakeError");
    var clearBtn = document.getElementById("clearFormBtn");
    var reporterType = document.getElementById("reporterType");
    var consentCheckbox = document.getElementById("intakePrivacyConsent");
    var formGate = document.getElementById("intakeFormGate");

    function hasPrivacyConsent() {
      return !!(consentCheckbox && consentCheckbox.checked);
    }

    function syncPrivacyConsentState() {
      var consentGranted = hasPrivacyConsent();

      if (formGate) {
        formGate.disabled = !consentGranted;
      }

      form.classList.toggle("is-locked", !consentGranted);

      if (!consentGranted) {
        error.textContent = "";
        error.classList.add("hidden");
      }

      return consentGranted;
    }

    function updateValidationState() {
      var raw = serializeForm(form);
      renderIchChecklist(raw);
      toggleReporterFields();

      var ageError = getAgeValidationError(raw);
      if (ageError) {
        error.textContent = ageError;
        error.classList.remove("hidden");
      } else if (error.textContent === "Please input a valid date") {
        error.textContent = "";
        error.classList.add("hidden");
      }
    }

    reporterType.addEventListener("change", updateValidationState);
    form.addEventListener("input", updateValidationState);
    consentCheckbox.addEventListener("change", function () {
      syncPrivacyConsentState();
      updateValidationState();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      error.classList.add("hidden");
      error.textContent = "";

      if (!hasPrivacyConsent()) {
        error.textContent = "Please agree to the Astellas Privacy Notice before completing the intake form.";
        error.classList.remove("hidden");
        return;
      }

      var raw = serializeForm(form);
      var ageError = getAgeValidationError(raw);

      if (ageError) {
        error.textContent = ageError;
        error.classList.remove("hidden");
        return;
      }

      var record = window.AppSchema.toCaseRecord(raw, app.getCases());

      if (!record.ichComplete) {
        error.textContent = "Cannot route case: mandatory ICH minimum criteria are incomplete. Complete all required fields before submission.";
        error.classList.remove("hidden");
        renderIchChecklist(raw);
        return;
      }

      app.addCase(record);
      form.reset();
      document.getElementById("reporterType").value = "hcp";
      document.getElementById("sourceChannel").value = "web";
      document.getElementById("serious").value = "unknown";
      document.getElementById("priority").value = "Routine";
      document.getElementById("caseStatus").value = "New";
      document.getElementById("contactConsent").value = "yes";
      document.getElementById("dosageForm").value = "";
      consentCheckbox.checked = false;
      syncPrivacyConsentState();
      updateValidationState();
      app.navigate("casesView");
    });

    clearBtn.addEventListener("click", function () {
      form.reset();
      document.getElementById("reporterType").value = "hcp";
      document.getElementById("sourceChannel").value = "web";
      document.getElementById("serious").value = "unknown";
      document.getElementById("priority").value = "Routine";
      document.getElementById("caseStatus").value = "New";
      document.getElementById("contactConsent").value = "yes";
      document.getElementById("dosageForm").value = "";
      syncPrivacyConsentState();
      updateValidationState();
      error.classList.add("hidden");
    });

    populateManagedOptions();
    syncPrivacyConsentState();
    updateValidationState();
  }

  window.IntakeModule = {
    bind: bindIntakeModule
  };
})();