(function () {
  var dashboardState = {
    country: "all",
    product: "all",
    ageGroup: "all",
    sex: "all"
  };
  var controlsBound = false;
  var AGE_GROUP_ORDER = ["0-17", "18-39", "40-64", "65+", "Unknown"];
  var SEX_ORDER = ["Female", "Male", "Intersex", "Unknown"];
  var UNMAPPED_SOC = "Unmapped / Other";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeForMatching(value) {
    return " " + String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() + " ";
  }

  function getSocReferenceMap() {
    var referenceData = window.ReferenceData || {};
    return Array.isArray(referenceData.SIDE_EFFECT_SOC_MAP) ? referenceData.SIDE_EFFECT_SOC_MAP : [];
  }

  function getCountry(caseRecord) {
    return caseRecord.patientCountry || caseRecord.reporterCountry || "Unknown";
  }

  function getSex(caseRecord) {
    return caseRecord.patientSex || "Unknown";
  }

  function isIsoDateString(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value || "").trim());
  }

  function getAgeFromDobString(value) {
    if (!isIsoDateString(value)) {
      return null;
    }

    var dob = new Date(String(value).trim() + "T00:00:00");
    if (Number.isNaN(dob.getTime())) {
      return null;
    }

    var today = new Date();
    var age = today.getFullYear() - dob.getFullYear();
    var monthDelta = today.getMonth() - dob.getMonth();

    if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < dob.getDate())) {
      age -= 1;
    }

    return age >= 0 ? age : null;
  }

  function getAgeNumber(value) {
    var rawValue = String(value || "").trim();
    if (!rawValue) {
      return null;
    }

    if (isIsoDateString(rawValue)) {
      return getAgeFromDobString(rawValue);
    }

    var match = rawValue.match(/\d{1,3}/);
    if (!match) {
      return null;
    }

    var numericAge = Number(match[0]);
    if (Number.isNaN(numericAge) || numericAge < 0 || numericAge > 130) {
      return null;
    }

    return numericAge;
  }

  function getPatientAgeGroup(caseRecord) {
    var age = getAgeNumber(caseRecord.patientAge) || getAgeNumber(caseRecord.patientAgeOrDob);

    if (age == null) {
      return "Unknown";
    }
    if (age <= 17) {
      return "0-17";
    }
    if (age <= 39) {
      return "18-39";
    }
    if (age <= 64) {
      return "40-64";
    }
    return "65+";
  }

  function getSocMatches(caseRecord) {
    var description = normalizeForMatching(caseRecord.aeDescription);
    var map = getSocReferenceMap();
    var socs = [];
    var seen = {};

    if (!String(caseRecord.aeDescription || "").trim()) {
      return [UNMAPPED_SOC];
    }

    map.forEach(function (entry) {
      [entry.preferredTerm, entry.synonym].forEach(function (term) {
        var normalizedTerm = normalizeForMatching(term);
        if (!term || normalizedTerm === "  ") {
          return;
        }
        if (description.indexOf(normalizedTerm) !== -1 && !seen[entry.soc]) {
          seen[entry.soc] = true;
          socs.push(entry.soc);
        }
      });
    });

    return socs.length ? socs : [UNMAPPED_SOC];
  }

  function hasMappedSoc(caseRecord) {
    var socs = getSocMatches(caseRecord);
    return socs.length && socs[0] !== UNMAPPED_SOC;
  }

  function kpiCard(label, value, sublabel) {
    return "<div class=\"kpi-card\">" +
      "<span>" + escapeHtml(label) + "</span>" +
      "<strong>" + escapeHtml(value) + "</strong>" +
      (sublabel ? "<small>" + escapeHtml(sublabel) + "</small>" : "") +
    "</div>";
  }

  function renderBarChart(containerId, items, formatter) {
    var container = document.getElementById(containerId);
    if (!container) {
      return;
    }

    if (!items.length) {
      container.innerHTML = "<div class=\"empty-state\">No data available for the current filters.</div>";
      return;
    }

    var max = Math.max.apply(null, items.map(function (item) { return item.value; })) || 1;
    container.innerHTML = items.map(function (item) {
      var width = Math.round((item.value / max) * 100);
      var valueLabel = formatter ? formatter(item) : item.value;
      return "<div class=\"trend-row\">" +
        "<div class=\"trend-label\"><span>" + escapeHtml(item.label) + "</span><span>" + escapeHtml(valueLabel) + "</span></div>" +
        "<div class=\"bar-track\"><div class=\"bar-fill\" style=\"width:" + width + "%\"></div></div>" +
      "</div>";
    }).join("");
  }

  function uniqueSorted(values) {
    return Array.from(new Set(values.filter(function (value) {
      return String(value || "").trim().length > 0;
    }))).sort(function (a, b) {
      return String(a).localeCompare(String(b));
    });
  }

  function aggregateCounts(cases, resolver) {
    var map = {};
    cases.forEach(function (item) {
      var label = resolver(item) || "Unknown";
      map[label] = (map[label] || 0) + 1;
    });
    return Object.keys(map).map(function (label) {
      return { label: label, value: map[label] };
    }).sort(function (a, b) {
      return b.value - a.value || a.label.localeCompare(b.label);
    });
  }

  function aggregateCountsWithOrder(cases, resolver, order) {
    var aggregated = aggregateCounts(cases, resolver);
    var orderIndex = {};
    order.forEach(function (label, index) {
      orderIndex[label] = index;
    });

    return aggregated.sort(function (a, b) {
      var aIndex = orderIndex.hasOwnProperty(a.label) ? orderIndex[a.label] : Number.MAX_SAFE_INTEGER;
      var bIndex = orderIndex.hasOwnProperty(b.label) ? orderIndex[b.label] : Number.MAX_SAFE_INTEGER;

      if (aIndex !== bIndex) {
        return aIndex - bIndex;
      }
      return b.value - a.value || a.label.localeCompare(b.label);
    });
  }

  function aggregateSocCounts(cases) {
    var map = {};
    cases.forEach(function (item) {
      getSocMatches(item).forEach(function (soc) {
        map[soc] = (map[soc] || 0) + 1;
      });
    });

    return Object.keys(map).map(function (label) {
      return { label: label, value: map[label] };
    }).sort(function (a, b) {
      return b.value - a.value || a.label.localeCompare(b.label);
    });
  }

  function completenessByProduct(cases) {
    var map = {};
    cases.forEach(function (item) {
      var key = item.suspectProduct || "Unknown";
      if (!map[key]) {
        map[key] = { total: 0, incomplete: 0 };
      }
      map[key].total += 1;
      if (!item.ichComplete) {
        map[key].incomplete += 1;
      }
    });

    return Object.keys(map).map(function (product) {
      var record = map[product];
      var rate = record.total ? Math.round((record.incomplete / record.total) * 100) : 0;
      return { label: product, value: rate };
    }).sort(function (a, b) {
      return b.value - a.value || a.label.localeCompare(b.label);
    });
  }

  function setSelectOptions(selectId, values, allLabel, selectedValue) {
    var select = document.getElementById(selectId);
    if (!select) {
      return "all";
    }

    select.innerHTML = [
      "<option value=\"all\">" + escapeHtml(allLabel) + "</option>"
    ].concat(values.map(function (value) {
      return "<option value=\"" + escapeHtml(value) + "\">" + escapeHtml(value) + "</option>";
    })).join("");

    if (selectedValue !== "all" && values.indexOf(selectedValue) !== -1) {
      select.value = selectedValue;
      return selectedValue;
    }

    select.value = "all";
    return "all";
  }

  function renderFilterOptions(cases) {
    dashboardState.country = setSelectOptions(
      "dashboardCountryFilter",
      uniqueSorted(cases.map(getCountry)),
      "All countries",
      dashboardState.country
    );
    dashboardState.product = setSelectOptions(
      "dashboardProductFilter",
      uniqueSorted(cases.map(function (item) { return item.suspectProduct || "Unknown"; })),
      "All products",
      dashboardState.product
    );
    dashboardState.ageGroup = setSelectOptions(
      "dashboardAgeGroupFilter",
      AGE_GROUP_ORDER,
      "All age groups",
      dashboardState.ageGroup
    );
    dashboardState.sex = setSelectOptions(
      "dashboardSexFilter",
      SEX_ORDER,
      "All sexes",
      dashboardState.sex
    );
  }

  function getActiveFilters() {
    return [
      dashboardState.country !== "all" ? { label: "Country", value: dashboardState.country } : null,
      dashboardState.product !== "all" ? { label: "Product", value: dashboardState.product } : null,
      dashboardState.ageGroup !== "all" ? { label: "Age group", value: dashboardState.ageGroup } : null,
      dashboardState.sex !== "all" ? { label: "Sex", value: dashboardState.sex } : null
    ].filter(Boolean);
  }

  function renderFilterSummary(filteredCount, totalCount) {
    var summary = document.getElementById("dashboardFilterSummary");
    var badge = document.getElementById("dashboardFilterStatus");
    var activeFilters = getActiveFilters();

    if (badge) {
      badge.className = "status-badge " + (filteredCount === 0 ? "danger" : activeFilters.length ? "warn" : "success");
      badge.textContent = filteredCount === 0 ? "No matching cases" : activeFilters.length ? (filteredCount + " matched") : "All cases";
    }

    if (!summary) {
      return;
    }

    var pills = [
      "<div class=\"dashboard-filter-pill\"><span>Showing</span><strong>" + escapeHtml(filteredCount + " of " + totalCount + " cases") + "</strong></div>"
    ];

    if (!activeFilters.length) {
      pills.push("<div class=\"dashboard-filter-pill\"><span>Scope</span><strong>All dashboard records</strong></div>");
    } else {
      activeFilters.forEach(function (filter) {
        pills.push("<div class=\"dashboard-filter-pill\"><span>" + escapeHtml(filter.label) + "</span><strong>" + escapeHtml(filter.value) + "</strong></div>");
      });
    }

    summary.innerHTML = pills.join("");
  }

  function applyFilters(cases) {
    return cases.filter(function (item) {
      if (dashboardState.country !== "all" && getCountry(item) !== dashboardState.country) {
        return false;
      }
      if (dashboardState.product !== "all" && (item.suspectProduct || "Unknown") !== dashboardState.product) {
        return false;
      }
      if (dashboardState.ageGroup !== "all" && getPatientAgeGroup(item) !== dashboardState.ageGroup) {
        return false;
      }
      if (dashboardState.sex !== "all" && getSex(item) !== dashboardState.sex) {
        return false;
      }
      return true;
    });
  }

  function renderKpis(filteredCases, allCases) {
    var seriousCount = filteredCases.filter(function (item) { return item.seriousness === "Serious"; }).length;
    var incompleteCount = filteredCases.filter(function (item) { return !item.ichComplete; }).length;
    var followUpCount = filteredCases.filter(function (item) { return item.followUpNeeded; }).length;
    var mappedCount = filteredCases.filter(hasMappedSoc).length;
    var unmappedCount = filteredCases.length - mappedCount;
    var distinctSocCount = new Set(filteredCases.reduce(function (result, item) {
      return result.concat(getSocMatches(item).filter(function (soc) { return soc !== UNMAPPED_SOC; }));
    }, [])).size;

    document.getElementById("kpiGrid").innerHTML = [
      kpiCard("Filtered cases", filteredCases.length, "From " + allCases.length + " total"),
      kpiCard("Serious cases", seriousCount),
      kpiCard("ICH incomplete", incompleteCount),
      kpiCard("Follow-up pending", followUpCount),
      kpiCard("SOC mapped", mappedCount),
      kpiCard("Distinct SOC groups", distinctSocCount || 0, unmappedCount ? (unmappedCount + " unmapped") : "All coded")
    ].join("");
  }

  function buildActions(cases) {
    var actions = [];
    var total = cases.length || 1;
    var incomplete = cases.filter(function (item) { return !item.ichComplete; });
    var followUp = cases.filter(function (item) { return item.followUpNeeded; });
    var socialCases = cases.filter(function (item) { return item.sourceChannel === "Social / digital"; });
    var seriousCases = cases.filter(function (item) { return item.seriousness === "Serious"; });
    var unmappedSoc = cases.filter(function (item) { return !hasMappedSoc(item); });

    if (!cases.length) {
      return [{
        title: "No cases match the current filters",
        detail: "Adjust the country, product, age-group, or sex filters to repopulate the dashboard and review interventions.",
        level: "Low"
      }];
    }

    if ((incomplete.length / total) >= 0.25) {
      actions.push({
        title: "Reduce incomplete case intake",
        detail: "Incomplete ICH criteria exceed 25% of the filtered records. Trigger channel retraining and strengthen mandatory prompts for intake staff.",
        level: "High"
      });
    }

    if (followUp.length >= 2) {
      actions.push({
        title: "Review follow-up backlog",
        detail: followUp.length + " filtered case(s) need follow-up. Prioritize records with missing patient identifiers or unavailable reporter contact.",
        level: "Medium"
      });
    }

    if (socialCases.length >= 1) {
      actions.push({
        title: "Escalate digital monitoring workflow",
        detail: "Digital/social cases are present in the selected slice. Confirm consented outreach and ensure social listening handoff to PV operations is documented.",
        level: "Medium"
      });
    }

    if (seriousCases.length >= 1) {
      actions.push({
        title: "Expedite serious case review",
        detail: seriousCases.length + " serious case(s) fall within the current dashboard filters. Verify medical review, seriousness criteria documentation, and local regulatory timelines.",
        level: "High"
      });
    }

    if (unmappedSoc.length >= 1) {
      actions.push({
        title: "Review MedDRA coding gaps",
        detail: unmappedSoc.length + " filtered case(s) could not be associated with a configured MedDRA System Organ Class. Consider term enrichment or manual coding review.",
        level: "Medium"
      });
    }

    if (!actions.length) {
      actions.push({
        title: "No immediate corrective action required",
        detail: "Current filtered records do not show elevated risk thresholds. Continue routine monitoring.",
        level: "Low"
      });
    }

    return actions;
  }

  function renderActions(actions) {
    document.getElementById("actionList").innerHTML = actions.map(function (item) {
      return "<div class=\"action-card\">" +
        "<span class=\"pill " + item.level.toLowerCase() + "\">" + escapeHtml(item.level) + "</span>" +
        "<strong>" + escapeHtml(item.title) + "</strong>" +
        "<p>" + escapeHtml(item.detail) + "</p>" +
      "</div>";
    }).join("");
  }

  function renderSocCoverage(cases) {
    var container = document.getElementById("socCoverageSummary");
    if (!container) {
      return;
    }

    var mappedCount = cases.filter(hasMappedSoc).length;
    var unmappedCount = cases.length - mappedCount;
    var distinctSocCount = new Set(cases.reduce(function (result, item) {
      return result.concat(getSocMatches(item).filter(function (soc) { return soc !== UNMAPPED_SOC; }));
    }, [])).size;

    container.innerHTML = [
      "<div class=\"dashboard-filter-pill\"><span>SOC-coded cases</span><strong>" + escapeHtml(mappedCount) + "</strong></div>",
      "<div class=\"dashboard-filter-pill\"><span>Unmapped cases</span><strong>" + escapeHtml(unmappedCount) + "</strong></div>",
      "<div class=\"dashboard-filter-pill\"><span>Distinct SOCs</span><strong>" + escapeHtml(distinctSocCount) + "</strong></div>"
    ].join("");
  }

  function renderDashboard(app) {
    var allCases = app.getCases();
    var filteredCases;

    renderFilterOptions(allCases);
    filteredCases = applyFilters(allCases);

    renderFilterSummary(filteredCases.length, allCases.length);
    renderKpis(filteredCases, allCases);
    renderBarChart("channelTrendChart", aggregateCounts(filteredCases, function (item) { return item.sourceChannel || "Unknown"; }));
    renderBarChart("countryTrendChart", aggregateCounts(filteredCases, getCountry));
    renderBarChart("productTrendChart", completenessByProduct(filteredCases), function (item) {
      return item.value + "% incomplete";
    });
    renderBarChart("sexTrendChart", aggregateCountsWithOrder(filteredCases, getSex, SEX_ORDER));
    renderBarChart("ageTrendChart", aggregateCountsWithOrder(filteredCases, getPatientAgeGroup, AGE_GROUP_ORDER));
    renderBarChart("socTrendChart", aggregateSocCounts(filteredCases));
    renderSocCoverage(filteredCases);
    renderActions(buildActions(filteredCases));
  }

  function bindDashboardControls(app) {
    var controlConfig;
    var resetButton;

    if (controlsBound) {
      return;
    }

    controlConfig = [
      { id: "dashboardCountryFilter", key: "country" },
      { id: "dashboardProductFilter", key: "product" },
      { id: "dashboardAgeGroupFilter", key: "ageGroup" },
      { id: "dashboardSexFilter", key: "sex" }
    ];

    controlConfig.forEach(function (control) {
      var element = document.getElementById(control.id);
      if (!element) {
        return;
      }
      element.addEventListener("change", function () {
        dashboardState[control.key] = element.value;
        renderDashboard(app);
      });
    });

    resetButton = document.getElementById("dashboardResetFiltersBtn");
    if (resetButton) {
      resetButton.addEventListener("click", function () {
        dashboardState.country = "all";
        dashboardState.product = "all";
        dashboardState.ageGroup = "all";
        dashboardState.sex = "all";
        renderDashboard(app);
      });
    }

    controlsBound = true;
  }

  function bindDashboardModule(app) {
    bindDashboardControls(app);
    app.on("cases:updated", function () {
      renderDashboard(app);
    });
    renderDashboard(app);
  }

  window.DashboardModule = {
    bind: bindDashboardModule,
    render: renderDashboard
  };
})();