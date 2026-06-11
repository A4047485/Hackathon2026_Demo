(function () {
  function getReferenceValues(key) {
    var referenceData = window.ReferenceData || {};
    return Array.isArray(referenceData[key]) ? referenceData[key].slice() : [];
  }

  function buildSelectOptions(values, placeholder) {
    var options = [];

    if (placeholder) {
      options.push({ value: "", label: placeholder });
    }

    return options.concat(values.map(function (value) {
      return { value: value, label: value };
    }));
  }

  var CHATBOT_STEPS = [
    {
      key: "reporterType",
      label: "Reporter type",
      prompt: "Who is reporting this event?",
      helperText: "Choose the option that best describes the person submitting the report, such as the patient, a caregiver, or a healthcare professional.",
      type: "select",
      options: [
        { value: "patient", label: "Patient" },
        { value: "carer", label: "Caregiver" },
        { value: "hcp", label: "Healthcare professional" },
        { value: "other", label: "Other" }
      ],
      required: true
    },
    {
      key: "reporterCountry",
      label: "Reporter country",
      prompt: "Which country are you reporting from?",
      helperText: "Select the country where the reporter is located when sharing this side effect report.",
      type: "select",
      options: [],
      required: true
    },
    {
      key: "reporterName",
      label: "Reporter name",
      prompt: "What name or initials can we use for the reporter?",
      helperText: "You can enter a full name or just initials if you prefer, as long as the reporter can be distinguished for follow-up.",
      type: "text",
      placeholder: "Name or initials",
      required: true
    },
    {
      key: "reporterContact",
      label: "Reporter contact",
      prompt: "What is the best email address or phone number for follow-up?",
      helperText: "Provide an email address or phone number the safety team can use if they need to clarify any details.",
      type: "text",
      placeholder: "Email or phone",
      required: true
    },
    {
      key: "patientId",
      label: "Identifiable patient",
      prompt: "Please provide patient initials or another non-identifying patient reference.",
      helperText: "Use patient initials, a patient number, or another non-identifying reference so the case relates to a specific person without sharing unnecessary personal data.",
      type: "text",
      placeholder: "Patient initials or ID",
      required: true
    },
    {
      key: "patientAgeOrDob",
      label: "Patient age or date of birth",
      prompt: "What is the patient age or date of birth?",
      helperText: "Enter the patient's age in words or numbers, or use date of birth in YYYY-MM-DD format.",
      type: "text",
      placeholder: "e.g. 54 years / 1970-02-14",
      required: true
    },
    {
      key: "patientSex",
      label: "Patient sex",
      prompt: "What is the patient's sex?",
      helperText: "Choose the sex recorded for the patient. If you do not know it, select Unknown.",
      type: "select",
      options: [
        { value: "Female", label: "Female" },
        { value: "Male", label: "Male" },
        { value: "Intersex", label: "Intersex" },
        { value: "Unknown", label: "Unknown" }
      ],
      required: true
    },
    {
      key: "suspectProduct",
      label: "Suspect product",
      prompt: "Which product or medicine do you suspect is related to the event?",
      helperText: "Select the Astellas product or medicine you believe may be linked to the side effect.",
      type: "select",
      options: [],
      required: true
    },
    {
      key: "dosageForm",
      label: "Dosage form",
      prompt: "What dosage form was involved, if known?",
      helperText: "If known, choose the form of the product used, for example tablet, capsule, or injection.",
      type: "select",
      options: [],
      required: false
    },
    {
      key: "batchLotSerialNumber",
      label: "Batch / lot / serial number",
      prompt: "If available, what batch, lot, or serial number is shown on the packaging?",
      helperText: "This is usually printed on the carton, label, blister pack, vial, or device packaging. Leave it blank if it is not available.",
      type: "text",
      placeholder: "Batch, lot, or serial number",
      required: false
    },
    {
      key: "expiryDate",
      label: "Expiry date",
      prompt: "If known, what is the expiry date? Use YYYY-MM-DD.",
      helperText: "Enter the expiry date exactly as known, using YYYY-MM-DD if possible. You can skip this if it is not available.",
      type: "text",
      placeholder: "YYYY-MM-DD",
      required: false
    },
    {
      key: "aeDescription",
      label: "Adverse event description",
      prompt: "Please describe what happened in the reporter's own words.",
      helperText: "Include what happened, when it started, how long it lasted, and how it affected the patient, using the reporter's own words where possible.",
      type: "textarea",
      placeholder: "Describe the event, timing, and impact",
      required: true
    },
    {
      key: "serious",
      label: "Seriousness",
      prompt: "Do you believe the event was serious?",
      helperText: "Choose Yes if the event involved symptoms such as difficulty breathing or severe wheezing; swelling of the face, lips, tongue, or throat; chest pain or a sudden, severe drop in blood pressure causing fainting; or sudden, severe skin blistering, peeling, or sores around the mouth and eyes.",
      type: "select",
      options: [
        { value: "unknown", label: "Unknown" },
        { value: "yes", label: "Yes" },
        { value: "no", label: "No" }
      ],
      required: false
    },
    {
      key: "contactConsent",
      label: "Follow-up consent",
      prompt: "May the safety team contact you for follow-up questions?",
      helperText: "Select Yes if the safety team may contact you for more information about the report.",
      type: "select",
      options: [
        { value: "yes", label: "Yes" },
        { value: "no", label: "No" },
        { value: "unknown", label: "Unknown" }
      ],
      required: false
    },
    {
      key: "followUpNotes",
      label: "Additional notes",
      prompt: "Anything else we should know before we submit this report?",
      helperText: "Add any extra details that may help, such as treatment given, whether the patient recovered, or anything not covered in earlier answers.",
      type: "textarea",
      placeholder: "Optional follow-up notes",
      required: false
    }
  ];

  function serializeForm(form) {
    var formData = new FormData(form);
    return Object.fromEntries(formData.entries());
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isPresent(value) {
    return String(value || "").trim().length > 0;
  }

  function loadCases() {
    return window.AppSchema.getStoredCases(window.MockCases);
  }

  function setSelectOptions(selectId, options, selectedValue) {
    var select = document.getElementById(selectId);

    if (!select) {
      return;
    }

    select.innerHTML = options.map(function (option) {
      return "<option value=\"" + escapeHtml(option.value) + "\">" + escapeHtml(option.label) + "</option>";
    }).join("");

    select.value = selectedValue != null ? selectedValue : "";
  }

  function populateManagedOptions() {
    var countryOptions = buildSelectOptions(getReferenceValues("COUNTRY_OPTIONS"), "Select country");
    var optionalCountryOptions = buildSelectOptions(getReferenceValues("COUNTRY_OPTIONS"), "Optional if same as reporter");
    var productOptions = buildSelectOptions(getReferenceValues("PRODUCT_OPTIONS"), "Select product");
    var dosageOptions = buildSelectOptions(getReferenceValues("DOSAGE_FORM_OPTIONS"), "Select dosage form");

    setSelectOptions("webReporterCountry", countryOptions, "");
    setSelectOptions("webPatientCountry", optionalCountryOptions, "");
    setSelectOptions("webProduct", productOptions, "");
    setSelectOptions("webDosageForm", dosageOptions, "");
    setSelectOptions("voiceReporterCountry", countryOptions, "");
    setSelectOptions("voiceProduct", productOptions, "");
    setSelectOptions("voiceDosageForm", dosageOptions, "");

    CHATBOT_STEPS.forEach(function (step) {
      if (step.key === "reporterCountry") {
        step.options = countryOptions;
      }

      if (step.key === "suspectProduct") {
        step.options = productOptions;
      }

      if (step.key === "dosageForm") {
        step.options = dosageOptions;
      }
    });
  }

  function getAgeValidationError(raw) {
    var result = window.AppSchema.normalizePatientAgeOrDob(raw.patientAgeOrDob);
    return result.isValid ? "" : result.errorMessage;
  }

  function createPrivacyConsentGate(options) {
    var checkbox = document.getElementById(options.checkboxId);
    var fieldset = document.getElementById(options.fieldsetId);
    var container = options.container || null;

    function sync() {
      var consentGranted = !!(checkbox && checkbox.checked);

      if (fieldset) {
        fieldset.disabled = !consentGranted;
      }

      if (container) {
        container.classList.toggle("is-locked", !consentGranted);
      }

      if (consentGranted) {
        if (typeof options.onUnlock === "function") {
          options.onUnlock();
        }
      } else if (typeof options.onLock === "function") {
        options.onLock();
      }

      return consentGranted;
    }

    if (checkbox) {
      checkbox.addEventListener("change", sync);
    }

    return {
      isGranted: function () {
        return !!(checkbox && checkbox.checked);
      },
      sync: sync,
      reset: function () {
        if (checkbox) {
          checkbox.checked = false;
        }
        return sync();
      }
    };
  }

  function storeCase(record) {
    var cases = loadCases();
    cases.push(record);
    window.AppSchema.saveStoredCases(cases);
  }

  function getSelectedFile(preferredFile, fallbackInput) {
    return preferredFile || (fallbackInput.files && fallbackInput.files[0] ? fallbackInput.files[0] : null);
  }

  function renderChecklist(containerId, badgeId, raw) {
    var container = document.getElementById(containerId);
    var badge = document.getElementById(badgeId);
    var missing = window.AppSchema.getMissingIchFields(raw);

    container.innerHTML = window.AppSchema.ICH_REQUIRED_FIELDS.map(function (field) {
      var complete = !missing.some(function (item) { return item.key === field.key; });
      return "<div class=\"check-item\">" +
        "<span>" + escapeHtml(field.label) + "</span>" +
        "<strong class=\"state " + (complete ? "complete" : "missing") + "\">" + (complete ? "Complete" : "Missing") + "</strong>" +
      "</div>";
    }).join("");

    badge.textContent = missing.length === 0 ? "ICH complete" : "ICH incomplete";
    badge.className = "status-badge " + (missing.length === 0 ? "success" : "warn");
    return missing;
  }

  function showSubmissionResult(record, message) {
    var panel = document.getElementById("submissionResult");
    panel.classList.remove("hidden");
    panel.innerHTML = "" +
      "<div class=\"submission-result\">" +
        "<p class=\"eyebrow\">Submission received</p>" +
        "<h3>" + escapeHtml(message) + "</h3>" +
        "<p>Your report has been normalized into StellaSignal as <strong>" + escapeHtml(record.caseId) + "</strong>.</p>" +
        "<div class=\"result-grid\">" +
          "<div class=\"detail-field\"><span>Channel</span><strong>" + escapeHtml(record.sourceChannel) + "</strong></div>" +
          "<div class=\"detail-field\"><span>Reporter</span><strong>" + escapeHtml(record.reporterName || "Not provided") + "</strong></div>" +
          "<div class=\"detail-field\"><span>Product</span><strong>" + escapeHtml(record.suspectProduct || "Not provided") + "</strong></div>" +
          "<div class=\"detail-field\"><span>Follow-up needed</span><strong>" + escapeHtml(record.followUpNeeded ? "Yes" : "No") + "</strong></div>" +
        "</div>" +
        "<div class=\"button-row\">" +
          "<a href=\"index.html\" class=\"primary-btn link-btn\">Review in StellaSignal</a>" +
          "<button type=\"button\" class=\"secondary-btn\" id=\"dismissResultBtn\">Continue reporting</button>" +
        "</div>" +
      "</div>";

    document.getElementById("dismissResultBtn").addEventListener("click", function () {
      panel.classList.add("hidden");
      panel.innerHTML = "";
    });
  }

  function bindChannelTabs() {
    var map = {
      chatbot: "chatbotPanel",
      webform: "webformPanel",
      voice: "voicePanel"
    };

    document.querySelectorAll(".channel-card").forEach(function (button) {
      button.addEventListener("click", function () {
        var channel = button.getAttribute("data-channel");
        document.querySelectorAll(".channel-card").forEach(function (item) {
          item.classList.toggle("active", item === button);
        });
        Object.keys(map).forEach(function (key) {
          document.getElementById(map[key]).classList.toggle("active", key === channel);
        });
      });
    });
  }

  function bindWebform() {
    var form = document.getElementById("externalWebform");
    var error = document.getElementById("webformError");
    var resetBtn = document.getElementById("webformResetBtn");
    var privacyGate = createPrivacyConsentGate({
      checkboxId: "webformPrivacyConsent",
      fieldsetId: "externalWebformGate",
      container: form,
      onLock: function () {
        error.textContent = "";
        error.classList.add("hidden");
      },
      onUnlock: function () {
        updateState();
      }
    });

    function applyDefaults() {
      document.getElementById("webReporterType").value = "patient";
      document.getElementById("webReporterCountry").value = "";
      document.getElementById("webPatientSex").value = "";
      document.getElementById("webPatientCountry").value = "";
      document.getElementById("webProduct").value = "";
      document.getElementById("webDosageForm").value = "";
      document.getElementById("webSerious").value = "unknown";
      document.getElementById("webConsent").value = "yes";
      document.getElementById("webPriority").value = "Routine";
    }

    function updateState() {
      renderChecklist("webformChecklist", "webformBadge", serializeForm(form));
    }

    form.addEventListener("input", updateState);
    form.addEventListener("change", updateState);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      error.classList.add("hidden");

      if (!privacyGate.isGranted()) {
        error.textContent = "Please agree to the Astellas Privacy Notice before completing the public webform.";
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

      var record = window.AppSchema.toCaseRecord(raw, loadCases());

      if (!record.ichComplete) {
        error.textContent = "Please complete all mandatory ICH criteria before submitting the public webform report.";
        error.classList.remove("hidden");
        updateState();
        return;
      }

      storeCase(record);
      form.reset();
      applyDefaults();
      privacyGate.reset();
      updateState();
      showSubmissionResult(record, "Public webform report submitted successfully");
    });

    resetBtn.addEventListener("click", function () {
      form.reset();
      applyDefaults();
      error.classList.add("hidden");
      privacyGate.sync();
      updateState();
    });

    applyDefaults();
    privacyGate.reset();
    updateState();
  }

  function bindVoiceForm() {
    var form = document.getElementById("voiceForm");
    var error = document.getElementById("voiceError");
    var resetBtn = document.getElementById("voiceResetBtn");
    var fileInput = document.getElementById("voiceFile");
    var transcriptField = document.getElementById("voiceTranscript");
    var transcriptHint = document.getElementById("voiceTranscriptHint");
    var recordBtn = document.getElementById("voiceRecordBtn");
    var stopBtn = document.getElementById("voiceStopBtn");
    var transcribeBtn = document.getElementById("voiceTranscribeBtn");
    var transcriptTemplateBtn = document.getElementById("voiceTranscriptTemplateBtn");
    var captureStatus = document.getElementById("voiceCaptureStatus");
    var fileMeta = document.getElementById("voiceFileMeta");
    var audioPreview = document.getElementById("voiceAudioPreview");
    var submitBtn = form.querySelector("button[type=\"submit\"]");
    var mediaRecorder = null;
    var mediaStream = null;
    var recordedChunks = [];
    var generatedAudioUrl = "";
    var selectedAudioFile = null;
    var selectedAudioSource = "none";
    var discardNextRecording = false;
    var transcriptionInFlight = false;
    var lastUploadReceipt = null;
    var lastTranscriptionResult = null;
    var recordingSupported = !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    var privacyGate = createPrivacyConsentGate({
      checkboxId: "voicePrivacyConsent",
      fieldsetId: "voiceFormGate",
      container: form,
      onLock: function () {
        error.textContent = "";
        error.classList.add("hidden");
      },
      onUnlock: function () {
        updateState();
      }
    });

    function revokeAudioUrl() {
      if (generatedAudioUrl) {
        URL.revokeObjectURL(generatedAudioUrl);
        generatedAudioUrl = "";
      }
    }

    function setCaptureStatus(message, tone) {
      captureStatus.textContent = message;
      captureStatus.classList.remove("is-recording", "is-ready", "is-warning");
      if (tone) {
        captureStatus.classList.add(tone);
      }
    }

    function stopMediaStream() {
      if (mediaStream) {
        mediaStream.getTracks().forEach(function (track) {
          track.stop();
        });
        mediaStream = null;
      }
    }

    function setSelectedAudio(file, source) {
      selectedAudioFile = file || null;
      selectedAudioSource = source || "none";
      lastUploadReceipt = null;
      lastTranscriptionResult = null;
      revokeAudioUrl();

      if (!selectedAudioFile) {
        audioPreview.removeAttribute("src");
        audioPreview.classList.add("hidden");
        fileMeta.textContent = "No audio selected yet.";
        transcriptHint.textContent = "After recording or upload, paste a transcript or summarize the event, patient, product, and reporter details here.";
        return;
      }

      generatedAudioUrl = URL.createObjectURL(selectedAudioFile);
      audioPreview.src = generatedAudioUrl;
      audioPreview.classList.remove("hidden");

      var sizeInKb = Math.max(1, Math.round(selectedAudioFile.size / 1024));
      var sourceLabel = selectedAudioSource === "recording" ? "Recorded in browser" : "Uploaded file";
      fileMeta.textContent = sourceLabel + ": " + selectedAudioFile.name + " (" + sizeInKb + " KB)";
      transcriptHint.textContent = "Audio ready. Generate a transcript or add your own summary before submitting the voice report.";
    }

    function setSubmissionBusyState(isBusy) {
      transcriptionInFlight = !!isBusy;
      if (transcribeBtn) {
        transcribeBtn.disabled = !!isBusy;
      }
      if (submitBtn) {
        submitBtn.disabled = !!isBusy;
      }
    }

    function runTranscription(options) {
      var service = window.AudioService;
      var file = getSelectedFile(selectedAudioFile, fileInput);
      var shouldPopulateTranscript = !options || options.populateTranscript !== false;

      if (!file) {
        setCaptureStatus("Attach or record an audio file before generating a transcript.", "is-warning");
        return Promise.resolve(null);
      }

      if (!service || typeof service.transcribeAudio !== "function") {
        setCaptureStatus("The transcription service client is unavailable. You can still enter a manual transcript.", "is-warning");
        return Promise.resolve(null);
      }

      error.classList.add("hidden");
      setSubmissionBusyState(true);
      setCaptureStatus("Sending audio to the transcription service...", "");

      return service.transcribeAudio(file, {
        language: "en",
        model: "gpt-4o-mini-transcribe"
      }).then(function (transcriptionResult) {
        lastTranscriptionResult = transcriptionResult;
        lastUploadReceipt = transcriptionResult ? {
          uploadId: transcriptionResult.uploadId || "",
          storageUrl: transcriptionResult.storageUrl || ""
        } : null;
        if (shouldPopulateTranscript && transcriptionResult && transcriptionResult.transcript) {
          transcriptField.value = transcriptionResult.transcript;
        }
        transcriptHint.textContent = "Transcript generated. Review and edit it if needed before submitting the voice report.";
        setCaptureStatus("Transcript ready for reviewer confirmation.", "is-ready");
        updateState();
        return transcriptionResult;
      }).catch(function (transcriptionError) {
        var message = transcriptionError && transcriptionError.message
          ? transcriptionError.message
          : "The transcription request failed. Please try again or enter a manual summary.";
        setCaptureStatus(message, "is-warning");
        return null;
      }).finally(function () {
        setSubmissionBusyState(false);
      });
    }

    function syncRecordedFileToInput(file) {
      if (!file || typeof DataTransfer === "undefined") {
        return;
      }

      try {
        var transfer = new DataTransfer();
        transfer.items.add(file);
        fileInput.files = transfer.files;
      } catch (error) {
        // Ignore environments where programmatic file assignment is restricted.
      }
    }

    function updateRecordingButtons(isRecording) {
      if (!recordingSupported) {
        recordBtn.disabled = true;
        stopBtn.disabled = true;
        return;
      }

      recordBtn.disabled = !!isRecording;
      stopBtn.disabled = !isRecording;
    }

    function applyDefaults() {
      document.getElementById("voiceReporterType").value = "patient";
      document.getElementById("voiceReporterCountry").value = "";
      document.getElementById("voicePatientSex").value = "";
      document.getElementById("voiceProduct").value = "";
      document.getElementById("voiceDosageForm").value = "";
      document.getElementById("voiceSerious").value = "unknown";
      document.getElementById("voiceConsent").value = "yes";
      lastUploadReceipt = null;
      lastTranscriptionResult = null;
      setSubmissionBusyState(false);
      updateRecordingButtons(false);
      setCaptureStatus(
        recordingSupported
          ? "Upload an audio file or use your microphone to capture a voice note."
          : "Microphone recording is not supported in this browser. You can still upload an existing audio file.",
        recordingSupported ? "" : "is-warning"
      );
      setSelectedAudio(null, "none");
    }

    function getRaw() {
      var raw = serializeForm(form);
      var file = getSelectedFile(selectedAudioFile, fileInput);
      var fileName = file ? file.name : "";
      raw.externalSourceDetail = fileName ? "Voice message - " + fileName : "Voice message";
      if (fileName) {
        raw.voiceAttachmentName = fileName;
        raw.voiceCaptureMode = selectedAudioSource === "recording" ? "browser-recording" : "file-upload";
      }
      if (lastUploadReceipt && lastUploadReceipt.uploadId) {
        raw.voiceUploadId = lastUploadReceipt.uploadId;
      }
      if (lastUploadReceipt && lastUploadReceipt.storageUrl) {
        raw.voiceStorageUrl = lastUploadReceipt.storageUrl;
      }
      if (lastTranscriptionResult && lastTranscriptionResult.provider) {
        raw.voiceTranscriptProvider = lastTranscriptionResult.provider;
      }
      if (lastTranscriptionResult && typeof lastTranscriptionResult.confidence === "number") {
        raw.voiceTranscriptConfidence = String(lastTranscriptionResult.confidence);
      }
      return raw;
    }

    function updateState() {
      renderChecklist("voiceChecklist", "voiceBadge", getRaw());
    }

    form.addEventListener("input", updateState);
    form.addEventListener("change", updateState);
    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;
      setSelectedAudio(file, file ? "upload" : "none");
      if (file) {
        setCaptureStatus("Audio file attached. Review the preview and complete the transcript summary before submission.", "is-ready");
      } else if (recordingSupported) {
        setCaptureStatus("Upload an audio file or use your microphone to capture a voice note.", "");
      }
      updateState();
    });

    transcriptTemplateBtn.addEventListener("click", function () {
      if (isPresent(transcriptField.value)) {
        transcriptField.focus();
        return;
      }

      var file = getSelectedFile(selectedAudioFile, fileInput);
      var sourceSummary = file ? "Audio source: " + file.name : "Audio source: Voice note summary pending";
      transcriptField.value = [
        sourceSummary,
        "Reporter summary:",
        "Patient summary:",
        "Suspect product:",
        "Adverse event summary:",
        "Timing / seriousness / follow-up details:"
      ].join("\n");
      transcriptField.focus();
      setCaptureStatus("Transcript template inserted. Review and complete the summary before submitting.", "is-ready");
      updateState();
    });

    transcribeBtn.addEventListener("click", function () {
      runTranscription({ populateTranscript: true }).then(function (result) {
        if (result) {
          transcriptField.focus();
        }
      });
    });

    recordBtn.addEventListener("click", function () {
      if (!recordingSupported) {
        setCaptureStatus("Microphone recording is not supported in this browser. Upload an existing audio file instead.", "is-warning");
        return;
      }

      error.classList.add("hidden");
      recordedChunks = [];

      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        mediaStream = stream;
        mediaRecorder = new MediaRecorder(stream);

        mediaRecorder.addEventListener("dataavailable", function (event) {
          if (event.data && event.data.size > 0) {
            recordedChunks.push(event.data);
          }
        });

        mediaRecorder.addEventListener("stop", function () {
          if (discardNextRecording) {
            discardNextRecording = false;
            recordedChunks = [];
            updateRecordingButtons(false);
            stopMediaStream();
            if (recordingSupported) {
              setCaptureStatus("Upload an audio file or use your microphone to capture a voice note.", "");
            }
            updateState();
            return;
          }

          var blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || "audio/webm" });
          var extension = blob.type.indexOf("ogg") !== -1 ? "ogg" : "webm";
          var file = new File([blob], "voice-note-" + Date.now() + "." + extension, { type: blob.type || "audio/webm" });

          syncRecordedFileToInput(file);
          setSelectedAudio(file, "recording");
          setCaptureStatus("Recording captured successfully. Review the preview and complete the transcript summary.", "is-ready");
          recordedChunks = [];
          updateRecordingButtons(false);
          stopMediaStream();
          updateState();
        });

        mediaRecorder.start();
        updateRecordingButtons(true);
        setCaptureStatus("Recording in progress. Use Stop recording when you are finished.", "is-recording");
      }).catch(function () {
        setCaptureStatus("Microphone access was not granted. You can still upload an existing audio file.", "is-warning");
        updateRecordingButtons(false);
      });
    });

    stopBtn.addEventListener("click", function () {
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      error.classList.add("hidden");

      if (!privacyGate.isGranted()) {
        error.textContent = "Please agree to the Astellas Privacy Notice before completing the voice submission form.";
        error.classList.remove("hidden");
        return;
      }

      var initialRaw = getRaw();
      var ageError = getAgeValidationError(initialRaw);

      if (ageError) {
        error.textContent = ageError;
        error.classList.remove("hidden");
        return;
      }

      var submitWithRaw = function (raw) {
        var record = window.AppSchema.toCaseRecord(raw, loadCases());

        if (!record.ichComplete) {
          error.textContent = "Please confirm all required structured safety fields before submitting the voice report.";
          error.classList.remove("hidden");
          updateState();
          return;
        }

        if (!isPresent(raw.voiceTranscript)) {
          error.textContent = "Please provide a transcript or summary of the voice message for this demo submission.";
          error.classList.remove("hidden");
          return;
        }

        storeCase(record);
        form.reset();
        applyDefaults();
        privacyGate.reset();
        updateState();
        showSubmissionResult(record, "Voice message report submitted successfully");
      };

      if (!isPresent(initialRaw.voiceTranscript) && getSelectedFile(selectedAudioFile, fileInput)) {
        runTranscription({ populateTranscript: true }).then(function () {
          submitWithRaw(getRaw());
        });
        return;
      }

      submitWithRaw(initialRaw);
    });

    resetBtn.addEventListener("click", function () {
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        discardNextRecording = true;
        mediaRecorder.stop();
      }
      stopMediaStream();
      form.reset();
      applyDefaults();
      error.classList.add("hidden");
      privacyGate.sync();
      updateState();
    });

    applyDefaults();
    privacyGate.reset();
    updateState();
  }

  function bindChatbot() {
    var state = {
      stepIndex: 0,
      raw: {
        sourceChannel: "chatbot",
        caseStatus: "New",
        priority: "Priority",
        contactConsent: "yes",
        serious: "unknown",
        intakeExperience: "External portal",
        externalSourceDetail: "Interactive chatbot",
        chatbotTranscript: ""
      },
      history: []
    };

    var messages = document.getElementById("chatbotMessages");
    var promptLabel = document.getElementById("chatbotPromptLabel");
    var stepForm = document.getElementById("chatbotStepForm");
    var promptHint = stepForm.querySelector(".chatbot-composer-hint");
    var inputHost = document.getElementById("chatbotInputHost");
    var inlineError = document.getElementById("chatbotInlineError");
    var submitError = document.getElementById("chatbotSubmitError");
    var summary = document.getElementById("chatbotSummary");
    var sendButton = stepForm.querySelector("button[type=\"submit\"]");
    var submitButton = document.getElementById("chatbotSubmitBtn");
    var privacyGate = createPrivacyConsentGate({
      checkboxId: "chatbotPrivacyConsent",
      fieldsetId: "chatbotStepGate",
      container: stepForm,
      onLock: function () {
        submitButton.disabled = true;
        inlineError.textContent = "";
        inlineError.classList.add("hidden");
        submitError.textContent = "";
        submitError.classList.add("hidden");
      },
      onUnlock: function () {
        submitButton.disabled = false;
        renderState();
      }
    });

    function getStepProgressLabel() {
      if (state.stepIndex >= CHATBOT_STEPS.length) {
        return "Review and submit";
      }

      return "Question " + (state.stepIndex + 1) + " of " + CHATBOT_STEPS.length;
    }

    function getAnswerDisplay(step, value) {
      if (!isPresent(value)) {
        return "No response provided";
      }

      if (step && step.type === "select") {
        var selectedOption = (step.options || []).find(function (option) {
          return option.value === value;
        });

        return selectedOption ? selectedOption.label : value;
      }

      return value;
    }

    function getStepHelperText(step) {
      if (step && isPresent(step.helperText)) {
        return step.helperText;
      }

      return "Answer in your own words or choose the best option below.";
    }

    function focusAnswerField() {
      var field = document.getElementById("chatbotAnswerField");

      if (!field || typeof field.focus !== "function") {
        return;
      }

      window.setTimeout(function () {
        field.focus();
      }, 0);
    }

    function renderMessages() {
      var conversation = [
        "<div class=\"chatbot-date-chip\">StellaSignal conversation assistant</div>",
        "<div class=\"chatbot-message-row bot-row\">" +
          "<div class=\"chatbot-message-meta\">Assistant</div>" +
          "<div class=\"chatbot-bubble bot intro\">Hello, I can help you report a suspected side effect for an Astellas product.</div>" +
        "</div>",
        "<div class=\"chatbot-message-row bot-row\">" +
          "<div class=\"chatbot-message-meta\">Assistant</div>" +
          "<div class=\"chatbot-bubble bot soft\">I’ll ask one question at a time and turn your answers into the structured details the safety team needs.</div>" +
        "</div>"
      ];

      state.history.forEach(function (item) {
        conversation.push(
          "<div class=\"chatbot-message-row bot-row\">" +
            "<div class=\"chatbot-message-meta\">Assistant</div>" +
            "<div class=\"chatbot-bubble bot\"><strong>" + escapeHtml(item.label) + ":</strong> " + escapeHtml(item.prompt) + "</div>" +
          "</div>"
        );

        conversation.push(
          "<div class=\"chatbot-message-row user-row\">" +
            "<div class=\"chatbot-message-meta\">You</div>" +
            "<div class=\"chatbot-bubble user\">" + escapeHtml(item.answerDisplay) + "</div>" +
          "</div>"
        );
      });

      if (state.stepIndex >= CHATBOT_STEPS.length) {
        conversation.push(
          "<div class=\"chatbot-message-row bot-row\">" +
            "<div class=\"chatbot-message-meta\">Assistant • Review and submit</div>" +
            "<div class=\"chatbot-bubble bot complete\">Thank you. I have enough information to prepare your case for submission. Please review the completeness panel and submit when you are ready.</div>" +
          "</div>"
        );
      }

      messages.innerHTML = conversation.join("");

      messages.scrollTop = messages.scrollHeight;
    }

    function buildInput(step) {
      var html = "";
      if (step.type === "select") {
        var options = step.options.slice();

        if (step.required && !options.some(function (option) { return option.value === ""; })) {
          options.unshift({ value: "", label: "Choose an option" });
        }

        html = "<select id=\"chatbotAnswerField\" aria-label=\"" + escapeHtml(step.label) + "\">" + options.map(function (option) {
          var selected = state.raw[step.key] === option.value ? " selected" : "";
          return "<option value=\"" + escapeHtml(option.value) + "\"" + selected + ">" + escapeHtml(option.label) + "</option>";
        }).join("") + "</select>";
      } else if (step.type === "textarea") {
        html = "<textarea id=\"chatbotAnswerField\" placeholder=\"" + escapeHtml(step.placeholder || "") + "\" aria-label=\"" + escapeHtml(step.label) + "\"></textarea>";
      } else {
        html = "<input id=\"chatbotAnswerField\" value=\"" + escapeHtml(state.raw[step.key] || "") + "\" placeholder=\"" + escapeHtml(step.placeholder || "") + "\" aria-label=\"" + escapeHtml(step.label) + "\" />";
      }
      inputHost.innerHTML = html;

      if (step.type === "textarea") {
        document.getElementById("chatbotAnswerField").value = state.raw[step.key] || "";
      }
    }

    function renderSummary() {
      var items = CHATBOT_STEPS.filter(function (step) {
        return isPresent(state.raw[step.key]);
      }).map(function (step) {
        return "<div class=\"detail-field\"><span>" + escapeHtml(step.label) + "</span><strong>" + escapeHtml(getAnswerDisplay(step, state.raw[step.key])) + "</strong></div>";
      });

      if (!items.length) {
        summary.innerHTML = "<div class=\"empty-state\">Saved chatbot answers will appear here.</div>";
        return;
      }

      summary.innerHTML = items.join("");
    }

    function updateTranscript() {
      state.raw.chatbotTranscript = state.history.map(function (item) {
        return "Bot: " + item.prompt + "\nReporter: " + item.answerDisplay;
      }).join("\n\n");
    }

    function renderState() {
      renderMessages();
      renderChecklist("chatbotChecklist", "chatbotBadge", state.raw);
      renderSummary();

      if (state.stepIndex >= CHATBOT_STEPS.length) {
        promptLabel.textContent = "Conversation complete";
        if (promptHint) {
          promptHint.textContent = "Review your answers, then submit the report or restart the conversation if you need to make changes.";
        }
        stepForm.classList.add("is-complete");
        sendButton.classList.add("hidden");
        inputHost.innerHTML = "<div class=\"support-note soft-note\"><p>You can now submit the chatbot report or restart the conversation.</p></div>";
        return;
      }

      var step = CHATBOT_STEPS[state.stepIndex];
      stepForm.classList.remove("is-complete");
      sendButton.classList.remove("hidden");
      sendButton.textContent = step.type === "textarea" ? "Send reply" : "Send";
      promptLabel.textContent = step.prompt + (step.required ? " *" : "");
      if (promptHint) {
        promptHint.textContent = getStepProgressLabel() + " • " + step.label + (step.required ? " • Required" : "") + " — " + getStepHelperText(step);
      }
      buildInput(step);
      focusAnswerField();
    }

    function resetChat() {
      state.stepIndex = 0;
      state.raw = {
        sourceChannel: "chatbot",
        caseStatus: "New",
        priority: "Priority",
        contactConsent: "yes",
        serious: "unknown",
        intakeExperience: "External portal",
        externalSourceDetail: "Interactive chatbot",
        chatbotTranscript: ""
      };
      state.history = [];
      inlineError.classList.add("hidden");
      submitError.classList.add("hidden");
      renderState();
    }

    stepForm.addEventListener("submit", function (event) {
      event.preventDefault();
      inlineError.classList.add("hidden");

      if (!privacyGate.isGranted()) {
        inlineError.textContent = "Please agree to the Astellas Privacy Notice before starting the chatbot intake.";
        inlineError.classList.remove("hidden");
        return;
      }

      if (state.stepIndex >= CHATBOT_STEPS.length) {
        return;
      }

      var step = CHATBOT_STEPS[state.stepIndex];
      var field = document.getElementById("chatbotAnswerField");
      var answer = field ? field.value : "";

       if (typeof answer === "string") {
        answer = answer.trim();
      }

      if (step.required && !isPresent(answer)) {
        inlineError.textContent = "I still need an answer for this question before I can continue.";
        inlineError.classList.remove("hidden");
        return;
      }

      if (step.key === "patientAgeOrDob") {
        var ageError = getAgeValidationError({ patientAgeOrDob: answer });
        if (ageError) {
          inlineError.textContent = ageError;
          inlineError.classList.remove("hidden");
          return;
        }
      }

      state.raw[step.key] = answer;
      state.history.push({
        label: step.label,
        prompt: step.prompt,
        answer: answer || "No response provided",
        answerDisplay: getAnswerDisplay(step, answer)
      });
      updateTranscript();
      state.stepIndex += 1;
      renderState();
    });

    document.getElementById("chatbotRestartBtn").addEventListener("click", resetChat);
    document.getElementById("chatbotSubmitBtn").addEventListener("click", function () {
      submitError.classList.add("hidden");

      if (!privacyGate.isGranted()) {
        submitError.textContent = "Please agree to the Astellas Privacy Notice before starting the chatbot intake.";
        submitError.classList.remove("hidden");
        return;
      }

      var ageError = getAgeValidationError(state.raw);

      if (ageError) {
        submitError.textContent = ageError;
        submitError.classList.remove("hidden");
        return;
      }

      var record = window.AppSchema.toCaseRecord(state.raw, loadCases());

      if (!record.ichComplete) {
        submitError.textContent = "The chatbot report is still missing mandatory ICH criteria. Complete all required questions before submitting.";
        submitError.classList.remove("hidden");
        return;
      }

      storeCase(record);
      showSubmissionResult(record, "Interactive chatbot report submitted successfully");
      resetChat();
      privacyGate.reset();
    });

    resetChat();
    privacyGate.reset();
  }

  function init() {
    populateManagedOptions();
    bindChannelTabs();
    bindChatbot();
    bindWebform();
    bindVoiceForm();
  }

  document.addEventListener("DOMContentLoaded", init);
})();