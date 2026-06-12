(function () {
  var dashboardState = {
    country: [],
    product: [],
    ageGroup: [],
    sex: [],
    filteredCases: []
  };
  var controlsBound = false;
  var AGE_GROUP_ORDER = ["0-17", "18-39", "40-64", "65+", "Unknown"];
  var SEX_ORDER = ["Female", "Male", "Intersex", "Unknown"];
  var UNMAPPED_SOC = "Unmapped / Other";
  var STACKED_BAR_PALETTE = ["#8f1239", "#c2276d", "#f08aa8", "#5b8def", "#41b3a3", "#f4a261", "#7a6ff0"];
  var CHANNEL_COLOR_MAP = {
    "Web form": "#8f1239",
    "Call center": "#c2276d",
    "Email": "#f08aa8",
    "Field medical": "#5b8def",
    "Social / digital": "#41b3a3",
    "Unknown": "#94a3b8"
  };
  var SEX_COLOR_MAP = {
    "Female": "#8f1239",
    "Male": "#5b8def",
    "Intersex": "#7a6ff0",
    "Unknown": "#94a3b8"
  };
  var AGE_GROUP_COLOR_MAP = {
    "0-17": "#f08aa8",
    "18-39": "#c2276d",
    "40-64": "#8f1239",
    "65+": "#5b8def",
    "Unknown": "#94a3b8"
  };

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

  function getSegmentColor(label, colorMap, index) {
    if (colorMap && colorMap[label]) {
      return colorMap[label];
    }

    return STACKED_BAR_PALETTE[index % STACKED_BAR_PALETTE.length];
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

  function renderStackedBarChart(containerId, items, colorMap) {
    var container = document.getElementById(containerId);
    var total;

    if (!container) {
      return;
    }

    if (!items.length) {
      container.innerHTML = "<div class=\"empty-state\">No data available for the current filters.</div>";
      return;
    }

    total = items.reduce(function (sum, item) {
      return sum + item.value;
    }, 0);

    if (!total) {
      container.innerHTML = "<div class=\"empty-state\">No data available for the current filters.</div>";
      return;
    }

    container.innerHTML = "<div class=\"stacked-trend-chart\">" +
      "<div class=\"stacked-bar-meta\"><span>Total cases</span><strong>" + escapeHtml(total) + "</strong></div>" +
      "<div class=\"stacked-bar-track\" role=\"img\" aria-label=\"Stacked bar chart showing " + escapeHtml(total) + " total cases\">" +
        items.map(function (item, index) {
          var width = (item.value / total) * 100;
          var percentage = Math.round(width);
          var color = getSegmentColor(item.label, colorMap, index);
          return "<div class=\"stacked-bar-segment\" style=\"width:" + width.toFixed(2) + "%; background:" + escapeHtml(color) + "\" title=\"" + escapeHtml(item.label + ": " + item.value + " (" + percentage + "%)") + "\"></div>";
        }).join("") +
      "</div>" +
      "<div class=\"stacked-bar-legend\">" +
        items.map(function (item, index) {
          var color = getSegmentColor(item.label, colorMap, index);
          var percentage = Math.round((item.value / total) * 100);
          return "<div class=\"stacked-bar-legend-item\">" +
            "<span class=\"stacked-bar-swatch\" style=\"background:" + escapeHtml(color) + "\"></span>" +
            "<span class=\"stacked-bar-legend-label\">" + escapeHtml(item.label) + "</span>" +
            "<strong>" + escapeHtml(item.value) + "</strong>" +
            "<small>" + escapeHtml(percentage + "%") + "</small>" +
          "</div>";
        }).join("") +
      "</div>" +
    "</div>";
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

  function normalizeSelectedValues(selectedValues, values) {
    if (!Array.isArray(selectedValues) || !selectedValues.length) {
      return [];
    }

    return selectedValues.filter(function (value) {
      return values.indexOf(value) !== -1;
    });
  }

  function getMultiSelectValues(select) {
    if (!select) {
      return [];
    }

    return Array.from(select.selectedOptions || []).map(function (option) {
      return option.value;
    }).filter(function (value) {
      return String(value || "").trim().length > 0;
    });
  }

  function setSelectOptions(selectId, values, selectedValues) {
    var select = document.getElementById(selectId);
    var normalizedValues;

    if (!select) {
      return [];
    }

    normalizedValues = normalizeSelectedValues(selectedValues, values);

    select.innerHTML = values.map(function (value) {
      return "<option value=\"" + escapeHtml(value) + "\">" + escapeHtml(value) + "</option>";
    }).join("");

    Array.from(select.options).forEach(function (option) {
      option.selected = normalizedValues.indexOf(option.value) !== -1;
    });

    return normalizedValues;
  }

  function renderFilterOptions(cases) {
    dashboardState.country = setSelectOptions(
      "dashboardCountryFilter",
      uniqueSorted(cases.map(getCountry)),
      dashboardState.country
    );
    dashboardState.product = setSelectOptions(
      "dashboardProductFilter",
      uniqueSorted(cases.map(function (item) { return item.suspectProduct || "Unknown"; })),
      dashboardState.product
    );
    dashboardState.ageGroup = setSelectOptions(
      "dashboardAgeGroupFilter",
      AGE_GROUP_ORDER,
      dashboardState.ageGroup
    );
    dashboardState.sex = setSelectOptions(
      "dashboardSexFilter",
      SEX_ORDER,
      dashboardState.sex
    );
  }

  function getActiveFilters() {
    return [
      dashboardState.country.length ? { label: "Country", value: dashboardState.country.join(", ") } : null,
      dashboardState.product.length ? { label: "Product", value: dashboardState.product.join(", ") } : null,
      dashboardState.ageGroup.length ? { label: "Age group", value: dashboardState.ageGroup.join(", ") } : null,
      dashboardState.sex.length ? { label: "Sex", value: dashboardState.sex.join(", ") } : null
    ].filter(Boolean);
  }

  function sanitizeFileNamePart(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
  }

  function csvEscape(value) {
    var stringValue = String(value == null ? "" : value);
    if (/[",\n\r]/.test(stringValue)) {
      return '"' + stringValue.replace(/"/g, '""') + '"';
    }
    return stringValue;
  }

  function formatReportedAt(value) {
    var parsedDate = new Date(value);
    if (!value || Number.isNaN(parsedDate.getTime())) {
      return String(value || "");
    }

    return parsedDate.toISOString().replace(".000Z", "Z");
  }

  function getExportRows(cases) {
    return cases.map(function (item) {
      var socMatches = getSocMatches(item).filter(function (soc) {
        return soc !== UNMAPPED_SOC;
      });

      return {
        caseId: item.caseId || "",
        reportedAt: formatReportedAt(item.reportedAt),
        sourceChannel: item.sourceChannel || "",
        reporterType: item.reporterType || "",
        reporterCountry: item.reporterCountry || "",
        patientCountry: item.patientCountry || "",
        patientId: item.patientId || "",
        patientAgeOrDob: item.patientAgeOrDob || item.patientAge || "",
        ageGroup: getPatientAgeGroup(item),
        patientSex: getSex(item),
        suspectProduct: item.suspectProduct || "",
        seriousness: item.seriousness || "",
        priority: item.priority || "",
        status: item.status || "",
        ichComplete: item.ichComplete ? "Yes" : "No",
        followUpNeeded: item.followUpNeeded ? "Yes" : "No",
        contactConsent: item.contactConsent || "",
        reporterName: item.reporterName || "",
        reporterContact: item.reporterContact || "",
        hcpOrganization: item.hcpOrganization || "",
        hcpSpecialty: item.hcpSpecialty || "",
        aeDescription: item.aeDescription || "",
        followUpNotes: item.followUpNotes || "",
        missingIchFields: Array.isArray(item.missingIchFields) ? item.missingIchFields.join("; ") : "",
        socMatches: socMatches.length ? socMatches.join("; ") : UNMAPPED_SOC
      };
    });
  }

  function getExportColumns() {
    return [
      { key: "caseId", label: "Case ID" },
      { key: "reportedAt", label: "Reported At" },
      { key: "sourceChannel", label: "Source Channel" },
      { key: "reporterType", label: "Reporter Type" },
      { key: "reporterCountry", label: "Reporter Country" },
      { key: "patientCountry", label: "Patient Country" },
      { key: "patientId", label: "Patient ID" },
      { key: "patientAgeOrDob", label: "Patient Age / DOB" },
      { key: "ageGroup", label: "Age Group" },
      { key: "patientSex", label: "Sex" },
      { key: "suspectProduct", label: "Suspect Product" },
      { key: "seriousness", label: "Seriousness" },
      { key: "priority", label: "Priority" },
      { key: "status", label: "Status" },
      { key: "ichComplete", label: "ICH Complete" },
      { key: "followUpNeeded", label: "Follow-up Needed" },
      { key: "contactConsent", label: "Contact Consent" },
      { key: "reporterName", label: "Reporter Name" },
      { key: "reporterContact", label: "Reporter Contact" },
      { key: "hcpOrganization", label: "HCP Organisation" },
      { key: "hcpSpecialty", label: "HCP Specialty" },
      { key: "aeDescription", label: "AE Description" },
      { key: "followUpNotes", label: "Follow-up Notes" },
      { key: "missingIchFields", label: "Missing ICH Fields" },
      { key: "socMatches", label: "SOC Matches" }
    ];
  }

  function buildCsvExport(cases) {
    var columns = getExportColumns();
    var rows = getExportRows(cases);

    return [
      columns.map(function (column) { return csvEscape(column.label); }).join(",")
    ].concat(rows.map(function (row) {
      return columns.map(function (column) {
        return csvEscape(row[column.key]);
      }).join(",");
    })).join("\r\n");
  }

  function buildTxtExport(cases) {
    var activeFilters = getActiveFilters();
    var rows = getExportRows(cases);

    return [
      "Filtered safety portfolio export",
      "Generated: " + new Date().toISOString(),
      "Filtered cases: " + cases.length,
      "Active filters: " + (activeFilters.length ? activeFilters.map(function (filter) {
        return filter.label + "=" + filter.value;
      }).join(", ") : "None"),
      "",
      rows.length ? rows.map(function (row) {
        return [
          "Case ID: " + row.caseId,
          "Reported At: " + row.reportedAt,
          "Source Channel: " + row.sourceChannel,
          "Reporter Type: " + row.reporterType,
          "Reporter Country: " + row.reporterCountry,
          "Patient Country: " + row.patientCountry,
          "Patient ID: " + row.patientId,
          "Patient Age / DOB: " + row.patientAgeOrDob,
          "Age Group: " + row.ageGroup,
          "Sex: " + row.patientSex,
          "Suspect Product: " + row.suspectProduct,
          "Seriousness: " + row.seriousness,
          "Priority: " + row.priority,
          "Status: " + row.status,
          "ICH Complete: " + row.ichComplete,
          "Follow-up Needed: " + row.followUpNeeded,
          "Contact Consent: " + row.contactConsent,
          "Reporter Name: " + row.reporterName,
          "Reporter Contact: " + row.reporterContact,
          "HCP Organisation: " + row.hcpOrganization,
          "HCP Specialty: " + row.hcpSpecialty,
          "AE Description: " + row.aeDescription,
          "Follow-up Notes: " + row.followUpNotes,
          "Missing ICH Fields: " + row.missingIchFields,
          "SOC Matches: " + row.socMatches
        ].join("\n");
      }).join("\n\n----------------------------------------\n\n") : "No cases match the current filters."
    ].join("\n");
  }

  function buildExportFileName(extension) {
    var activeFilters = getActiveFilters();
    var scope = activeFilters.length ? activeFilters.map(function (filter) {
      return sanitizeFileNamePart(filter.value);
    }).filter(Boolean).join("-") : "all-cases";

    return "filtered-safety-portfolio-" + scope + "." + extension;
  }

  function downloadContent(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = window.URL.createObjectURL(blob);
    var link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }

  function exportFilteredCases(format) {
    var filteredCases = Array.isArray(dashboardState.filteredCases) ? dashboardState.filteredCases : [];

    if (format === "csv") {
      downloadContent(buildExportFileName("csv"), buildCsvExport(filteredCases), "text/csv;charset=utf-8;");
      return;
    }

    downloadContent(buildExportFileName("txt"), buildTxtExport(filteredCases), "text/plain;charset=utf-8;");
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
      if (dashboardState.country.length && dashboardState.country.indexOf(getCountry(item)) === -1) {
        return false;
      }
      if (dashboardState.product.length && dashboardState.product.indexOf(item.suspectProduct || "Unknown") === -1) {
        return false;
      }
      if (dashboardState.ageGroup.length && dashboardState.ageGroup.indexOf(getPatientAgeGroup(item)) === -1) {
        return false;
      }
      if (dashboardState.sex.length && dashboardState.sex.indexOf(getSex(item)) === -1) {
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
    var rows = [
      { metric: "Filtered cases", value: filteredCases.length, detail: "From " + allCases.length + " total" },
      { metric: "Serious cases", value: seriousCount, detail: seriousCount ? "Requires expedited review" : "No serious cases in scope" },
      { metric: "ICH incomplete", value: incompleteCount, detail: incompleteCount ? "Needs follow-up and data completion" : "All filtered cases complete" },
      { metric: "Follow-up pending", value: followUpCount, detail: followUpCount ? "Open follow-up actions remain" : "No pending follow-up" },
      { metric: "SOC mapped", value: mappedCount, detail: unmappedCount ? (unmappedCount + " unmapped") : "All coded" },
      { metric: "Distinct SOC groups", value: distinctSocCount || 0, detail: distinctSocCount ? "Unique coded safety groups" : "No coded SOC groups" }
    ];

    document.getElementById("kpiGrid").innerHTML = "<div class=\"table-wrap kpi-table-wrap\">" +
      "<table class=\"kpi-table kpi-table-vertical\">" +
        "<thead><tr><th scope=\"col\">Metric</th><th scope=\"col\">Value</th></tr></thead>" +
        "<tbody>" + rows.map(function (row) {
          return "<tr>" +
            "<th scope=\"row\" class=\"kpi-table-metric\">" +
              "<span class=\"kpi-table-metric-label\">" + escapeHtml(row.metric) + "</span>" +
              "<small class=\"kpi-table-detail\">" + escapeHtml(row.detail) + "</small>" +
            "</th>" +
            "<td class=\"kpi-table-value-cell\"><strong class=\"kpi-table-value\">" + escapeHtml(row.value) + "</strong></td>" +
          "</tr>";
        }).join("") + "</tbody>" +
      "</table>" +
    "</div>";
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
    dashboardState.filteredCases = filteredCases.slice();

    renderFilterSummary(filteredCases.length, allCases.length);
    renderKpis(filteredCases, allCases);
    renderStackedBarChart("channelTrendChart", aggregateCounts(filteredCases, function (item) { return item.sourceChannel || "Unknown"; }), CHANNEL_COLOR_MAP);
    renderBarChart("countryTrendChart", aggregateCounts(filteredCases, getCountry));
    renderBarChart("productTrendChart", completenessByProduct(filteredCases), function (item) {
      return item.value + "% incomplete";
    });
    renderStackedBarChart("sexTrendChart", aggregateCountsWithOrder(filteredCases, getSex, SEX_ORDER), SEX_COLOR_MAP);
    renderStackedBarChart("ageTrendChart", aggregateCountsWithOrder(filteredCases, getPatientAgeGroup, AGE_GROUP_ORDER), AGE_GROUP_COLOR_MAP);
    renderBarChart("socTrendChart", aggregateSocCounts(filteredCases));
    renderSocCoverage(filteredCases);
    renderActions(buildActions(filteredCases));
  }

  function bindDashboardControls(app) {
    var controlConfig;
    var resetButton;
    var exportCsvButton;
    var exportTxtButton;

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
        dashboardState[control.key] = getMultiSelectValues(element);
        renderDashboard(app);
      });
    });

    resetButton = document.getElementById("dashboardResetFiltersBtn");
    if (resetButton) {
      resetButton.addEventListener("click", function () {
        dashboardState.country = [];
        dashboardState.product = [];
        dashboardState.ageGroup = [];
        dashboardState.sex = [];
        renderDashboard(app);
      });
    }

    exportCsvButton = document.getElementById("dashboardExportCsvBtn");
    if (exportCsvButton) {
      exportCsvButton.addEventListener("click", function () {
        exportFilteredCases("csv");
      });
    }

    exportTxtButton = document.getElementById("dashboardExportTxtBtn");
    if (exportTxtButton) {
      exportTxtButton.addEventListener("click", function () {
        exportFilteredCases("txt");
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