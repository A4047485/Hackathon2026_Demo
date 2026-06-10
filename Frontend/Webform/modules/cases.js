(function () {
  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getPriorityClass(priority) {
    if (priority === "Critical") return "high";
    if (priority === "Priority") return "medium";
    return "low";
  }

  function renderCaseDetail(caseRecord) {
    var panel = document.getElementById("caseDetailPanel");

    if (!caseRecord) {
      panel.innerHTML = "<div class=\"empty-state\">Select a case record to inspect the standardized report.</div>";
      return;
    }

    panel.innerHTML = "" +
      "<div class=\"detail-section\">" +
        "<div class=\"detail-grid\">" +
          renderField("Case ID", caseRecord.caseId) +
          renderField("Reported at", new Date(caseRecord.reportedAt).toLocaleString()) +
          renderField("Channel", caseRecord.sourceChannel) +
          renderField("Intake experience", caseRecord.intakeExperience || "Internal intake") +
          renderField("Reporter type", caseRecord.reporterType) +
          renderField("Source detail", caseRecord.externalSourceDetail || "Standard internal workflow") +
          renderField("Product", caseRecord.suspectProduct) +
          renderField("Dosage form", caseRecord.dosageForm || "Not provided") +
          renderField("Batch / lot / serial", caseRecord.batchLotSerialNumber || "Not provided") +
          renderField("Expiry date", caseRecord.expiryDate || "Not provided") +
          renderField("Seriousness", caseRecord.seriousness) +
          renderField("Status", caseRecord.status) +
          renderField("Priority", caseRecord.priority) +
        "</div>" +
      "</div>" +
      "<div class=\"detail-section\">" +
        "<strong>ICH minimum criteria</strong>" +
        "<div class=\"detail-grid\">" +
          renderField("Patient", caseRecord.patientId || "Missing") +
          renderField("Age / DOB", caseRecord.patientAgeOrDob || "Missing") +
          renderField("Stored patient age", caseRecord.patientAge || "Missing") +
          renderField("Sex", caseRecord.patientSex || "Missing") +
          renderField("Reporter", caseRecord.reporterName || "Missing") +
          renderField("Reporter contact", caseRecord.reporterContact || "Missing") +
          renderField("AE description", caseRecord.aeDescription || "Missing") +
        "</div>" +
      "</div>" +
      "<div class=\"detail-section\">" +
        "<strong>Operational assessment</strong>" +
        "<p><strong>ICH completeness:</strong> " + escapeHtml(caseRecord.ichComplete ? "Complete" : "Needs follow-up") + "</p>" +
        "<p><strong>Missing fields:</strong> " + escapeHtml(caseRecord.missingIchFields.length ? caseRecord.missingIchFields.join(", ") : "None") + "</p>" +
        "<p><strong>Follow-up needed:</strong> " + (caseRecord.followUpNeeded ? "Yes" : "No") + "</p>" +
        "<p><strong>Notes:</strong> " + escapeHtml(caseRecord.followUpNotes || "No follow-up notes captured.") + "</p>" +
      "</div>" +
      ((caseRecord.chatbotTranscript || caseRecord.voiceTranscript) ?
        ("<div class=\"detail-section\">" +
          "<strong>External intake evidence</strong>" +
          (caseRecord.chatbotTranscript ? ("<p><strong>Chatbot transcript:</strong> " + escapeHtml(caseRecord.chatbotTranscript) + "</p>") : "") +
          (caseRecord.voiceTranscript ? ("<p><strong>Voice transcript:</strong> " + escapeHtml(caseRecord.voiceTranscript) + "</p>") : "") +
        "</div>") : "");
  }

  function renderField(label, value) {
    return "<div class=\"detail-field\"><span>" + escapeHtml(label) + "</span><strong>" + escapeHtml(value) + "</strong></div>";
  }

  function renderCases(app) {
    var tbody = document.getElementById("casesTableBody");
    var channelFilter = document.getElementById("filterChannel").value;
    var statusFilter = document.getElementById("filterStatus").value;
    var completenessFilter = document.getElementById("filterCompleteness").value;

    var cases = app.getCases().filter(function (item) {
      var matchesChannel = channelFilter === "all" || item.sourceChannel === channelFilter;
      var matchesStatus = statusFilter === "all" || item.status === statusFilter;
      var matchesCompleteness = completenessFilter === "all" ||
        (completenessFilter === "complete" && item.ichComplete) ||
        (completenessFilter === "incomplete" && !item.ichComplete);
      return matchesChannel && matchesStatus && matchesCompleteness;
    });

    if (!cases.length) {
      tbody.innerHTML = "<tr><td colspan=\"8\" class=\"empty-state\">No cases match the selected filters.</td></tr>";
      renderCaseDetail(null);
      return;
    }

    tbody.innerHTML = cases.map(function (item) {
      var selectedClass = app.getSelectedCaseId() === item.caseId ? "selected" : "";
      return "<tr class=\"" + selectedClass + "\" data-case-id=\"" + item.caseId + "\">" +
        "<td><strong>" + escapeHtml(item.caseId) + "</strong></td>" +
        "<td>" + escapeHtml(item.sourceChannel) + "</td>" +
        "<td>" + escapeHtml(item.suspectProduct) + "</td>" +
        "<td>" + escapeHtml(item.reporterName) + "</td>" +
        "<td>" + escapeHtml(item.seriousness) + "</td>" +
        "<td>" + escapeHtml(item.status) + "</td>" +
        "<td><span class=\"pill " + (item.ichComplete ? "complete" : "incomplete") + "\">" + (item.ichComplete ? "Complete" : "Follow-up") + "</span></td>" +
        "<td><span class=\"pill " + getPriorityClass(item.priority) + "\">" + escapeHtml(item.priority) + "</span></td>" +
      "</tr>";
    }).join("");

    tbody.querySelectorAll("tr[data-case-id]").forEach(function (row) {
      row.addEventListener("click", function () {
        app.selectCase(row.getAttribute("data-case-id"));
      });
    });

    var currentRecord = app.getCaseById(app.getSelectedCaseId()) || cases[0];
    if (currentRecord && app.getSelectedCaseId() !== currentRecord.caseId) {
      app.selectCase(currentRecord.caseId, true);
    }
    renderCaseDetail(currentRecord);
  }

  function populateFilters(app) {
    var channelSelect = document.getElementById("filterChannel");
    var statusSelect = document.getElementById("filterStatus");
    var channels = Array.from(new Set(app.getCases().map(function (item) { return item.sourceChannel; })));
    var statuses = Array.from(new Set(app.getCases().map(function (item) { return item.status; })));

    channelSelect.innerHTML = "<option value=\"all\">All channels</option>" + channels.map(function (channel) {
      return "<option value=\"" + channel + "\">" + channel + "</option>";
    }).join("");

    statusSelect.innerHTML = "<option value=\"all\">All statuses</option>" + statuses.map(function (status) {
      return "<option value=\"" + status + "\">" + status + "</option>";
    }).join("");
  }

  function bindCasesModule(app) {
    ["filterChannel", "filterStatus", "filterCompleteness"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", function () {
        renderCases(app);
      });
    });

    app.on("cases:updated", function () {
      populateFilters(app);
      renderCases(app);
    });

    app.on("case:selected", function () {
      renderCases(app);
    });

    populateFilters(app);
    renderCases(app);
  }

  window.CasesModule = {
    bind: bindCasesModule,
    render: renderCases
  };
})();