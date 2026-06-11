(function () {
  var COUNTRIES = [
    "United Kingdom",
    "Spain",
    "Italy",
    "United States of America",
    "Germany",
    "France",
    "Canada",
    "Singapore",
    "India",
    "Japan"
  ];

  var PRODUCTS = (window.ReferenceData && Array.isArray(window.ReferenceData.PRODUCT_OPTIONS) && window.ReferenceData.PRODUCT_OPTIONS.length)
    ? window.ReferenceData.PRODUCT_OPTIONS.slice()
    : [
        "XTANDI",
        "BETMIGA",
        "VESICARE",
        "FLOMAXTRA",
        "MYCAMINE",
        "ADVAGRAF",
        "EVRENZO",
        "PADCEV",
        "XOSPATA"
      ];

  var DOSAGE_FORMS = (window.ReferenceData && Array.isArray(window.ReferenceData.DOSAGE_FORM_OPTIONS) && window.ReferenceData.DOSAGE_FORM_OPTIONS.length)
    ? window.ReferenceData.DOSAGE_FORM_OPTIONS.slice()
    : ["Capsules", "Ampoules", "Syrups", "Tablets", "Vial (Water for injection)"];

  var SOURCE_CHANNELS = ["Web form", "Call center", "Email", "Field medical", "Social / digital"];
  var REPORTER_TYPES = ["patient", "hcp", "carer", "other"];
  var SEXES = ["Female", "Male", "Unknown", "Intersex"];
  var SERIOUSNESS_OPTIONS = ["Non-serious", "Serious", "Unknown"];
  var PRIORITY_OPTIONS = ["Routine", "Priority", "Critical"];
  var STATUS_OPTIONS = ["New", "Triage", "Follow-up pending", "Ready for review", "Closed"];
  var CONTACT_CONSENT_OPTIONS = ["yes", "no", "unknown"];

  var REPORTERS = [
    { name: "A. Brown", contact: "abrown@example.com" },
    { name: "Dr Klein", contact: "+49 555 1000" },
    { name: "M. Torres", contact: "mtorres@example.com" },
    { name: "S. Martin", contact: "smartin@example.com" },
    { name: "Dr Patel", contact: "dpatel@example.com" },
    { name: "J. Wilson", contact: "jwilson@example.com" },
    { name: "N. Singh", contact: "nsingh@example.com" },
    { name: "L. Dubois", contact: "ldubois@example.com" },
    { name: "K. Rossi", contact: "krossi@example.com" },
    { name: "Regional distributor", contact: "safety-partner@example.com" },
    { name: "P. Johnson", contact: "+1 617 555 0147" },
    { name: "C. Lim", contact: "clim@example.com" }
  ];

  var HCP_ORGANIZATIONS = [
    "London University Hospital",
    "Madrid Central Clinic",
    "Milan General Hospital",
    "Boston Medical Center",
    "Berlin Central Hospital",
    "Paris Safety Institute",
    "Toronto General Hospital",
    "Singapore Health Campus",
    "Mumbai City Hospital"
  ];

  var HCP_SPECIALTIES = [
    "Oncology",
    "Urology",
    "Nephrology",
    "Hematology",
    "Pharmacy",
    "Internal Medicine",
    "Dermatology",
    "Neurology",
    "Immunology"
  ];

  var EVENT_LIBRARY = [
    {
      term: "tremor and dizziness after treatment initiation",
      followUp: "Confirm dose timeline and monitor for recurrence after next administration.",
      missingIch: []
    },
    {
      term: "rash with pruritus noted after administration",
      followUp: "Request onset date, concomitant medication history, and rash progression details.",
      missingIch: []
    },
    {
      term: "hospitalization due to febrile neutropenia",
      followUp: "Collect admission summary, laboratory values, and recovery status.",
      missingIch: []
    },
    {
      term: "palpitations and chest discomfort reported within 24 hours",
      followUp: "Obtain ECG findings and assess whether medical evaluation occurred.",
      missingIch: []
    },
    {
      term: "elevated liver enzymes identified during routine monitoring",
      followUp: "Capture ALT/AST values and any treatment interruption details.",
      missingIch: []
    },
    {
      term: "infusion reaction with flushing and dyspnea",
      followUp: "Document infusion management steps and any rechallenge plan.",
      missingIch: []
    },
    {
      term: "fatigue and nausea impacting daily activity",
      followUp: "Assess supportive medication use and duration of symptoms.",
      missingIch: []
    },
    {
      term: "headache and blurred vision shared on digital channel",
      followUp: "Verify patient identity and encourage direct contact for medical clarification.",
      missingIch: ["Identifiable patient"]
    },
    {
      term: "abdominal pain with vomiting after missed meal",
      followUp: "Clarify event severity, hydration status, and concomitant illnesses.",
      missingIch: []
    },
    {
      term: "anemia requiring additional laboratory follow-up",
      followUp: "Capture hemoglobin trend and confirm whether transfusion was required.",
      missingIch: []
    },
    {
      term: "social media mention of dizziness without age details",
      followUp: "Digital team to seek consented outreach for minimum criteria completion.",
      missingIch: ["Patient age or date of birth"]
    },
    {
      term: "peripheral neuropathy with worsening numbness",
      followUp: "Assess impact on mobility and any dose modification already taken.",
      missingIch: []
    }
  ];

  function padNumber(value, size) {
    return String(value).padStart(size, "0");
  }

  function buildIsoDate(dayOffset, hour) {
    var date = new Date(Date.UTC(2026, 5, 1 + dayOffset, hour || 9, (dayOffset * 7) % 60, 0));
    return date.toISOString();
  }

  function addHours(isoString, hours) {
    var date = new Date(isoString);
    date.setHours(date.getHours() + hours);
    return date.toISOString();
  }

  function buildStatusHistory(finalStatus, reportedAt, index) {
    var history = [
      {
        status: "New",
        changedAt: reportedAt,
        note: "Case created",
        changedByRole: "system"
      }
    ];

    if (finalStatus === "New") {
      return history;
    }

    history.push({
      status: "Triage",
      changedAt: addHours(reportedAt, 4 + (index % 5)),
      note: "Initial pharmacovigilance review started",
      changedByRole: "processor"
    });

    if (finalStatus === "Triage") {
      return history;
    }

    if (finalStatus === "Follow-up pending") {
      history.push({
        status: "Follow-up pending",
        changedAt: addHours(reportedAt, 10 + (index % 8)),
        note: "Additional follow-up information requested",
        changedByRole: "processor"
      });
      return history;
    }

    history.push({
      status: "Ready for review",
      changedAt: addHours(reportedAt, 12 + (index % 10)),
      note: "Case package prepared for safety review",
      changedByRole: "processor"
    });

    if (finalStatus === "Ready for review") {
      return history;
    }

    history.push({
      status: "Closed",
      changedAt: addHours(reportedAt, 36 + (index % 24)),
      note: "Case closed after review completion",
      changedByRole: "admin"
    });

    return history;
  }

  function buildAgeValue(index) {
    var ageSeed = 18 + ((index * 5) % 63);
    if (index % 5 === 0) {
      return String(2026 - ageSeed) + "-" + padNumber((index % 12) + 1, 2) + "-" + padNumber((index % 27) + 1, 2);
    }
    return String(ageSeed) + " years";
  }

  function isDob(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
  }

  function createCase(index, country, product) {
    var reporter = REPORTERS[index % REPORTERS.length];
    var reporterType = REPORTER_TYPES[index % REPORTER_TYPES.length];
    var sex = SEXES[index % SEXES.length];
    var seriousness = SERIOUSNESS_OPTIONS[index % SERIOUSNESS_OPTIONS.length];
    var priority = PRIORITY_OPTIONS[index % PRIORITY_OPTIONS.length];
    var sourceChannel = SOURCE_CHANNELS[index % SOURCE_CHANNELS.length];
    var eventRecord = EVENT_LIBRARY[index % EVENT_LIBRARY.length];
    var status = STATUS_OPTIONS[index % STATUS_OPTIONS.length];
    var contactConsent = CONTACT_CONSENT_OPTIONS[index % CONTACT_CONSENT_OPTIONS.length];
    var dosageForm = DOSAGE_FORMS[index % DOSAGE_FORMS.length];
    var missingIchFields = eventRecord.missingIch.slice();
    var patientAgeOrDob = missingIchFields.indexOf("Patient age or date of birth") !== -1 ? "" : buildAgeValue(index);
    var patientId = missingIchFields.indexOf("Identifiable patient") !== -1 ? "" : country.slice(0, 2).toUpperCase() + "-" + padNumber(index + 1, 4);
    var reporterContact = contactConsent === "no" && index % 7 === 0 ? "" : reporter.contact;
    var ichComplete = missingIchFields.length === 0;
    var followUpNeeded = !ichComplete || seriousness === "Serious" || contactConsent === "no" || status === "Follow-up pending";
    var finalStatus = followUpNeeded && status === "New" ? "Follow-up pending" : status;
    var isHcp = reporterType === "hcp";
    var reportedAt = buildIsoDate(index % 28, 8 + (index % 9));
    var statusHistory = buildStatusHistory(finalStatus, reportedAt, index);
    var closedAt = finalStatus === "Closed"
      ? statusHistory[statusHistory.length - 1].changedAt
      : null;

    return window.AppSchema.enrichCaseRecord({
      caseId: "PV-" + padNumber(1001 + index, 4),
      sourceChannel: sourceChannel,
      reporterType: reporterType,
      reporterCountry: country,
      patientCountry: country,
      patientId: patientId,
      patientAgeOrDob: patientAgeOrDob,
      patientAge: isDob(patientAgeOrDob) ? String(2026 - Number(patientAgeOrDob.slice(0, 4))) : patientAgeOrDob,
      patientAgeInputType: isDob(patientAgeOrDob) ? "dob" : (patientAgeOrDob ? "age" : "empty"),
      patientSex: sex,
      reporterName: reporter.name,
      reporterContact: reporterContact,
      suspectProduct: product,
      dosageForm: dosageForm,
      batchLotSerialNumber: product.slice(0, 3) + "-LOT-" + padNumber((index % 47) + 1, 3),
      expiryDate: "2027-" + padNumber((index % 12) + 1, 2) + "-" + padNumber(((index * 3) % 27) + 1, 2),
      aeDescription: product + ": " + eventRecord.term + ".",
      seriousness: seriousness,
      priority: seriousness === "Serious" ? "Critical" : priority,
      status: finalStatus,
      contactConsent: contactConsent,
      hcpOrganization: isHcp ? HCP_ORGANIZATIONS[index % HCP_ORGANIZATIONS.length] : "",
      hcpSpecialty: isHcp ? HCP_SPECIALTIES[index % HCP_SPECIALTIES.length] : "",
      followUpNotes: eventRecord.followUp,
      intakeExperience: index % 2 === 0 ? "Internal intake" : "External portal",
      externalSourceDetail: sourceChannel,
      voiceTranscript: "",
      chatbotTranscript: "",
      ichComplete: ichComplete,
      missingIchFields: missingIchFields,
      validationErrors: [],
      followUpNeeded: followUpNeeded,
      reportedAt: reportedAt,
      closedAt: closedAt,
      statusHistory: statusHistory
    });
  }

  var generatedCases = [];

  COUNTRIES.forEach(function (country, countryIndex) {
    PRODUCTS.forEach(function (product, productIndex) {
      var firstIndex = (countryIndex * PRODUCTS.length) + productIndex;
      var secondIndex = firstIndex + (COUNTRIES.length * PRODUCTS.length);
      generatedCases.push(createCase(firstIndex, country, product));
      generatedCases.push(createCase(secondIndex, country, product));
    });
  });

  window.MockCases = generatedCases;
})();