(function () {
  var STORAGE_KEY = "omnipv-demo-cases";
  var STORAGE_VERSION_KEY = STORAGE_KEY + "-version";
  var DEMO_DATA_VERSION = "2026-06-11-mock-cases-v3";

  const ICH_REQUIRED_FIELDS = [
    { key: "reporterCountry", label: "Reporter country" },
    { key: "reporterType", label: "Reporter type" },
    { key: "patientId", label: "Identifiable patient" },
    { key: "patientAgeOrDob", label: "Patient age or date of birth" },
    { key: "patientSex", label: "Patient sex" },
    { key: "reporterName", label: "Identifiable reporter" },
    { key: "reporterContact", label: "Reporter contact" },
    { key: "suspectProduct", label: "Suspect product" },
    { key: "aeDescription", label: "Adverse event description" }
  ];

  function isPresent(value) {
    return String(value || "").trim().length > 0;
  }

  function getMissingIchFields(raw) {
    return ICH_REQUIRED_FIELDS.filter(function (field) {
      return !isPresent(raw[field.key]);
    });
  }

  function formatChannel(channel) {
    const map = {
      web: "Web form",
      "public-webform": "Public webform",
      chatbot: "Interactive chatbot",
      "voice-message": "Voice message",
      "call-center": "Call center",
      email: "Email",
      "field-medical": "Field medical",
      social: "Social / digital"
    };
    return map[channel] || channel || "Unknown";
  }

  function normalizeSerious(value) {
    if (value === "yes") return "Serious";
    if (value === "no") return "Non-serious";
    return "Unknown";
  }

  function toIsoString(value, fallback) {
    var date = value ? new Date(value) : null;

    if (!date || Number.isNaN(date.getTime())) {
      return fallback !== undefined ? fallback : new Date().toISOString();
    }

    return date.toISOString();
  }

  function createStatusHistoryEntry(status, changedAt, note, metadata) {
    var details = metadata || {};

    return {
      status: status || "New",
      changedAt: toIsoString(changedAt),
      note: note || "",
      changedByRole: details.changedByRole || "system"
    };
  }

  function buildInitialStatusHistory(status, reportedAt) {
    return [createStatusHistoryEntry(status || "New", reportedAt, "Case created")];
  }

  function normalizeStatusHistory(history, status, reportedAt) {
    return Array.isArray(history) && history.length
      ? history.map(function (entry) {
          return createStatusHistoryEntry(
            entry && entry.status ? entry.status : status,
            entry && entry.changedAt ? entry.changedAt : reportedAt,
            entry && entry.note ? entry.note : "",
            entry || {}
          );
        }).sort(function (left, right) {
          return new Date(left.changedAt) - new Date(right.changedAt);
        })
      : buildInitialStatusHistory(status, reportedAt);
  }

  function enrichCaseRecord(record) {
    var nextRecord = Object.assign({}, record || {});
    var reportedAt = toIsoString(nextRecord.reportedAt);
    var status = nextRecord.status || "New";
    var history = normalizeStatusHistory(nextRecord.statusHistory, status, reportedAt);
    var closedAt = nextRecord.closedAt ? toIsoString(nextRecord.closedAt, null) : null;

    if (status === "Closed" && !closedAt) {
      closedAt = history[history.length - 1].changedAt;
    }

    if (status !== "Closed") {
      closedAt = null;
    }

    nextRecord.reportedAt = reportedAt;
    nextRecord.status = status;
    nextRecord.statusHistory = history;
    nextRecord.closedAt = closedAt;

    return nextRecord;
  }

  function transitionCaseStatus(record, nextStatus, metadata) {
    var current = enrichCaseRecord(record);
    var targetStatus = nextStatus || current.status || "New";
    var changedAt = toIsoString(metadata && metadata.changedAt);
    var nextRecord = Object.assign({}, current);

    if (targetStatus === current.status) {
      return nextRecord;
    }

    nextRecord.status = targetStatus;
    nextRecord.statusHistory = current.statusHistory.concat([
      createStatusHistoryEntry(targetStatus, changedAt, metadata && metadata.note, metadata)
    ]);
    nextRecord.closedAt = targetStatus === "Closed" ? changedAt : null;

    return nextRecord;
  }

  function buildCaseRecord(raw, options) {
    var config = options || {};
    var existingRecord = config.existingRecord ? enrichCaseRecord(config.existingRecord) : null;
    var missingFields = getMissingIchFields(raw);
    var channel = formatChannel(raw.sourceChannel || (existingRecord && existingRecord.sourceChannel));
    var seriousness = normalizeSerious(raw.serious);
    var normalizedAge = normalizePatientAgeOrDob(raw.patientAgeOrDob);
    var ichComplete = missingFields.length === 0;
    var followUpNeeded = !ichComplete || !isPresent(raw.reporterContact) || raw.contactConsent === "no";
    var requestedStatus = raw.caseStatus || (existingRecord && existingRecord.status) || "New";
    var status = followUpNeeded && requestedStatus === "New" ? "Follow-up pending" : requestedStatus;
    var reportedAt = existingRecord ? existingRecord.reportedAt : new Date().toISOString();
    var baseRecord = {
      caseId: existingRecord ? existingRecord.caseId : createCaseId(config.existingCases || []),
      sourceChannel: channel,
      reporterType: raw.reporterType || "Unknown",
      reporterCountry: raw.reporterCountry || "Unknown",
      patientCountry: raw.patientCountry || raw.reporterCountry || "Unknown",
      patientId: raw.patientId || "",
      patientAgeOrDob: normalizedAge.originalValue,
      patientAge: normalizedAge.normalizedAge,
      patientAgeInputType: normalizedAge.inputType,
      patientSex: raw.patientSex || "",
      reporterName: raw.reporterName || "",
      reporterContact: raw.reporterContact || "",
      suspectProduct: raw.suspectProduct || "",
      dosageForm: raw.dosageForm || "",
      batchLotSerialNumber: raw.batchLotSerialNumber || "",
      expiryDate: raw.expiryDate || "",
      aeDescription: raw.aeDescription || "",
      seriousness: seriousness,
      priority: raw.priority || "Routine",
      status: status,
      contactConsent: raw.contactConsent || "unknown",
      hcpOrganization: raw.hcpOrganization || "",
      hcpSpecialty: raw.hcpSpecialty || "",
      followUpNotes: raw.followUpNotes || "",
      intakeExperience: raw.intakeExperience || (existingRecord && existingRecord.intakeExperience) || "Internal intake",
      externalSourceDetail: raw.externalSourceDetail || (existingRecord && existingRecord.externalSourceDetail) || "",
      voiceTranscript: raw.voiceTranscript || (existingRecord && existingRecord.voiceTranscript) || "",
      chatbotTranscript: raw.chatbotTranscript || (existingRecord && existingRecord.chatbotTranscript) || "",
      ichComplete: ichComplete,
      missingIchFields: missingFields.map(function (field) { return field.label; }),
      validationErrors: normalizedAge.isValid ? [] : [normalizedAge.errorMessage],
      followUpNeeded: followUpNeeded,
      reportedAt: reportedAt,
      closedAt: existingRecord ? existingRecord.closedAt : (status === "Closed" ? reportedAt : null),
      statusHistory: existingRecord ? existingRecord.statusHistory : buildInitialStatusHistory(status, reportedAt)
    };
    var normalizedRecord = enrichCaseRecord(baseRecord);

    if (existingRecord) {
      normalizedRecord = transitionCaseStatus(normalizedRecord, status, {
        note: config.statusChangeNote || "Case updated",
        changedByRole: config.changedByRole || "processor"
      });
    }

    normalizedRecord.validationErrors = normalizedAge.isValid ? [] : [normalizedAge.errorMessage];
    normalizedRecord.missingIchFields = missingFields.map(function (field) { return field.label; });
    normalizedRecord.ichComplete = ichComplete;
    normalizedRecord.followUpNeeded = followUpNeeded;

    return normalizedRecord;
  }

  function isIsoDateString(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value || "").trim());
  }

  function getStartOfToday() {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), today.getDate());
  }

  function calculateAgeFromDob(dob) {
    const today = getStartOfToday();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDelta = today.getMonth() - dob.getMonth();

    if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < dob.getDate())) {
      age -= 1;
    }

    return age;
  }

  function normalizePatientAgeOrDob(value) {
    const rawValue = String(value || "").trim();

    if (!rawValue) {
      return {
        isValid: true,
        originalValue: "",
        normalizedAge: "",
        inputType: "empty",
        errorMessage: ""
      };
    }

    if (isIsoDateString(rawValue)) {
      const dob = new Date(rawValue + "T00:00:00");
      const today = getStartOfToday();

      if (Number.isNaN(dob.getTime()) || dob >= today) {
        return {
          isValid: false,
          originalValue: rawValue,
          normalizedAge: "",
          inputType: "dob",
          errorMessage: "Please input a valid date"
        };
      }

      return {
        isValid: true,
        originalValue: rawValue,
        normalizedAge: String(calculateAgeFromDob(dob)),
        inputType: "dob",
        errorMessage: ""
      };
    }

    return {
      isValid: true,
      originalValue: rawValue,
      normalizedAge: rawValue,
      inputType: "age",
      errorMessage: ""
    };
  }

  function createCaseId(existingCases) {
    const numericIds = existingCases
      .map(function (item) {
        return Number(String(item.caseId || "").replace("PV-", ""));
      })
      .filter(function (value) {
        return !Number.isNaN(value);
      });
    const nextId = (numericIds.length ? Math.max.apply(null, numericIds) : 1000) + 1;
    return "PV-" + nextId;
  }

  function getStoredCases(fallbackCases) {
    var seededFallbackCases = (fallbackCases || []).map(enrichCaseRecord);

    try {
      var storedVersion = localStorage.getItem(STORAGE_VERSION_KEY);
      var stored = localStorage.getItem(STORAGE_KEY);

      if (stored && storedVersion === DEMO_DATA_VERSION) {
        return JSON.parse(stored).map(enrichCaseRecord);
      }

      if (seededFallbackCases.length) {
        saveStoredCases(seededFallbackCases);
        return seededFallbackCases;
      }
    } catch (error) {
      console.warn("Unable to load cases from storage.", error);
    }

    return seededFallbackCases;
  }

  function saveStoredCases(cases) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify((cases || []).map(enrichCaseRecord)));
    localStorage.setItem(STORAGE_VERSION_KEY, DEMO_DATA_VERSION);
  }

  function toCaseRecord(raw, existingCases) {
    return buildCaseRecord(raw, { existingCases: existingCases });
  }

  function updateCaseRecord(existingRecord, raw, metadata) {
    return buildCaseRecord(raw, {
      existingRecord: existingRecord,
      statusChangeNote: metadata && metadata.statusChangeNote,
      changedByRole: metadata && metadata.changedByRole
    });
  }

  window.AppSchema = {
    STORAGE_KEY: STORAGE_KEY,
    STORAGE_VERSION_KEY: STORAGE_VERSION_KEY,
    DEMO_DATA_VERSION: DEMO_DATA_VERSION,
    ICH_REQUIRED_FIELDS: ICH_REQUIRED_FIELDS,
    getMissingIchFields: getMissingIchFields,
    toCaseRecord: toCaseRecord,
    updateCaseRecord: updateCaseRecord,
    enrichCaseRecord: enrichCaseRecord,
    transitionCaseStatus: transitionCaseStatus,
    normalizePatientAgeOrDob: normalizePatientAgeOrDob,
    formatChannel: formatChannel,
    getStoredCases: getStoredCases,
    saveStoredCases: saveStoredCases
  };
})();