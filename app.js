(function () {
  function createAppStore() {
    var listeners = {};
    var selectedCaseId = null;
    var cases = loadCases();

    function normalizeCase(record) {
      return window.AppSchema.enrichCaseRecord(record);
    }

    function loadCases() {
      return window.AppSchema.getStoredCases(window.MockCases).map(normalizeCase);
    }

    function persist() {
      window.AppSchema.saveStoredCases(cases);
    }

    function emit(eventName) {
      (listeners[eventName] || []).forEach(function (handler) {
        handler();
      });
    }

    return {
      getCases: function () {
        return cases.slice().sort(function (a, b) {
          return new Date(b.reportedAt) - new Date(a.reportedAt);
        });
      },
      addCase: function (record) {
        var normalizedRecord = normalizeCase(record);
        cases.push(normalizedRecord);
        persist();
        selectedCaseId = normalizedRecord.caseId;
        emit("cases:updated");
        emit("case:selected");
        updateCaseCountChip(this.getCases().length);
      },
      updateCase: function (caseId, updates, metadata) {
        var currentRecord = cases.find(function (item) {
          return item.caseId === caseId;
        });

        if (!currentRecord) {
          return null;
        }

        var nextRecord = window.AppSchema.updateCaseRecord(currentRecord, updates || {}, metadata || {});

        cases = cases.map(function (item) {
          return item.caseId === caseId ? nextRecord : item;
        });

        persist();
        selectedCaseId = nextRecord.caseId;
        emit("cases:updated");
        emit("case:selected");
        return nextRecord;
      },
      resetCases: function () {
        cases = window.MockCases.map(normalizeCase);
        persist();
        selectedCaseId = cases.length ? cases[0].caseId : null;
        emit("cases:updated");
        emit("case:selected");
        updateCaseCountChip(this.getCases().length);
      },
      on: function (eventName, handler) {
        listeners[eventName] = listeners[eventName] || [];
        listeners[eventName].push(handler);
      },
      selectCase: function (caseId, silent) {
        selectedCaseId = caseId;
        if (!silent) {
          emit("case:selected");
        }
      },
      getSelectedCaseId: function () {
        return selectedCaseId;
      },
      getCaseById: function (caseId) {
        var record = this.getCases().find(function (item) { return item.caseId === caseId; }) || null;
        return record ? normalizeCase(record) : null;
      },
      navigate: function (viewId) {
        showView(viewId);
      }
    };
  }

  function updateCaseCountChip(count) {
    document.getElementById("caseCountChip").textContent = count;
  }

  function showView(viewId) {
    document.querySelectorAll(".view-panel").forEach(function (panel) {
      panel.classList.toggle("active", panel.id === viewId);
    });

    document.querySelectorAll(".nav-btn").forEach(function (button) {
      var active = button.getAttribute("data-view") === viewId;
      button.classList.toggle("active", active);
    });

    var titles = {
      intakeView: "Omnichannel Intake",
      casesView: "Standardized Case Reporting",
      dashboardView: "Administrator Dashboard"
    };
    document.getElementById("viewTitle").textContent = titles[viewId] || "StellaSignal";
  }

  function bindNavigation(app) {
    document.querySelectorAll(".nav-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        app.navigate(button.getAttribute("data-view"));
      });
    });

    document.getElementById("resetDataBtn").addEventListener("click", function () {
      app.resetCases();
      app.navigate("dashboardView");
    });
  }

  function init() {
    var app = createAppStore();
    updateCaseCountChip(app.getCases().length);
    app.selectCase(app.getCases().length ? app.getCases()[0].caseId : null, true);

    bindNavigation(app);
    window.IntakeModule.bind(app);
    window.CasesModule.bind(app);
    window.DashboardModule.bind(app);
    showView("intakeView");
  }

  document.addEventListener("DOMContentLoaded", init);
})();