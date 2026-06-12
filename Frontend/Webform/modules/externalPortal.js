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

  var PRIVACY_NOTICE_URL = "https://www.astellas.com/en/about/privacy-center/privacy-policy.en-is-pv-and-med-info";
  var portalLanguageState = {
    current: "en",
    listeners: []
  };

  var PORTAL_TRANSLATIONS = {
    en: {
      general: {
        languageLabel: "Language",
        english: "English",
        japanese: "日本語",
        selectCountry: "Select country",
        optionalIfSameAsReporter: "Optional if same as reporter",
        selectProduct: "Select product",
        selectDosageForm: "Select dosage form",
        chooseOption: "Choose an option",
        select: "Select",
        notProvided: "Not provided",
        yes: "Yes",
        no: "No",
        unknown: "Unknown",
        patient: "Patient",
        carer: "Caregiver",
        hcp: "Healthcare professional",
        other: "Other",
        female: "Female",
        male: "Male",
        intersex: "Intersex",
        routine: "Routine",
        priority: "Priority",
        critical: "Critical"
      },
      checklist: {
        complete: "Complete",
        missing: "Missing",
        badgeComplete: "ICH complete",
        badgeIncomplete: "ICH incomplete"
      },
      submission: {
        eyebrow: "Submission received",
        normalized: "Your report has been normalized into StellaSignal as <strong>{caseId}</strong>.",
        channel: "Channel",
        reporter: "Reporter",
        product: "Product",
        followUpNeeded: "Follow-up needed",
        review: "Review in StellaSignal",
        continue: "Continue reporting"
      },
      fields: {
        reporterType: "Reporter type",
        reporterCountry: "Reporter country",
        reporterName: "Reporter name",
        reporterContact: "Reporter contact",
        patientId: "Patient",
        patientAgeOrDob: "Age / DOB",
        patientSex: "Patient sex",
        suspectProduct: "Product",
        dosageForm: "Dosage form",
        batchLotSerialNumber: "Batch / lot / serial number",
        expiryDate: "Expiry date",
        aeDescription: "Adverse event description",
        serious: "Seriousness",
        contactConsent: "Follow-up consent",
        followUpNotes: "Additional notes"
      },
      staticContent: {
        title: "StellaSignal Connect | External Safety Intake",
        headerKicker: "Public safety reporting",
        headerCopy: "Report a suspected side effect for an Astellas product through guided chat, a structured webform, or a voice message.",
        alwaysOnLabel: "Always on",
        alwaysOnValue: "24/7 intake",
        openLink: "Open StellaSignal",
        ribbonItems: [
          {
            title: "Patient-first experience",
            body: "Clear prompts and guided completion for mandatory criteria"
          },
          {
            title: "Standardized intake",
            body: "Every channel feeds the same downstream safety workflow"
          },
          {
            title: "Operational visibility",
            body: "Cases can be monitored, trended, and escalated in one dashboard"
          }
        ],
        heroIntro: "A side effect is an unwanted effect that happens when you take a medicine at the normal dose.",
        heroSimpleTerms: "<strong>In simple terms:</strong>",
        heroMainEffect: "<strong>Main effect:</strong> what the medicine is meant to do, such as relieving pain.",
        heroSideEffect: "<strong>Side effect:</strong> an additional unwanted effect, such as feeling sleepy or sick.",
        heroOutro: "If you think an Astellas product may have caused a side effect, choose one of the reporting options below.",
        heroImageAlt: "Word cloud showing possible side effects such as diarrhoea, dizziness, headache, rash, nausea, and insomnia",
        chooserEyebrow: "Select an intake path",
        chooserTitle: "Choose how to submit a case",
        chooserCopy: "Choose the reporting method that works best for you. Each option captures the same core safety details needed for review.",
        channelCards: [
          {
            tag: "Guided conversation",
            title: "Interactive chatbot",
            body: "Step-by-step guided questioning to capture the minimum information needed."
          },
          {
            tag: "Structured submission",
            title: "Public webform",
            body: "A structured reporting form for patients, caregivers, and healthcare professionals."
          },
          {
            tag: "Natural voice capture",
            title: "Voice message",
            body: "Record or upload a voice note, then confirm the key structured safety details."
          }
        ],
        chatbot: {
          channelEyebrow: "Channel 1",
          title: "Interactive chatbot intake",
          consentCopy: "Please only proceed if you agree to the <a href=\"{url}\" target=\"_blank\" rel=\"noopener noreferrer\">Astellas Privacy Notice here</a>",
          consentHelper: "Please agree before starting the chatbot intake.",
          assistantEyebrow: "Conversation assistant",
          assistantTitle: "Tell us what happened in a natural conversation",
          assistantPill: "Guided intake",
          summaryEyebrow: "Chatbot summary",
          summaryTitle: "Response details",
          summaryCopy: "Review the structured details captured from the conversation before submitting the chatbot report.",
          submit: "Submit chatbot report",
          restart: "Restart chat",
          howItWorksTitle: "How this works",
          howItWorksBody: "The assistant asks one question at a time, confirms your answers in the chat, and still captures the structured safety fields StellaSignal needs for downstream review.",
          readinessEyebrow: "Readiness",
          readinessTitle: "ICH completeness",
          readinessCopy: "ICH refers to the core internationally recognized safety-reporting fields used to assess whether a case contains the minimum information needed for pharmacovigilance review. Completing these fields helps the safety team validate, route, and follow up on the case faster."
        },
        webform: {
          channelEyebrow: "Channel 2",
          title: "Public webform intake",
          consentCopy: "Please only proceed if you agree to the <a href=\"{url}\" target=\"_blank\" rel=\"noopener noreferrer\">Astellas Privacy Notice here</a>",
          consentHelper: "You must agree before completing the public webform.",
          legends: ["Who is reporting?", "Patient and event information", "Follow-up preferences"],
          labels: {
            webReporterType: "Reporter type <span class=\"required\">*</span>",
            webReporterCountry: "Reporter country <span class=\"required\">*</span>",
            webReporterName: "Your name or initials <span class=\"required\">*</span>",
            webReporterContact: "Email or phone <span class=\"required\">*</span>",
            webPatientId: "Identifiable patient <span class=\"required\">*</span>",
            webPatientAgeOrDob: "Age or date of birth <span class=\"required\">*</span>",
            webPatientSex: "Patient sex <span class=\"required\">*</span>",
            webPatientCountry: "Patient country",
            webProduct: "Suspect product <span class=\"required\">*</span>",
            webDosageForm: "Dosage form",
            webBatchLotSerialNumber: "Batch / lot / serial number",
            webExpiryDate: "Expiry date",
            webSerious: "Serious?",
            webAeDescription: "Adverse event description <span class=\"required\">*</span>",
            webConsent: "May we contact you for follow-up?",
            webPriority: "Priority",
            webFollowUpNotes: "Additional context or preferred follow-up times"
          },
          placeholders: {
            webReporterName: "Name or initials",
            webReporterContact: "Email or phone",
            webPatientId: "Patient initials or identifier",
            webPatientAgeOrDob: "e.g. 54 years / 1970-02-14",
            webBatchLotSerialNumber: "Batch, lot, or serial number",
            webAeDescription: "Describe what happened, when it happened, and what impact it had",
            webFollowUpNotes: "Anything else that would help the safety team review this case"
          },
          dobHelper: "Use age text or DOB in YYYY-MM-DD format. DOB must be earlier than today.",
          batchTitle: "Finding batch or lot information",
          batchBody: "Check the outer carton, blister strip, ampoule, vial, or bottle label near the expiry date. A packaging image can be added later.",
          submit: "Submit webform report",
          reset: "Clear form",
          validationEyebrow: "Validation monitor",
          validationTitle: "Readiness for routing",
          validationCopy: "ICH completeness means the report includes the essential internationally recognized details needed to review a suspected adverse event. The more complete the case is, the easier it is to triage correctly, avoid delays, and contact the reporter if clarification is needed.",
          routingTitle: "Routing behavior",
          routingBody: "When complete, the record is pushed into the same local case workspace used by the internal reporting and dashboard experience."
        },
        voice: {
          channelEyebrow: "Channel 3",
          title: "Voice message submission",
          consentCopy: "Please only proceed if you agree to the <a href=\"{url}\" target=\"_blank\" rel=\"noopener noreferrer\">Astellas Privacy Notice here</a>",
          consentHelper: "You must agree before completing the voice submission form.",
          legends: ["Voice note capture", "Confirm structured safety details", "Operational follow-up"],
          introCopy: "Voice note capture lets a reporter speak naturally instead of typing everything first. In this experience, the user can upload a recorded audio message describing the side effect, then review and confirm the key structured safety details needed to complete the case.",
          uploadLabel: "Upload a voice note or record in browser",
          record: "Start recording",
          stop: "Stop recording",
          transcribe: "Generate transcript",
          template: "Insert transcript template",
          transcriptLabel: "Voice message transcript or summary",
          transcriptPlaceholder: "Paste or summarize the voice message here",
          transcriptHint: "After recording or upload, paste a transcript or summarize the event, patient, product, and reporter details here.",
          transcriptServiceCopy: "Audio can be transcribed through a locally running speech-to-text service. Review the generated transcript before submitting so the structured fields still reflect the reporter’s meaning.",
          labels: {
            voiceReporterType: "Reporter type <span class=\"required\">*</span>",
            voiceReporterCountry: "Reporter country <span class=\"required\">*</span>",
            voiceReporterName: "Identifiable reporter <span class=\"required\">*</span>",
            voiceReporterContact: "Reporter contact <span class=\"required\">*</span>",
            voicePatientId: "Identifiable patient <span class=\"required\">*</span>",
            voicePatientAgeOrDob: "Age or date of birth <span class=\"required\">*</span>",
            voicePatientSex: "Patient sex <span class=\"required\">*</span>",
            voiceProduct: "Suspect product <span class=\"required\">*</span>",
            voiceDosageForm: "Dosage form",
            voiceExpiryDate: "Expiry date",
            voiceBatchLotSerialNumber: "Batch / lot / serial number",
            voiceAeDescription: "Adverse event description <span class=\"required\">*</span>",
            voiceSerious: "Serious?",
            voiceConsent: "Permission to contact for follow-up?",
            voiceFollowUpNotes: "Additional notes"
          },
          placeholders: {
            voiceReporterName: "Name or initials",
            voiceReporterContact: "Phone number or email",
            voicePatientId: "Patient initials or identifier",
            voicePatientAgeOrDob: "e.g. 45 years / 1980-04-11",
            voiceBatchLotSerialNumber: "Batch, lot, or serial number",
            voiceAeDescription: "Summarize the event captured in the voice note",
            voiceFollowUpNotes: "Capture any missing details or follow-up actions"
          },
          dobHelper: "Use age text or DOB in YYYY-MM-DD format. DOB must be earlier than today.",
          batchTitle: "Finding batch or lot information",
          batchBody: "Check the outer carton, blister strip, ampoule, vial, or bottle label near the expiry date. A packaging image can be added later.",
          submit: "Submit voice report",
          reset: "Clear submission",
          validationEyebrow: "Voice validation",
          validationTitle: "Structured completion monitor",
          validationCopy: "ICH is the standard framework used to capture the key facts required for a usable safety report. Checking completeness here helps ensure the voice submission can be reviewed consistently and progressed without missing critical details.",
          designTitle: "Design intent",
          designBody: "Voice capture supports reporters who prefer speaking naturally first and confirming required data second.",
          noAudio: "No audio selected yet.",
          recordedInBrowser: "Recorded in browser",
          uploadedFile: "Uploaded file",
          defaultCaptureStatus: "Upload an audio file or use your microphone to capture a voice note.",
          unsupportedCaptureStatus: "Microphone recording is not supported in this browser. You can still upload an existing audio file.",
          audioReadyHint: "Audio ready. Generate a transcript or add your own summary before submitting the voice report.",
          generatedTranscriptHint: "Transcript generated. Review and edit it if needed before submitting the voice report.",
          attachedStatus: "Audio file attached. Review the preview and complete the transcript summary before submission.",
          templateInserted: "Transcript template inserted. Review and complete the summary before submitting.",
          attachBeforeTranscript: "Attach or record an audio file before generating a transcript.",
          unavailableService: "The transcription service client is unavailable. You can still enter a manual transcript.",
          sendingAudio: "Sending audio to the transcription service...",
          transcriptReady: "Transcript ready for reviewer confirmation.",
          transcriptionFailed: "The transcription request failed. Please try again or enter a manual summary.",
          recordingNotSupported: "Microphone recording is not supported in this browser. Upload an existing audio file instead.",
          recordingInProgress: "Recording in progress. Use Stop recording when you are finished.",
          microphoneDenied: "Microphone access was not granted. You can still upload an existing audio file.",
          recordingCaptured: "Recording captured successfully. Review the preview and complete the transcript summary.",
          transcriptTemplateLines: [
            "Reporter summary:",
            "Patient summary:",
            "Suspect product:",
            "Adverse event summary:",
            "Timing / seriousness / follow-up details:"
          ],
          sourceSummary: "Audio source: {value}",
          sourcePending: "Voice note summary pending"
        }
      },
      chatbot: {
        reviewAndSubmit: "Review and submit",
        questionOf: "Question {current} of {total}",
        noResponseProvided: "No response provided",
        defaultHelper: "Answer in your own words or choose the best option below.",
        assistantName: "Assistant",
        userName: "You",
        introChip: "StellaSignal conversation assistant",
        introHello: "Hello, I can help you report a suspected side effect for an Astellas product.",
        introFollowup: "I’ll ask one question at a time and turn your answers into the structured details the safety team needs.",
        reviewMeta: "Assistant • Review and submit",
        reviewBubble: "Thank you. I have enough information to prepare your case for submission. Please review the completeness panel and submit when you are ready.",
        conversationComplete: "Conversation complete",
        completeHint: "Review your answers, then submit the report or restart the conversation if you need to make changes.",
        completePanel: "You can now submit the chatbot report or restart the conversation.",
        send: "Send",
        sendReply: "Send reply",
        requiredTag: "Required",
        emptySummary: "Saved chatbot answers will appear here.",
        privacyRequired: "Please agree to the Astellas Privacy Notice before starting the chatbot intake.",
        answerRequired: "I still need an answer for this question before I can continue.",
        submitIncomplete: "The chatbot report is still missing mandatory ICH criteria. Complete all required questions before submitting.",
        submitted: "Interactive chatbot report submitted successfully"
      },
      webform: {
        privacyRequired: "Please agree to the Astellas Privacy Notice before completing the public webform.",
        submitIncomplete: "Please complete all mandatory ICH criteria before submitting the public webform report.",
        submitted: "Public webform report submitted successfully"
      },
      voice: {
        privacyRequired: "Please agree to the Astellas Privacy Notice before completing the voice submission form.",
        submitIncomplete: "Please confirm all required structured safety fields before submitting the voice report.",
        transcriptRequired: "Please provide a transcript or summary of the voice message for this demo submission.",
        submitted: "Voice message report submitted successfully"
      },
      steps: {
        reporterType: {
          label: "Reporter type",
          prompt: "Who is reporting this event?",
          helperText: "Choose the option that best describes the person submitting the report, such as the patient, a caregiver, or a healthcare professional.",
          options: { patient: "Patient", carer: "Caregiver", hcp: "Healthcare professional", other: "Other" }
        },
        reporterCountry: {
          label: "Reporter country",
          prompt: "Which country are you reporting from?",
          helperText: "Select the country where the reporter is located when sharing this side effect report."
        },
        reporterName: {
          label: "Reporter name",
          prompt: "What name or initials can we use for the reporter?",
          helperText: "You can enter a full name or just initials if you prefer, as long as the reporter can be distinguished for follow-up.",
          placeholder: "Name or initials"
        },
        reporterContact: {
          label: "Reporter contact",
          prompt: "What is the best email address or phone number for follow-up?",
          helperText: "Provide an email address or phone number the safety team can use if they need to clarify any details.",
          placeholder: "Email or phone"
        },
        patientId: {
          label: "Identifiable patient",
          prompt: "Please provide patient initials or another non-identifying patient reference.",
          helperText: "Use patient initials, a patient number, or another non-identifying reference so the case relates to a specific person without sharing unnecessary personal data.",
          placeholder: "Patient initials or ID"
        },
        patientAgeOrDob: {
          label: "Patient age or date of birth",
          prompt: "What is the patient age or date of birth?",
          helperText: "Enter the patient's age in words or numbers, or use date of birth in YYYY-MM-DD format.",
          placeholder: "e.g. 54 years / 1970-02-14"
        },
        patientSex: {
          label: "Patient sex",
          prompt: "What is the patient's sex?",
          helperText: "Choose the sex recorded for the patient. If you do not know it, select Unknown.",
          options: { Female: "Female", Male: "Male", Intersex: "Intersex", Unknown: "Unknown" }
        },
        suspectProduct: {
          label: "Suspect product",
          prompt: "Which product or medicine do you suspect is related to the event?",
          helperText: "Select the Astellas product or medicine you believe may be linked to the side effect."
        },
        dosageForm: {
          label: "Dosage form",
          prompt: "What dosage form was involved, if known?",
          helperText: "If known, choose the form of the product used, for example tablet, capsule, or injection."
        },
        batchLotSerialNumber: {
          label: "Batch / lot / serial number",
          prompt: "If available, what batch, lot, or serial number is shown on the packaging?",
          helperText: "This is usually printed on the carton, label, blister pack, vial, or device packaging. Leave it blank if it is not available.",
          placeholder: "Batch, lot, or serial number"
        },
        expiryDate: {
          label: "Expiry date",
          prompt: "If known, what is the expiry date? Use YYYY-MM-DD.",
          helperText: "Enter the expiry date exactly as known, using YYYY-MM-DD if possible. You can skip this if it is not available.",
          placeholder: "YYYY-MM-DD"
        },
        aeDescription: {
          label: "Adverse event description",
          prompt: "Please describe what happened in the reporter's own words.",
          helperText: "Include what happened, when it started, how long it lasted, and how it affected the patient, using the reporter's own words where possible.",
          placeholder: "Describe the event, timing, and impact"
        },
        serious: {
          label: "Seriousness",
          prompt: "Do you believe the event was serious?",
          helperText: "Choose Yes if the event involved symptoms such as difficulty breathing or severe wheezing; swelling of the face, lips, tongue, or throat; chest pain or a sudden, severe drop in blood pressure causing fainting; or sudden, severe skin blistering, peeling, or sores around the mouth and eyes.",
          options: { unknown: "Unknown", yes: "Yes", no: "No" }
        },
        contactConsent: {
          label: "Follow-up consent",
          prompt: "May the safety team contact you for follow-up questions?",
          helperText: "Select Yes if the safety team may contact you for more information about the report.",
          options: { yes: "Yes", no: "No", unknown: "Unknown" }
        },
        followUpNotes: {
          label: "Additional notes",
          prompt: "Anything else we should know before we submit this report?",
          helperText: "Add any extra details that may help, such as treatment given, whether the patient recovered, or anything not covered in earlier answers.",
          placeholder: "Optional follow-up notes"
        }
      }
    },
    ja: {
      general: {
        languageLabel: "言語",
        english: "English",
        japanese: "日本語",
        selectCountry: "国を選択",
        optionalIfSameAsReporter: "報告者と同じ場合は任意",
        selectProduct: "製品を選択",
        selectDosageForm: "剤形を選択",
        chooseOption: "選択してください",
        select: "選択",
        notProvided: "未入力",
        yes: "はい",
        no: "いいえ",
        unknown: "不明",
        patient: "患者",
        carer: "介護者",
        hcp: "医療従事者",
        other: "その他",
        female: "女性",
        male: "男性",
        intersex: "インターセックス",
        routine: "通常",
        priority: "優先",
        critical: "最優先"
      },
      checklist: {
        complete: "完了",
        missing: "不足",
        badgeComplete: "ICH 完了",
        badgeIncomplete: "ICH 未完了"
      },
      submission: {
        eyebrow: "受付完了",
        normalized: "この報告は StellaSignal 内で <strong>{caseId}</strong> として標準化されました。",
        channel: "チャネル",
        reporter: "報告者",
        product: "製品",
        followUpNeeded: "追加確認の要否",
        review: "StellaSignal で確認",
        continue: "続けて報告する"
      },
      fields: {
        reporterType: "報告者区分",
        reporterCountry: "報告者の国",
        reporterName: "報告者名",
        reporterContact: "報告者の連絡先",
        patientId: "患者",
        patientAgeOrDob: "年齢 / 生年月日",
        patientSex: "患者の性別",
        suspectProduct: "製品",
        dosageForm: "剤形",
        batchLotSerialNumber: "バッチ / ロット / 製造番号",
        expiryDate: "使用期限",
        aeDescription: "有害事象の内容",
        serious: "重篤性",
        contactConsent: "追加連絡への同意",
        followUpNotes: "追加メモ"
      },
      staticContent: {
        title: "StellaSignal Connect | 外部安全性受付",
        headerKicker: "公開安全性報告",
        headerCopy: "Astellas 製品の副作用の疑いを、対話形式チャット、構造化ウェブフォーム、または音声メッセージから報告できます。",
        alwaysOnLabel: "常時受付",
        alwaysOnValue: "24時間365日",
        openLink: "StellaSignal を開く",
        ribbonItems: [
          {
            title: "患者中心の体験",
            body: "必須基準を満たすための明確な案内とガイド付き入力"
          },
          {
            title: "標準化された受付",
            body: "どのチャネルでも同じ安全性ワークフローに連携"
          },
          {
            title: "運用の可視化",
            body: "症例は1つのダッシュボードで監視・傾向分析・エスカレーションが可能"
          }
        ],
        heroIntro: "副作用とは、通常量で薬を使用したときに起こる望ましくない作用のことです。",
        heroSimpleTerms: "<strong>簡単に言うと:</strong>",
        heroMainEffect: "<strong>主な効果:</strong> 例えば痛みを和らげるなど、薬が本来期待される作用です。",
        heroSideEffect: "<strong>副作用:</strong> 例えば眠気や気分不良など、追加で起こる望ましくない作用です。",
        heroOutro: "Astellas 製品が副作用の原因かもしれないと思われる場合は、以下の報告方法から1つ選んでください。",
        heroImageAlt: "下痢、めまい、頭痛、発疹、吐き気、不眠などの副作用を示すワードクラウド",
        chooserEyebrow: "受付方法を選択",
        chooserTitle: "症例の提出方法を選択してください",
        chooserCopy: "ご自身に合った報告方法を選択してください。どの方法でも、審査に必要な中核安全性情報を取得します。",
        channelCards: [
          {
            tag: "ガイド付き対話",
            title: "対話型チャットボット",
            body: "必要最小限の情報を収集するために、段階的な質問で案内します。"
          },
          {
            tag: "構造化提出",
            title: "公開ウェブフォーム",
            body: "患者、介護者、医療従事者向けの構造化報告フォームです。"
          },
          {
            tag: "自然な音声入力",
            title: "音声メッセージ",
            body: "音声メモを録音またはアップロードし、重要な安全性項目を確認できます。"
          }
        ],
        chatbot: {
          channelEyebrow: "チャネル 1",
          title: "対話型チャットボット受付",
          consentCopy: "続行する前に、<a href=\"{url}\" target=\"_blank\" rel=\"noopener noreferrer\">Astellas プライバシー通知</a> に同意してください",
          consentHelper: "チャットボット受付を開始する前に同意してください。",
          assistantEyebrow: "対話アシスタント",
          assistantTitle: "自然な会話で起こったことを教えてください",
          assistantPill: "ガイド付き受付",
          summaryEyebrow: "チャットボット要約",
          summaryTitle: "回答内容",
          summaryCopy: "チャットボット報告を提出する前に、会話から取得した構造化情報を確認してください。",
          submit: "チャットボット報告を送信",
          restart: "会話をやり直す",
          howItWorksTitle: "使い方",
          howItWorksBody: "アシスタントは一度に1つずつ質問し、チャット内で回答を確認しながら、StellaSignal が必要とする構造化安全性情報を取得します。",
          readinessEyebrow: "準備状況",
          readinessTitle: "ICH 完全性",
          readinessCopy: "ICH とは、ファーマコビジランス評価に必要な最小限情報が症例に含まれているかを判断するための国際的に認識された安全性報告項目です。これらを満たすことで、安全性チームはより迅速に症例を確認・振り分け・追加確認できます。"
        },
        webform: {
          channelEyebrow: "チャネル 2",
          title: "公開ウェブフォーム受付",
          consentCopy: "続行する前に、<a href=\"{url}\" target=\"_blank\" rel=\"noopener noreferrer\">Astellas プライバシー通知</a> に同意してください",
          consentHelper: "公開ウェブフォームを入力する前に同意が必要です。",
          legends: ["報告者について", "患者情報と事象情報", "追加連絡の希望"],
          labels: {
            webReporterType: "報告者区分 <span class=\"required\">*</span>",
            webReporterCountry: "報告者の国 <span class=\"required\">*</span>",
            webReporterName: "氏名またはイニシャル <span class=\"required\">*</span>",
            webReporterContact: "メールアドレスまたは電話番号 <span class=\"required\">*</span>",
            webPatientId: "識別可能な患者 <span class=\"required\">*</span>",
            webPatientAgeOrDob: "年齢または生年月日 <span class=\"required\">*</span>",
            webPatientSex: "患者の性別 <span class=\"required\">*</span>",
            webPatientCountry: "患者の国",
            webProduct: "被疑製品 <span class=\"required\">*</span>",
            webDosageForm: "剤形",
            webBatchLotSerialNumber: "バッチ / ロット / 製造番号",
            webExpiryDate: "使用期限",
            webSerious: "重篤ですか？",
            webAeDescription: "有害事象の内容 <span class=\"required\">*</span>",
            webConsent: "追加連絡をしてもよいですか？",
            webPriority: "優先度",
            webFollowUpNotes: "追加情報または連絡希望時間帯"
          },
          placeholders: {
            webReporterName: "氏名またはイニシャル",
            webReporterContact: "メールアドレスまたは電話番号",
            webPatientId: "患者イニシャルまたは識別子",
            webPatientAgeOrDob: "例: 54歳 / 1970-02-14",
            webBatchLotSerialNumber: "バッチ、ロット、または製造番号",
            webAeDescription: "何が起きたか、いつ起きたか、どのような影響があったかを記入してください",
            webFollowUpNotes: "安全性チームの確認に役立つ追加情報があれば記入してください"
          },
          dobHelper: "年齢、または YYYY-MM-DD 形式の生年月日を入力してください。生年月日は今日より前である必要があります。",
          batchTitle: "バッチまたはロット情報の確認場所",
          batchBody: "外箱、ブリスター、アンプル、バイアル、またはボトルのラベルで、使用期限の近くを確認してください。包装画像は後で追加できます。",
          submit: "ウェブフォーム報告を送信",
          reset: "フォームをクリア",
          validationEyebrow: "入力確認",
          validationTitle: "振り分け準備状況",
          validationCopy: "ICH 完全性とは、有害事象の疑いを評価するために必要な国際的に認識された必須情報が報告に含まれている状態を指します。症例が完全であるほど、適切なトリアージ、遅延の回避、追加確認の実施が容易になります。",
          routingTitle: "ルーティングの動作",
          routingBody: "情報がそろうと、この記録は内部報告およびダッシュボードと同じローカル症例ワークスペースへ送られます。"
        },
        voice: {
          channelEyebrow: "チャネル 3",
          title: "音声メッセージ提出",
          consentCopy: "続行する前に、<a href=\"{url}\" target=\"_blank\" rel=\"noopener noreferrer\">Astellas プライバシー通知</a> に同意してください",
          consentHelper: "音声提出フォームを入力する前に同意が必要です。",
          legends: ["音声メモの取得", "構造化安全性情報の確認", "運用上の追加対応"],
          introCopy: "音声メモ入力では、最初にすべてを入力する代わりに、自然に話して報告できます。この体験では、録音済み音声をアップロードし、副作用内容を説明したあと、症例完了に必要な構造化安全性情報を確認できます。",
          uploadLabel: "音声メモをアップロードまたはブラウザで録音",
          record: "録音開始",
          stop: "録音停止",
          transcribe: "文字起こしを生成",
          template: "文字起こしテンプレートを挿入",
          transcriptLabel: "音声メッセージの文字起こしまたは要約",
          transcriptPlaceholder: "ここに音声メッセージの文字起こしまたは要約を貼り付けてください",
          transcriptHint: "録音またはアップロード後に、事象、患者、製品、報告者情報を文字起こしまたは要約してください。",
          transcriptServiceCopy: "音声はローカルで動作する音声認識サービスで文字起こしできます。提出前に内容を確認し、構造化項目が報告者の意図を正しく反映していることを確認してください。",
          labels: {
            voiceReporterType: "報告者区分 <span class=\"required\">*</span>",
            voiceReporterCountry: "報告者の国 <span class=\"required\">*</span>",
            voiceReporterName: "識別可能な報告者 <span class=\"required\">*</span>",
            voiceReporterContact: "報告者の連絡先 <span class=\"required\">*</span>",
            voicePatientId: "識別可能な患者 <span class=\"required\">*</span>",
            voicePatientAgeOrDob: "年齢または生年月日 <span class=\"required\">*</span>",
            voicePatientSex: "患者の性別 <span class=\"required\">*</span>",
            voiceProduct: "被疑製品 <span class=\"required\">*</span>",
            voiceDosageForm: "剤形",
            voiceExpiryDate: "使用期限",
            voiceBatchLotSerialNumber: "バッチ / ロット / 製造番号",
            voiceAeDescription: "有害事象の内容 <span class=\"required\">*</span>",
            voiceSerious: "重篤ですか？",
            voiceConsent: "追加連絡の許可",
            voiceFollowUpNotes: "追加メモ"
          },
          placeholders: {
            voiceReporterName: "氏名またはイニシャル",
            voiceReporterContact: "電話番号またはメールアドレス",
            voicePatientId: "患者イニシャルまたは識別子",
            voicePatientAgeOrDob: "例: 45歳 / 1980-04-11",
            voiceBatchLotSerialNumber: "バッチ、ロット、または製造番号",
            voiceAeDescription: "音声メモで説明された事象を要約してください",
            voiceFollowUpNotes: "不足情報や追加対応を記入してください"
          },
          dobHelper: "年齢、または YYYY-MM-DD 形式の生年月日を入力してください。生年月日は今日より前である必要があります。",
          batchTitle: "バッチまたはロット情報の確認場所",
          batchBody: "外箱、ブリスター、アンプル、バイアル、またはボトルのラベルで、使用期限の近くを確認してください。包装画像は後で追加できます。",
          submit: "音声報告を送信",
          reset: "提出内容をクリア",
          validationEyebrow: "音声入力確認",
          validationTitle: "構造化完了モニター",
          validationCopy: "ICH は、安全性報告として利用可能な症例に必要な主要事実を取得するための標準的な枠組みです。ここで完全性を確認することで、重要情報の欠落なく、一貫したレビューと進行がしやすくなります。",
          designTitle: "設計意図",
          designBody: "音声入力は、まず自然に話し、その後に必要情報を確認したい報告者を支援します。",
          noAudio: "まだ音声が選択されていません。",
          recordedInBrowser: "ブラウザで録音",
          uploadedFile: "アップロード済みファイル",
          defaultCaptureStatus: "音声ファイルをアップロードするか、マイクで音声メモを録音してください。",
          unsupportedCaptureStatus: "このブラウザではマイク録音はサポートされていません。既存の音声ファイルはアップロードできます。",
          audioReadyHint: "音声の準備ができました。送信前に文字起こしを生成するか、自分で要約を追加してください。",
          generatedTranscriptHint: "文字起こしが生成されました。送信前に必要に応じて確認・編集してください。",
          attachedStatus: "音声ファイルが添付されました。プレビューを確認し、送信前に文字起こし要約を完成させてください。",
          templateInserted: "文字起こしテンプレートを挿入しました。送信前に要約を完成させてください。",
          attachBeforeTranscript: "文字起こしを生成する前に、音声ファイルを添付または録音してください。",
          unavailableService: "文字起こしサービスを利用できません。手動で文字起こしを入力することは可能です。",
          sendingAudio: "音声を文字起こしサービスへ送信しています...",
          transcriptReady: "文字起こしの確認準備ができました。",
          transcriptionFailed: "文字起こしに失敗しました。再試行するか、手動で要約を入力してください。",
          recordingNotSupported: "このブラウザではマイク録音はサポートされていません。代わりに既存の音声ファイルをアップロードしてください。",
          recordingInProgress: "録音中です。終了したら録音停止を押してください。",
          microphoneDenied: "マイクへのアクセスが許可されませんでした。既存の音声ファイルはアップロードできます。",
          recordingCaptured: "録音を取得しました。プレビューを確認し、文字起こし要約を完成させてください。",
          transcriptTemplateLines: [
            "報告者の要約:",
            "患者の要約:",
            "被疑製品:",
            "有害事象の要約:",
            "発現時期 / 重篤性 / 追加確認事項:"
          ],
          sourceSummary: "音声ソース: {value}",
          sourcePending: "音声メモの要約待ち"
        }
      },
      chatbot: {
        reviewAndSubmit: "確認して送信",
        questionOf: "質問 {current} / {total}",
        noResponseProvided: "回答なし",
        defaultHelper: "自由記述で回答するか、以下から最も近い選択肢を選んでください。",
        assistantName: "アシスタント",
        userName: "あなた",
        introChip: "StellaSignal 会話アシスタント",
        introHello: "こんにちは。Astellas 製品の副作用の疑いを報告するお手伝いをします。",
        introFollowup: "一度に1つずつ質問し、安全性チームに必要な構造化情報へ変換します。",
        reviewMeta: "アシスタント • 確認して送信",
        reviewBubble: "ありがとうございます。提出用症例を作成するのに十分な情報がそろいました。準備ができたら完全性パネルを確認して送信してください。",
        conversationComplete: "会話が完了しました",
        completeHint: "回答を確認し、必要に応じて報告を送信するか会話をやり直してください。",
        completePanel: "チャットボット報告を送信するか、会話をやり直せます。",
        send: "送信",
        sendReply: "回答を送信",
        requiredTag: "必須",
        emptySummary: "保存されたチャットボット回答がここに表示されます。",
        privacyRequired: "チャットボット受付を開始する前に、Astellas プライバシー通知へ同意してください。",
        answerRequired: "続行するには、この質問への回答が必要です。",
        submitIncomplete: "チャットボット報告にはまだ必須 ICH 項目が不足しています。必須質問をすべて完了してから送信してください。",
        submitted: "チャットボット報告を送信しました"
      },
      webform: {
        privacyRequired: "公開ウェブフォームを入力する前に、Astellas プライバシー通知へ同意してください。",
        submitIncomplete: "公開ウェブフォーム報告を送信する前に、必須 ICH 項目をすべて入力してください。",
        submitted: "ウェブフォーム報告を送信しました"
      },
      voice: {
        privacyRequired: "音声提出フォームを入力する前に、Astellas プライバシー通知へ同意してください。",
        submitIncomplete: "音声報告を送信する前に、必要な構造化安全性情報をすべて確認してください。",
        transcriptRequired: "このデモ提出では、音声メッセージの文字起こしまたは要約を入力してください。",
        submitted: "音声報告を送信しました"
      },
      steps: {
        reporterType: {
          label: "報告者区分",
          prompt: "この事象を報告しているのは誰ですか？",
          helperText: "患者、介護者、医療従事者など、報告者に最も近い区分を選んでください。",
          options: { patient: "患者", carer: "介護者", hcp: "医療従事者", other: "その他" }
        },
        reporterCountry: {
          label: "報告者の国",
          prompt: "どの国から報告していますか？",
          helperText: "この副作用報告を行っている報告者の所在国を選択してください。"
        },
        reporterName: {
          label: "報告者名",
          prompt: "報告者として使用できる氏名またはイニシャルを教えてください。",
          helperText: "追加確認のため識別できれば、フルネームでもイニシャルでも構いません。",
          placeholder: "氏名またはイニシャル"
        },
        reporterContact: {
          label: "報告者の連絡先",
          prompt: "追加確認のための最適なメールアドレスまたは電話番号は何ですか？",
          helperText: "必要時に安全性チームが連絡できるメールアドレスまたは電話番号を入力してください。",
          placeholder: "メールアドレスまたは電話番号"
        },
        patientId: {
          label: "識別可能な患者",
          prompt: "患者イニシャルまたは匿名の患者参照情報を入力してください。",
          helperText: "不要な個人情報を共有せず、特定の患者に紐づけられる識別子を入力してください。",
          placeholder: "患者イニシャルまたはID"
        },
        patientAgeOrDob: {
          label: "患者の年齢または生年月日",
          prompt: "患者の年齢または生年月日を教えてください。",
          helperText: "年齢、または YYYY-MM-DD 形式の生年月日を入力してください。",
          placeholder: "例: 54歳 / 1970-02-14"
        },
        patientSex: {
          label: "患者の性別",
          prompt: "患者の性別は何ですか？",
          helperText: "分からない場合は「不明」を選択してください。",
          options: { Female: "女性", Male: "男性", Intersex: "インターセックス", Unknown: "不明" }
        },
        suspectProduct: {
          label: "被疑製品",
          prompt: "どの製品または薬剤が事象に関連していると思われますか？",
          helperText: "副作用に関連していると考えられる Astellas 製品または薬剤を選択してください。"
        },
        dosageForm: {
          label: "剤形",
          prompt: "分かる場合、どの剤形でしたか？",
          helperText: "分かる場合は、錠剤、カプセル、注射剤など製品の剤形を選択してください。"
        },
        batchLotSerialNumber: {
          label: "バッチ / ロット / 製造番号",
          prompt: "分かる場合、包装に記載されたバッチ、ロット、または製造番号は何ですか？",
          helperText: "通常、箱、ラベル、ブリスター、バイアル、または機器包装に記載されています。分からない場合は空欄で構いません。",
          placeholder: "バッチ、ロット、または製造番号"
        },
        expiryDate: {
          label: "使用期限",
          prompt: "分かる場合、使用期限はいつですか？ YYYY-MM-DD 形式で入力してください。",
          helperText: "可能であれば YYYY-MM-DD 形式で正確に入力してください。分からない場合は省略できます。",
          placeholder: "YYYY-MM-DD"
        },
        aeDescription: {
          label: "有害事象の内容",
          prompt: "報告者の言葉で何が起きたか説明してください。",
          helperText: "何が起きたか、いつ始まったか、どのくらい続いたか、患者へどのような影響があったかを含めてください。",
          placeholder: "事象、時期、影響を説明してください"
        },
        serious: {
          label: "重篤性",
          prompt: "この事象は重篤だと思いますか？",
          helperText: "呼吸困難、顔や喉の腫れ、胸痛、失神を伴う急激な血圧低下、重度の皮膚障害などがある場合は「はい」を選択してください。",
          options: { unknown: "不明", yes: "はい", no: "いいえ" }
        },
        contactConsent: {
          label: "追加連絡への同意",
          prompt: "追加確認のために安全性チームから連絡してもよいですか？",
          helperText: "報告に関する追加情報のため、連絡を許可する場合は「はい」を選択してください。",
          options: { yes: "はい", no: "いいえ", unknown: "不明" }
        },
        followUpNotes: {
          label: "追加メモ",
          prompt: "この報告を送信する前に、ほかに共有すべきことはありますか？",
          helperText: "治療内容、回復状況、前の回答で触れていない補足事項などを記載してください。",
          placeholder: "任意の補足メモ"
        }
      }
    }
  };

  function getPortalLocale() {
    return PORTAL_TRANSLATIONS[portalLanguageState.current] || PORTAL_TRANSLATIONS.en;
  }

  function getTranslationValue(path) {
    return path.split(".").reduce(function (result, key) {
      return result && Object.prototype.hasOwnProperty.call(result, key) ? result[key] : undefined;
    }, getPortalLocale());
  }

  function t(path) {
    var value = getTranslationValue(path);
    return value == null ? "" : value;
  }

  function interpolate(template, values) {
    return String(template || "").replace(/\{(\w+)\}/g, function (_, key) {
      return Object.prototype.hasOwnProperty.call(values || {}, key) ? values[key] : "";
    });
  }

  function registerLanguageListener(listener) {
    portalLanguageState.listeners.push(listener);
  }

  function notifyLanguageListeners() {
    portalLanguageState.listeners.forEach(function (listener) {
      listener(portalLanguageState.current);
    });
  }

  function updateLanguageButtons() {
    document.querySelectorAll(".language-toggle-btn[data-lang]").forEach(function (button) {
      var active = button.getAttribute("data-lang") === portalLanguageState.current;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function setText(selector, value) {
    var element = document.querySelector(selector);
    if (element) {
      element.textContent = value;
    }
  }

  function setHtml(selector, value) {
    var element = document.querySelector(selector);
    if (element) {
      element.innerHTML = value;
    }
  }

  function setPlaceholder(id, value) {
    var element = document.getElementById(id);
    if (element) {
      element.setAttribute("placeholder", value);
    }
  }

  function setSelectOptionLabels(selectId, labelMap) {
    var select = document.getElementById(selectId);
    if (!select) {
      return;
    }

    Array.from(select.options).forEach(function (option) {
      if (Object.prototype.hasOwnProperty.call(labelMap, option.value)) {
        option.textContent = labelMap[option.value];
      }
    });
  }

  function getTranslatedFieldLabel(key, fallback) {
    return t("fields." + key) || fallback;
  }

  function getLocalizedChatbotStep(step) {
    var translation = getTranslationValue("steps." + step.key) || {};
    var optionLabels = translation.options || {};
    return {
      key: step.key,
      label: translation.label || step.label,
      prompt: translation.prompt || step.prompt,
      helperText: translation.helperText || step.helperText,
      type: step.type,
      placeholder: translation.placeholder || step.placeholder,
      required: step.required,
      options: (step.options || []).map(function (option) {
        return {
          value: option.value,
          label: Object.prototype.hasOwnProperty.call(optionLabels, option.value) ? optionLabels[option.value] : option.label
        };
      })
    };
  }

  function applyStaticTranslations() {
    var staticContent = getTranslationValue("staticContent");
    var chatbotContent = staticContent.chatbot;
    var webformContent = staticContent.webform;
    var voiceContent = staticContent.voice;
    var chooserCards = document.querySelectorAll("#channelChooserCard .channel-card");
    var ribbonItems = document.querySelectorAll(".portal-ribbon-item");
    var heroParagraphs = document.querySelectorAll(".portal-hero-copy > p");
    var heroListItems = document.querySelectorAll(".portal-side-effect-list li");
    var webformLegends = document.querySelectorAll("#externalWebform > fieldset > legend");
    var webformHelpers = document.querySelectorAll("#externalWebform .helper-copy");
    var voiceLegends = document.querySelectorAll("#voiceForm > fieldset > legend");
    var voiceHelpers = document.querySelectorAll("#voiceForm .helper-copy");

    document.title = staticContent.title;
    document.documentElement.lang = portalLanguageState.current === "ja" ? "ja" : "en";

    setText(".language-toggle-label", t("general.languageLabel"));
    setText("#portalLangEn", t("general.english"));
    setText("#portalLangJa", t("general.japanese"));
    setText(".portal-kicker", staticContent.headerKicker);
    setText(".portal-copy", staticContent.headerCopy);
    setText(".portal-meta-label", staticContent.alwaysOnLabel);
    setText(".portal-meta-pill strong", staticContent.alwaysOnValue);
    setText(".portal-link-btn", staticContent.openLink);

    staticContent.ribbonItems.forEach(function (item, index) {
      if (ribbonItems[index]) {
        var title = ribbonItems[index].querySelector("strong");
        var body = ribbonItems[index].querySelector("span");
        if (title) title.textContent = item.title;
        if (body) body.textContent = item.body;
      }
    });

    if (heroParagraphs[0]) heroParagraphs[0].textContent = staticContent.heroIntro;
    setHtml(".portal-side-effect-note p", staticContent.heroSimpleTerms);
    if (heroListItems[0]) heroListItems[0].innerHTML = staticContent.heroMainEffect;
    if (heroListItems[1]) heroListItems[1].innerHTML = staticContent.heroSideEffect;
    if (heroParagraphs[1]) heroParagraphs[1].textContent = staticContent.heroOutro;
    var heroImage = document.querySelector(".portal-side-effect-image");
    if (heroImage) {
      heroImage.setAttribute("alt", staticContent.heroImageAlt);
    }

    setText("#channelChooserCard .eyebrow", staticContent.chooserEyebrow);
    setText("#channelChooserCard h3", staticContent.chooserTitle);
    setText("#channelChooserCard .portal-section-copy", staticContent.chooserCopy);
    staticContent.channelCards.forEach(function (item, index) {
      var card = chooserCards[index];
      if (!card) return;
      var tag = card.querySelector(".channel-tag");
      var title = card.querySelector("strong");
      var body = card.querySelector("p");
      if (tag) tag.textContent = item.tag;
      if (title) title.textContent = item.title;
      if (body) body.textContent = item.body;
    });

    setText("#chatbotPanel .card-header .eyebrow", chatbotContent.channelEyebrow);
    setText("#chatbotHeading", chatbotContent.title);
    setHtml("label[for='chatbotPrivacyConsent'] .consent-copy", interpolate(chatbotContent.consentCopy, { url: PRIVACY_NOTICE_URL }));
    setText("#chatbotPanel .consent-helper", chatbotContent.consentHelper);
    setText("#chatbotPanel .chatbot-window-header .eyebrow", chatbotContent.assistantEyebrow);
    setText("#chatbotPanel .chatbot-window-header h4", chatbotContent.assistantTitle);
    setText("#chatbotPanel .chatbot-meta-pill", chatbotContent.assistantPill);
    setText("#chatbotPanel .chatbot-summary-card .eyebrow", chatbotContent.summaryEyebrow);
    setText("#chatbotPanel .chatbot-summary-card h3", chatbotContent.summaryTitle);
    setText("#chatbotPanel .chatbot-summary-card .helper-copy", chatbotContent.summaryCopy);
    setText("#chatbotSubmitBtn", chatbotContent.submit);
    setText("#chatbotRestartBtn", chatbotContent.restart);
    setText("#chatbotPanel .chatbot-sidecard .support-note strong", chatbotContent.howItWorksTitle);
    setText("#chatbotPanel .chatbot-sidecard .support-note p", chatbotContent.howItWorksBody);
    setText("#chatbotPanel .chatbot-sidecard .card-header .eyebrow", chatbotContent.readinessEyebrow);
    setText("#chatbotPanel .chatbot-sidecard .card-header h3", chatbotContent.readinessTitle);
    setText("#chatbotPanel .chatbot-sidecard .card-header .helper-copy", chatbotContent.readinessCopy);

    setText("#webformPanel .card-header .eyebrow", webformContent.channelEyebrow);
    setText("#webformHeading", webformContent.title);
    setHtml("label[for='webformPrivacyConsent'] .consent-copy", interpolate(webformContent.consentCopy, { url: PRIVACY_NOTICE_URL }));
    setText("#webformPanel .consent-helper", webformContent.consentHelper);
    webformContent.legends.forEach(function (value, index) {
      if (webformLegends[index]) {
        webformLegends[index].textContent = value;
      }
    });
    Object.keys(webformContent.labels).forEach(function (key) {
      setHtml("label[for='" + key + "']", webformContent.labels[key]);
    });
    Object.keys(webformContent.placeholders).forEach(function (key) {
      setPlaceholder(key, webformContent.placeholders[key]);
    });
    if (webformHelpers[0]) webformHelpers[0].textContent = webformContent.dobHelper;
    setText("#webformPanel .inline-guidance strong", webformContent.batchTitle);
    setText("#webformPanel .inline-guidance p", webformContent.batchBody);
    setText("#webformPanel button[type='submit']", webformContent.submit);
    setText("#webformResetBtn", webformContent.reset);
    setText("#webformPanel .sticky-card .eyebrow", webformContent.validationEyebrow);
    setText("#webformPanel .sticky-card h3", webformContent.validationTitle);
    setText("#webformPanel .sticky-card .card-header .helper-copy", webformContent.validationCopy);
    setText("#webformPanel .sticky-card .support-note strong", webformContent.routingTitle);
    setText("#webformPanel .sticky-card .support-note p", webformContent.routingBody);

    setText("#voicePanel .card-header .eyebrow", voiceContent.channelEyebrow);
    setText("#voiceHeading", voiceContent.title);
    setHtml("label[for='voicePrivacyConsent'] .consent-copy", interpolate(voiceContent.consentCopy, { url: PRIVACY_NOTICE_URL }));
    setText("#voicePanel .consent-helper", voiceContent.consentHelper);
    voiceContent.legends.forEach(function (value, index) {
      if (voiceLegends[index]) {
        voiceLegends[index].textContent = value;
      }
    });
    if (voiceHelpers[0]) voiceHelpers[0].textContent = voiceContent.introCopy;
    setText("label[for='voiceFile']", voiceContent.uploadLabel);
    setText("#voiceRecordBtn", voiceContent.record);
    setText("#voiceStopBtn", voiceContent.stop);
    setText("#voiceTranscribeBtn", voiceContent.transcribe);
    setText("#voiceTranscriptTemplateBtn", voiceContent.template);
    if (voiceHelpers[1]) voiceHelpers[1].textContent = voiceContent.transcriptServiceCopy;
    setText("label[for='voiceTranscript']", voiceContent.transcriptLabel);
    setPlaceholder("voiceTranscript", voiceContent.transcriptPlaceholder);
    if (document.getElementById("voiceTranscriptHint") && !document.getElementById("voiceTranscript").value) {
      document.getElementById("voiceTranscriptHint").textContent = voiceContent.transcriptHint;
    }
    Object.keys(voiceContent.labels).forEach(function (key) {
      setHtml("label[for='" + key + "']", voiceContent.labels[key]);
    });
    Object.keys(voiceContent.placeholders).forEach(function (key) {
      setPlaceholder(key, voiceContent.placeholders[key]);
    });
    if (voiceHelpers[2]) voiceHelpers[2].textContent = voiceContent.dobHelper;
    setText("#voicePanel .inline-guidance strong", voiceContent.batchTitle);
    setText("#voicePanel .inline-guidance p", voiceContent.batchBody);
    setText("#voicePanel button[type='submit']", voiceContent.submit);
    setText("#voiceResetBtn", voiceContent.reset);
    setText("#voicePanel .sticky-card .eyebrow", voiceContent.validationEyebrow);
    setText("#voicePanel .sticky-card h3", voiceContent.validationTitle);
    setText("#voicePanel .sticky-card .card-header .helper-copy", voiceContent.validationCopy);
    setText("#voicePanel .sticky-card .support-note strong", voiceContent.designTitle);
    setText("#voicePanel .sticky-card .support-note p", voiceContent.designBody);

    setSelectOptionLabels("webReporterType", {
      patient: t("general.patient"),
      carer: t("general.carer"),
      hcp: t("general.hcp"),
      other: t("general.other")
    });
    setSelectOptionLabels("webPatientSex", {
      "": t("general.select"),
      Female: t("general.female"),
      Male: t("general.male"),
      Intersex: t("general.intersex"),
      Unknown: t("general.unknown")
    });
    setSelectOptionLabels("webSerious", {
      unknown: t("general.unknown"),
      yes: t("general.yes"),
      no: t("general.no")
    });
    setSelectOptionLabels("webConsent", {
      yes: t("general.yes"),
      no: t("general.no"),
      unknown: t("general.unknown")
    });
    setSelectOptionLabels("webPriority", {
      Routine: t("general.routine"),
      Priority: t("general.priority"),
      Critical: t("general.critical")
    });
    setSelectOptionLabels("voiceReporterType", {
      patient: t("general.patient"),
      carer: t("general.carer"),
      hcp: t("general.hcp"),
      other: t("general.other")
    });
    setSelectOptionLabels("voicePatientSex", {
      "": t("general.select"),
      Female: t("general.female"),
      Male: t("general.male"),
      Intersex: t("general.intersex"),
      Unknown: t("general.unknown")
    });
    setSelectOptionLabels("voiceSerious", {
      unknown: t("general.unknown"),
      yes: t("general.yes"),
      no: t("general.no")
    });
    setSelectOptionLabels("voiceConsent", {
      yes: t("general.yes"),
      no: t("general.no"),
      unknown: t("general.unknown")
    });
  }

  function setPortalLanguage(language) {
    if (!PORTAL_TRANSLATIONS[language]) {
      return;
    }

    portalLanguageState.current = language;
    updateLanguageButtons();
    populateManagedOptions();
    applyStaticTranslations();
    notifyLanguageListeners();
  }

  function bindLanguageToggle() {
    document.querySelectorAll(".language-toggle-btn[data-lang]").forEach(function (button) {
      button.addEventListener("click", function () {
        setPortalLanguage(button.getAttribute("data-lang"));
      });
    });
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
    var currentValues = {
      webReporterCountry: document.getElementById("webReporterCountry") ? document.getElementById("webReporterCountry").value : "",
      webPatientCountry: document.getElementById("webPatientCountry") ? document.getElementById("webPatientCountry").value : "",
      webProduct: document.getElementById("webProduct") ? document.getElementById("webProduct").value : "",
      webDosageForm: document.getElementById("webDosageForm") ? document.getElementById("webDosageForm").value : "",
      voiceReporterCountry: document.getElementById("voiceReporterCountry") ? document.getElementById("voiceReporterCountry").value : "",
      voiceProduct: document.getElementById("voiceProduct") ? document.getElementById("voiceProduct").value : "",
      voiceDosageForm: document.getElementById("voiceDosageForm") ? document.getElementById("voiceDosageForm").value : ""
    };
    var countryOptions = buildSelectOptions(getReferenceValues("COUNTRY_OPTIONS"), t("general.selectCountry"));
    var optionalCountryOptions = buildSelectOptions(getReferenceValues("COUNTRY_OPTIONS"), t("general.optionalIfSameAsReporter"));
    var productOptions = buildSelectOptions(getReferenceValues("PRODUCT_OPTIONS"), t("general.selectProduct"));
    var dosageOptions = buildSelectOptions(getReferenceValues("DOSAGE_FORM_OPTIONS"), t("general.selectDosageForm"));

    setSelectOptions("webReporterCountry", countryOptions, currentValues.webReporterCountry);
    setSelectOptions("webPatientCountry", optionalCountryOptions, currentValues.webPatientCountry);
    setSelectOptions("webProduct", productOptions, currentValues.webProduct);
    setSelectOptions("webDosageForm", dosageOptions, currentValues.webDosageForm);
    setSelectOptions("voiceReporterCountry", countryOptions, currentValues.voiceReporterCountry);
    setSelectOptions("voiceProduct", productOptions, currentValues.voiceProduct);
    setSelectOptions("voiceDosageForm", dosageOptions, currentValues.voiceDosageForm);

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
        "<span>" + escapeHtml(getTranslatedFieldLabel(field.key, field.label)) + "</span>" +
        "<strong class=\"state " + (complete ? "complete" : "missing") + "\">" + (complete ? t("checklist.complete") : t("checklist.missing")) + "</strong>" +
      "</div>";
    }).join("");

    badge.textContent = missing.length === 0 ? t("checklist.badgeComplete") : t("checklist.badgeIncomplete");
    badge.className = "status-badge " + (missing.length === 0 ? "success" : "warn");
    return missing;
  }

  function showSubmissionResult(record, message) {
    var panel = document.getElementById("submissionResult");
    panel.classList.remove("hidden");
    panel.innerHTML = "" +
      "<div class=\"submission-result\">" +
        "<p class=\"eyebrow\">" + escapeHtml(t("submission.eyebrow")) + "</p>" +
        "<h3>" + escapeHtml(message) + "</h3>" +
        "<p>" + interpolate(t("submission.normalized"), { caseId: escapeHtml(record.caseId) }) + "</p>" +
        "<div class=\"result-grid\">" +
          "<div class=\"detail-field\"><span>" + escapeHtml(t("submission.channel")) + "</span><strong>" + escapeHtml(record.sourceChannel) + "</strong></div>" +
          "<div class=\"detail-field\"><span>" + escapeHtml(t("submission.reporter")) + "</span><strong>" + escapeHtml(record.reporterName || t("general.notProvided")) + "</strong></div>" +
          "<div class=\"detail-field\"><span>" + escapeHtml(t("submission.product")) + "</span><strong>" + escapeHtml(record.suspectProduct || t("general.notProvided")) + "</strong></div>" +
          "<div class=\"detail-field\"><span>" + escapeHtml(t("submission.followUpNeeded")) + "</span><strong>" + escapeHtml(record.followUpNeeded ? t("general.yes") : t("general.no")) + "</strong></div>" +
        "</div>" +
        "<div class=\"button-row\">" +
          "<a href=\"index.html\" class=\"primary-btn link-btn\">" + escapeHtml(t("submission.review")) + "</a>" +
          "<button type=\"button\" class=\"secondary-btn\" id=\"dismissResultBtn\">" + escapeHtml(t("submission.continue")) + "</button>" +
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
        error.textContent = t("webform.privacyRequired");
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
        error.textContent = t("webform.submitIncomplete");
        error.classList.remove("hidden");
        updateState();
        return;
      }

      storeCase(record);
      form.reset();
      applyDefaults();
      privacyGate.reset();
      updateState();
      showSubmissionResult(record, t("webform.submitted"));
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
    registerLanguageListener(updateState);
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
        fileMeta.textContent = t("staticContent.voice.noAudio");
        transcriptHint.textContent = t("staticContent.voice.transcriptHint");
        return;
      }

      generatedAudioUrl = URL.createObjectURL(selectedAudioFile);
      audioPreview.src = generatedAudioUrl;
      audioPreview.classList.remove("hidden");

      var sizeInKb = Math.max(1, Math.round(selectedAudioFile.size / 1024));
      var sourceLabel = selectedAudioSource === "recording" ? t("staticContent.voice.recordedInBrowser") : t("staticContent.voice.uploadedFile");
      fileMeta.textContent = sourceLabel + ": " + selectedAudioFile.name + " (" + sizeInKb + " KB)";
      transcriptHint.textContent = t("staticContent.voice.audioReadyHint");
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
        setCaptureStatus(t("staticContent.voice.attachBeforeTranscript"), "is-warning");
        return Promise.resolve(null);
      }

      if (!service || typeof service.transcribeAudio !== "function") {
        setCaptureStatus(t("staticContent.voice.unavailableService"), "is-warning");
        return Promise.resolve(null);
      }

      error.classList.add("hidden");
      setSubmissionBusyState(true);
      setCaptureStatus(t("staticContent.voice.sendingAudio"), "");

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
        transcriptHint.textContent = t("staticContent.voice.generatedTranscriptHint");
        setCaptureStatus(t("staticContent.voice.transcriptReady"), "is-ready");
        updateState();
        return transcriptionResult;
      }).catch(function (transcriptionError) {
        var message = transcriptionError && transcriptionError.message
          ? transcriptionError.message
          : t("staticContent.voice.transcriptionFailed");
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
          ? t("staticContent.voice.defaultCaptureStatus")
          : t("staticContent.voice.unsupportedCaptureStatus"),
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
        setCaptureStatus(t("staticContent.voice.attachedStatus"), "is-ready");
      } else if (recordingSupported) {
        setCaptureStatus(t("staticContent.voice.defaultCaptureStatus"), "");
      }
      updateState();
    });

    transcriptTemplateBtn.addEventListener("click", function () {
      if (isPresent(transcriptField.value)) {
        transcriptField.focus();
        return;
      }

      var file = getSelectedFile(selectedAudioFile, fileInput);
      var sourceSummary = interpolate(t("staticContent.voice.sourceSummary"), {
        value: file ? file.name : t("staticContent.voice.sourcePending")
      });
      transcriptField.value = [
        sourceSummary,
        t("staticContent.voice.transcriptTemplateLines.0"),
        t("staticContent.voice.transcriptTemplateLines.1"),
        t("staticContent.voice.transcriptTemplateLines.2"),
        t("staticContent.voice.transcriptTemplateLines.3"),
        t("staticContent.voice.transcriptTemplateLines.4")
      ].join("\n");
      transcriptField.focus();
      setCaptureStatus(t("staticContent.voice.templateInserted"), "is-ready");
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
        setCaptureStatus(t("staticContent.voice.recordingNotSupported"), "is-warning");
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
              setCaptureStatus(t("staticContent.voice.defaultCaptureStatus"), "");
            }
            updateState();
            return;
          }

          var blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || "audio/webm" });
          var extension = blob.type.indexOf("ogg") !== -1 ? "ogg" : "webm";
          var file = new File([blob], "voice-note-" + Date.now() + "." + extension, { type: blob.type || "audio/webm" });

          syncRecordedFileToInput(file);
          setSelectedAudio(file, "recording");
          setCaptureStatus(t("staticContent.voice.recordingCaptured"), "is-ready");
          recordedChunks = [];
          updateRecordingButtons(false);
          stopMediaStream();
          updateState();
        });

        mediaRecorder.start();
        updateRecordingButtons(true);
        setCaptureStatus(t("staticContent.voice.recordingInProgress"), "is-recording");
      }).catch(function () {
        setCaptureStatus(t("staticContent.voice.microphoneDenied"), "is-warning");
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
        error.textContent = t("voice.privacyRequired");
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
          error.textContent = t("voice.submitIncomplete");
          error.classList.remove("hidden");
          updateState();
          return;
        }

        if (!isPresent(raw.voiceTranscript)) {
          error.textContent = t("voice.transcriptRequired");
          error.classList.remove("hidden");
          return;
        }

        storeCase(record);
        form.reset();
        applyDefaults();
        privacyGate.reset();
        updateState();
        showSubmissionResult(record, t("voice.submitted"));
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
    registerLanguageListener(function () {
      if (!selectedAudioFile) {
        setCaptureStatus(recordingSupported ? t("staticContent.voice.defaultCaptureStatus") : t("staticContent.voice.unsupportedCaptureStatus"), recordingSupported ? "" : "is-warning");
      }
      if (!selectedAudioFile) {
        fileMeta.textContent = t("staticContent.voice.noAudio");
      }
      if (!transcriptField.value) {
        transcriptHint.textContent = t("staticContent.voice.transcriptHint");
      }
      updateState();
    });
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
        return t("chatbot.reviewAndSubmit");
      }

      return interpolate(t("chatbot.questionOf"), {
        current: String(state.stepIndex + 1),
        total: String(CHATBOT_STEPS.length)
      });
    }

    function getAnswerDisplay(step, value) {
      if (!isPresent(value)) {
        return t("chatbot.noResponseProvided");
      }

      if (step && step.type === "select") {
        var localizedStep = getLocalizedChatbotStep(step);
        var selectedOption = (localizedStep.options || []).find(function (option) {
          return option.value === value;
        });

        return selectedOption ? selectedOption.label : value;
      }

      return value;
    }

    function getStepHelperText(step) {
      if (step && isPresent(step.helperText)) {
        return getLocalizedChatbotStep(step).helperText;
      }

      return t("chatbot.defaultHelper");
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
        "<div class=\"chatbot-date-chip\">" + escapeHtml(t("chatbot.introChip")) + "</div>",
        "<div class=\"chatbot-message-row bot-row\">" +
          "<div class=\"chatbot-message-meta\">" + escapeHtml(t("chatbot.assistantName")) + "</div>" +
          "<div class=\"chatbot-bubble bot intro\">" + escapeHtml(t("chatbot.introHello")) + "</div>" +
        "</div>",
        "<div class=\"chatbot-message-row bot-row\">" +
          "<div class=\"chatbot-message-meta\">" + escapeHtml(t("chatbot.assistantName")) + "</div>" +
          "<div class=\"chatbot-bubble bot soft\">" + escapeHtml(t("chatbot.introFollowup")) + "</div>" +
        "</div>"
      ];

      state.history.forEach(function (item) {
        conversation.push(
          "<div class=\"chatbot-message-row bot-row\">" +
            "<div class=\"chatbot-message-meta\">" + escapeHtml(t("chatbot.assistantName")) + "</div>" +
            "<div class=\"chatbot-bubble bot\"><strong>" + escapeHtml(item.label) + ":</strong> " + escapeHtml(item.prompt) + "</div>" +
          "</div>"
        );

        conversation.push(
          "<div class=\"chatbot-message-row user-row\">" +
            "<div class=\"chatbot-message-meta\">" + escapeHtml(t("chatbot.userName")) + "</div>" +
            "<div class=\"chatbot-bubble user\">" + escapeHtml(item.answerDisplay) + "</div>" +
          "</div>"
        );
      });

      if (state.stepIndex >= CHATBOT_STEPS.length) {
        conversation.push(
          "<div class=\"chatbot-message-row bot-row\">" +
            "<div class=\"chatbot-message-meta\">" + escapeHtml(t("chatbot.reviewMeta")) + "</div>" +
            "<div class=\"chatbot-bubble bot complete\">" + escapeHtml(t("chatbot.reviewBubble")) + "</div>" +
          "</div>"
        );
      }

      messages.innerHTML = conversation.join("");

      messages.scrollTop = messages.scrollHeight;
    }

    function buildInput(step) {
      var html = "";
      var localizedStep = getLocalizedChatbotStep(step);
      if (step.type === "select") {
        var options = localizedStep.options.slice();

        if (step.required && !options.some(function (option) { return option.value === ""; })) {
          options.unshift({ value: "", label: t("general.chooseOption") });
        }

        html = "<select id=\"chatbotAnswerField\" aria-label=\"" + escapeHtml(localizedStep.label) + "\">" + options.map(function (option) {
          var selected = state.raw[step.key] === option.value ? " selected" : "";
          return "<option value=\"" + escapeHtml(option.value) + "\"" + selected + ">" + escapeHtml(option.label) + "</option>";
        }).join("") + "</select>";
      } else if (step.type === "textarea") {
        html = "<textarea id=\"chatbotAnswerField\" placeholder=\"" + escapeHtml(localizedStep.placeholder || "") + "\" aria-label=\"" + escapeHtml(localizedStep.label) + "\"></textarea>";
      } else {
        html = "<input id=\"chatbotAnswerField\" value=\"" + escapeHtml(state.raw[step.key] || "") + "\" placeholder=\"" + escapeHtml(localizedStep.placeholder || "") + "\" aria-label=\"" + escapeHtml(localizedStep.label) + "\" />";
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
        var localizedStep = getLocalizedChatbotStep(step);
        return "<div class=\"detail-field\"><span>" + escapeHtml(localizedStep.label) + "</span><strong>" + escapeHtml(getAnswerDisplay(step, state.raw[step.key])) + "</strong></div>";
      });

      if (!items.length) {
        summary.innerHTML = "<div class=\"empty-state\">" + escapeHtml(t("chatbot.emptySummary")) + "</div>";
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
        promptLabel.textContent = t("chatbot.conversationComplete");
        if (promptHint) {
          promptHint.textContent = t("chatbot.completeHint");
        }
        stepForm.classList.add("is-complete");
        sendButton.classList.add("hidden");
        inputHost.innerHTML = "<div class=\"support-note soft-note\"><p>" + escapeHtml(t("chatbot.completePanel")) + "</p></div>";
        return;
      }

      var step = CHATBOT_STEPS[state.stepIndex];
      var localizedStep = getLocalizedChatbotStep(step);
      stepForm.classList.remove("is-complete");
      sendButton.classList.remove("hidden");
      sendButton.textContent = step.type === "textarea" ? t("chatbot.sendReply") : t("chatbot.send");
      promptLabel.textContent = localizedStep.prompt + (step.required ? " *" : "");
      if (promptHint) {
        promptHint.textContent = getStepProgressLabel() + " • " + localizedStep.label + (step.required ? " • " + t("chatbot.requiredTag") : "") + " — " + getStepHelperText(step);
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
        inlineError.textContent = t("chatbot.privacyRequired");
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
        inlineError.textContent = t("chatbot.answerRequired");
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
      var localizedStep = getLocalizedChatbotStep(step);
      state.history.push({
        label: localizedStep.label,
        prompt: localizedStep.prompt,
        answer: answer || t("chatbot.noResponseProvided"),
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
        submitError.textContent = t("chatbot.privacyRequired");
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
        submitError.textContent = t("chatbot.submitIncomplete");
        submitError.classList.remove("hidden");
        return;
      }

      storeCase(record);
      showSubmissionResult(record, t("chatbot.submitted"));
      resetChat();
      privacyGate.reset();
    });

    resetChat();
    privacyGate.reset();
    registerLanguageListener(function () {
      renderState();
      if (!isPresent(state.raw.chatbotTranscript)) {
        renderSummary();
      }
    });
  }

  function init() {
    populateManagedOptions();
    bindLanguageToggle();
    bindChannelTabs();
    bindChatbot();
    bindWebform();
    bindVoiceForm();
    setPortalLanguage(portalLanguageState.current);
  }

  document.addEventListener("DOMContentLoaded", init);
})();