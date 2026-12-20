(() => {
  "use strict";

  const STOP_WORDS = new Set([
    "a", "about", "above", "across", "after", "again", "against", "all", "also", "am", "an",
    "and", "any", "are", "as", "at", "be", "because", "been", "before", "being", "below",
    "between", "both", "but", "by", "can", "could", "did", "do", "does", "doing", "down",
    "during", "each", "either", "etc", "few", "for", "from", "further", "get", "good", "great",
    "had", "has", "have", "having", "he", "her", "here", "hers", "him", "his", "how", "i",
    "if", "in", "including", "into", "is", "it", "its", "job", "just", "looking", "make",
    "many", "may", "me", "more", "most", "must", "my", "need", "needed", "new", "no", "nor",
    "not", "now", "of", "off", "on", "once", "one", "only", "or", "other", "our", "out",
    "over", "own", "per", "please", "position", "role", "same", "she", "should", "so", "some",
    "strong", "such", "team", "than", "that", "the", "their", "them", "then", "there", "these",
    "they", "this", "those", "through", "to", "too", "under", "up", "us", "use", "using",
    "very", "want", "was", "we", "well", "were", "what", "when", "where", "which", "while",
    "who", "whom", "why", "will", "with", "within", "without", "work", "working", "would",
    "year", "years", "you", "your", "ability", "able", "candidate", "company", "duties",
    "equal", "experience", "ideal", "join", "knowledge", "minimum", "opportunity", "plus",
    "preferred", "qualifications", "required", "requirements", "responsibilities", "responsible",
    "seeking", "skill", "skills", "successful", "tasks"
  ]);

  const ACTION_VERBS = [
    "achieved", "built", "coordinated", "created", "delivered", "designed", "developed",
    "directed", "implemented", "improved", "increased", "launched", "led", "maintained",
    "managed", "optimized", "organized", "oversaw", "planned", "reduced", "resolved",
    "scheduled", "streamlined", "supervised", "supported", "trained", "updated"
  ];

  const SAMPLE_RESUME = `Alex Rivera
alex.rivera@email.com | +1 (555) 234-5678 | Austin, TX

Summary
Operations and Facilities Coordinator with 6+ years of experience managing preventive maintenance schedules, vendor contracts, and safety inspections across commercial buildings.

Experience
Facilities Coordinator — Northstar Properties (2022–Present)
- Managed preventive maintenance and work orders using CMMS software for 4 office buildings.
- Reduced monthly utility and vendor expenses by 14% through contract renegotiation.
- Coordinated HVAC, electrical, and cleaning contractors to meet SLA response targets.
- Maintained inspection logs, compliance records, and monthly budget reports in Microsoft Excel.

Operations Assistant — Harbor Group (2020–2022)
- Supervised daily facility requests and resolved 95% of tickets within 24 hours.
- Prepared asset registers, purchase orders, and weekly status updates for management.

Skills
Preventive Maintenance, CMMS, Vendor Management, Microsoft Excel, Safety Inspections, Work Orders, Budgeting, Scheduling, Document Control`;

  const SAMPLE_JD = `Facilities Supervisor
We are looking for a Facilities Supervisor to oversee daily building operations and maintenance teams.

Responsibilities:
- Manage preventive maintenance schedules, HVAC systems, electrical maintenance, and plumbing repairs.
- Track work orders and asset history in a CAFM or CMMS platform.
- Coordinate vendor management, contractor safety, and SLA compliance.
- Conduct routine safety inspections, fire safety audits, and emergency preparedness drills.
- Prepare monthly budget reports, purchase orders, and KPI dashboards in Microsoft Excel.
- Maintain accurate document control and compliance records.

Requirements:
- 5+ years of experience in facilities management or building operations.
- Hands-on knowledge of CMMS/CAFM systems, preventive maintenance, and vendor management.
- Strong Microsoft Excel and reporting skills.
- OSHA or workplace safety certification is a plus.`;

  const RING_CIRCUMFERENCE = 2 * Math.PI * 54;

  const els = {
    resumeInput: document.getElementById("resumeInput"),
    jdInput: document.getElementById("jdInput"),
    resumeCount: document.getElementById("resumeCount"),
    jdCount: document.getElementById("jdCount"),
    resumeFile: document.getElementById("resumeFile"),
    jdFile: document.getElementById("jdFile"),
    analyzeBtn: document.getElementById("analyzeBtn"),
    loadSampleBtn: document.getElementById("loadSampleBtn"),
    clearAllBtn: document.getElementById("clearAllBtn"),
    themeToggle: document.getElementById("themeToggle"),
    errorBanner: document.getElementById("errorBanner"),
    resultsSection: document.getElementById("resultsSection"),
    scoreRingProgress: document.getElementById("scoreRingProgress"),
    scoreValue: document.getElementById("scoreValue"),
    scoreLabel: document.getElementById("scoreLabel"),
    scoreHeading: document.getElementById("scoreHeading"),
    scoreSummary: document.getElementById("scoreSummary"),
    matchedCount: document.getElementById("matchedCount"),
    missingCount: document.getElementById("missingCount"),
    checksPassed: document.getElementById("checksPassed"),
    matchedList: document.getElementById("matchedList"),
    missingList: document.getElementById("missingList"),
    checklist: document.getElementById("checklist"),
    tipsList: document.getElementById("tipsList"),
    copyMissingBtn: document.getElementById("copyMissingBtn"),
    copyReportBtn: document.getElementById("copyReportBtn"),
    toast: document.getElementById("toast")
  };

  let lastReport = null;
  let toastTimer = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.add("hidden");
    }, 2200);
  }

  function showError(message) {
    els.errorBanner.textContent = message;
    els.errorBanner.classList.remove("hidden");
  }

  function hideError() {
    els.errorBanner.classList.add("hidden");
  }

  function countWords(text) {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  function updateCounters() {
    const rWords = countWords(els.resumeInput.value);
    const jWords = countWords(els.jdInput.value);
    els.resumeCount.textContent = `${rWords} ${rWords === 1 ? "word" : "words"}`;
    els.jdCount.textContent = `${jWords} ${jWords === 1 ? "word" : "words"}`;
  }

  function escapeHtml(str) {
    return str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  // Light normalization so plurals and simple verb endings match cleanly
  function normalizeToken(token) {
    let t = token.toLowerCase();
    if (t.length > 4 && t.endsWith("ies")) {
      t = t.slice(0, -3) + "y";
    } else if (t.length > 4 && t.endsWith("ing")) {
      t = t.slice(0, -3);
    } else if (t.length > 4 && t.endsWith("ed")) {
      t = t.slice(0, -2);
    } else if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss") && !t.endsWith("us")) {
      t = t.slice(0, -1);
    }
    return t;
  }

  function tokenize(text) {
    const cleaned = text
      .toLowerCase()
      .replace(/[^a-z0-9+#./\-\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleaned) return [];

    return cleaned
      .split(" ")
      .map((w) => w.replace(/^[./\-]+|[./\-]+$/g, ""))
      .filter((w) => {
        if (!w || w.length < 2) return false;
        if (/^\d+$/.test(w)) return false;
        return !STOP_WORDS.has(w);
      });
  }

  function extractKeywords(text) {
    const tokens = tokenize(text);
    const wordMap = new Map();

    // Count single words by normalized root, keeping the cleanest display label
    for (const raw of tokens) {
      const norm = normalizeToken(raw);
      if (STOP_WORDS.has(norm) || norm.length < 2) continue;

      if (!wordMap.has(norm)) {
        wordMap.set(norm, { label: raw, count: 0, isPhrase: false });
      }
      const entry = wordMap.get(norm);
      entry.count += 1;
      if (raw.length < entry.label.length) {
        entry.label = raw;
      }
    }

    // Count meaningful 2-word phrases (bigrams)
    const phraseMap = new Map();
    for (let i = 0; i < tokens.length - 1; i += 1) {
      const a = tokens[i];
      const b = tokens[i + 1];
      if (a === b) continue;
      const normKey = `${normalizeToken(a)} ${normalizeToken(b)}`;
      const display = `${a} ${b}`;

      if (!phraseMap.has(normKey)) {
        phraseMap.set(normKey, { label: display, count: 0, isPhrase: true });
      }
      phraseMap.get(normKey).count += 1;
    }

    return { wordMap, phraseMap };
  }

  function runResumeChecks(resumeText) {
    const words = countWords(resumeText);
    const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resumeText);
    const hasPhone = /(?:\+?\d[\d\s().-]{7,}\d)/.test(resumeText);
    const hasMetrics = /\b\d+%|\$\d+|\b\d+\+\s*(?:years?|yrs?|projects?|buildings?|clients?|people|staff)\b/i.test(resumeText);
    const hasBullets = /(?:^|\n)\s*[-•*]\s+\S+/.test(resumeText);
    const lower = resumeText.toLowerCase();
    const verbHits = ACTION_VERBS.filter((verb) => new RegExp(`\\b${verb}\\b`).test(lower)).length;

    return [
      {
        label: "Contact info found (email or phone)",
        passed: hasEmail || hasPhone
      },
      {
        label: "Measurable results included (numbers, %, or metrics)",
        passed: hasMetrics
      },
      {
        label: "Bullet points used for easy scanning",
        passed: hasBullets
      },
      {
        label: "Action verbs used to describe achievements",
        passed: verbHits >= 3
      },
      {
        label: `Resume length is practical (${words} words; aim for 250–900)`,
        passed: words >= 250 && words <= 900
      }
    ];
  }

  function analyzeMatch(resumeText, jdText) {
    const jd = extractKeywords(jdText);
    const resume = extractKeywords(resumeText);

    // Pick top phrases from JD (appearing 2+ times, or strong multi-word terms)
    const jdPhrases = [...jd.phraseMap.entries()]
      .filter(([, item]) => item.count >= 2)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 12);

    const usedWordsInPhrases = new Set();
    const candidates = [];

    for (const [normKey, item] of jdPhrases) {
      const parts = normKey.split(" ");
      parts.forEach((p) => usedWordsInPhrases.add(p));
      const resumeMatch = resume.phraseMap.get(normKey);
      candidates.push({
        label: item.label,
        jdCount: item.count,
        resumeCount: resumeMatch ? resumeMatch.count : 0,
        weight: item.count * 1.5
      });
    }

    // Add top single keywords from JD not already covered by a matched phrase
    const jdWords = [...jd.wordMap.entries()]
      .filter(([norm]) => !usedWordsInPhrases.has(norm))
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 35);

    for (const [normKey, item] of jdWords) {
      const resumeMatch = resume.wordMap.get(normKey);
      candidates.push({
        label: item.label,
        jdCount: item.count,
        resumeCount: resumeMatch ? resumeMatch.count : 0,
        weight: item.count
      });
    }

    const matched = candidates
      .filter((c) => c.resumeCount > 0)
      .sort((a, b) => b.jdCount - a.jdCount);

    const missing = candidates
      .filter((c) => c.resumeCount === 0)
      .sort((a, b) => b.jdCount - a.jdCount);

    const totalWeight = candidates.reduce((sum, c) => sum + c.weight, 0);
    const matchedWeight = matched.reduce((sum, c) => sum + c.weight, 0);
    const keywordScore = totalWeight > 0 ? (matchedWeight / totalWeight) * 100 : 0;

    const checks = runResumeChecks(resumeText);
    const passedChecks = checks.filter((c) => c.passed).length;
    const checksScore = (passedChecks / checks.length) * 100;

    // 75% keyword match + 25% resume essentials
    const finalScore = Math.round(keywordScore * 0.75 + checksScore * 0.25);

    const tips = buildTips(finalScore, missing, checks);

    return {
      score: finalScore,
      matched,
      missing,
      checks,
      passedChecks,
      tips
    };
  }

  function buildTips(score, missing, checks) {
    const tips = [];

    if (missing.length > 0) {
      const topMissing = missing.slice(0, 5).map((m) => `"${m.label}"`).join(", ");
      tips.push(`Add relevant missing terms where they honestly fit your background, starting with: ${topMissing}.`);
    } else {
      tips.push("Your resume covers all the main keywords from this job description.");
    }

    const failedChecks = checks.filter((c) => !c.passed);
    for (const check of failedChecks) {
      if (check.label.startsWith("Contact info")) {
        tips.push("Include an email address or phone number at the top of your resume.");
      } else if (check.label.startsWith("Measurable results")) {
        tips.push("Add concrete numbers—like percentages, budgets, or response times—to show impact.");
      } else if (check.label.startsWith("Bullet points")) {
        tips.push("Use short bullet points under each role so recruiters and ATS tools can scan it easily.");
      } else if (check.label.startsWith("Action verbs")) {
        tips.push("Start experience bullets with clear action verbs such as managed, led, built, or improved.");
      } else if (check.label.startsWith("Resume length")) {
        tips.push("Keep your resume focused between 250 and 900 words so key details stand out.");
      }
    }

    if (score >= 75 && tips.length === 1) {
      tips.push("Match the exact job title in your summary if it reflects your actual experience.");
    }

    return tips;
  }

  function renderResults(report) {
    lastReport = report;
    els.resultsSection.classList.remove("hidden");

    // Animate SVG progress ring
    const offset = RING_CIRCUMFERENCE * (1 - report.score / 100);
    els.scoreRingProgress.style.strokeDashoffset = offset;

    let ringColor = "var(--danger)";
    let badgeClass = "badge-low";
    let badgeText = "Needs Work";
    let heading = "Low Keyword Overlap";
    let summary = "Your resume is missing several core terms from this job description. Tailor your skills and experience bullets before applying.";

    if (report.score >= 75) {
      ringColor = "var(--success)";
      badgeClass = "badge-strong";
      badgeText = "Strong Match";
      heading = "Ready to Apply";
      summary = "Your resume aligns well with this role. Review any remaining missing terms below for a quick polish.";
    } else if (report.score >= 50) {
      ringColor = "var(--warning)";
      badgeClass = "badge-good";
      badgeText = "Good Fit";
      heading = "Close, Needs a Few Edits";
      summary = "You already cover many key requirements. Adding a few missing skills and measurable achievements should lift your match.";
    }

    els.scoreRingProgress.style.stroke = ringColor;
    els.scoreValue.textContent = `${report.score}%`;
    els.scoreLabel.className = `badge ${badgeClass}`;
    els.scoreLabel.textContent = badgeText;
    els.scoreHeading.textContent = heading;
    els.scoreSummary.textContent = summary;

    els.matchedCount.textContent = report.matched.length;
    els.missingCount.textContent = report.missing.length;
    els.checksPassed.textContent = `${report.passedChecks}/${report.checks.length}`;

    // Render missing keywords
    if (report.missing.length === 0) {
      els.missingList.innerHTML = `<span class="helper-text">No missing keywords found.</span>`;
    } else {
      els.missingList.innerHTML = report.missing
        .map(
          (item) =>
            `<button type="button" class="chip chip-missing" data-copy="${escapeHtml(item.label)}" title="Click to copy">${escapeHtml(item.label)}</button>`
        )
        .join("");
    }

    // Render matched keywords
    if (report.matched.length === 0) {
      els.matchedList.innerHTML = `<span class="helper-text">No overlapping keywords found yet.</span>`;
    } else {
      els.matchedList.innerHTML = report.matched
        .map(
          (item) =>
            `<span class="chip chip-matched">${escapeHtml(item.label)} <span class="chip-count">×${item.resumeCount}</span></span>`
        )
        .join("");
    }

    // Render essentials checklist
    els.checklist.innerHTML = report.checks
      .map(
        (c) => `
        <li class="check-item">
          <span class="check-icon ${c.passed ? "check-pass" : "check-fail"}" aria-hidden="true">${c.passed ? "✓" : "!"}</span>
          <span>${escapeHtml(c.label)}</span>
        </li>`
      )
      .join("");

    // Render suggestions
    els.tipsList.innerHTML = report.tips
      .map((tip) => `<li>${escapeHtml(tip)}</li>`)
      .join("");

    els.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleFileUpload(fileInput, targetTextarea) {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      targetTextarea.value = String(reader.result || "");
      updateCounters();
      showToast(`Loaded ${file.name}`);
      fileInput.value = "";
    };
    reader.onerror = () => {
      showError("Could not read that file. Please try a plain .txt or .md file.");
    };
    reader.readAsText(file);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      showToast("Copy failed—please copy manually.");
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    els.themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
    localStorage.setItem("rmc-theme", theme);
  }

  // Event listeners
  els.resumeInput.addEventListener("input", updateCounters);
  els.jdInput.addEventListener("input", updateCounters);

  els.resumeFile.addEventListener("change", () => handleFileUpload(els.resumeFile, els.resumeInput));
  els.jdFile.addEventListener("change", () => handleFileUpload(els.jdFile, els.jdInput));

  els.analyzeBtn.addEventListener("click", () => {
    const resumeText = els.resumeInput.value.trim();
    const jdText = els.jdInput.value.trim();

    if (!resumeText || !jdText) {
      showError("Please paste both your resume and a job description to check the match.");
      return;
    }

    hideError();
    const report = analyzeMatch(resumeText, jdText);
    renderResults(report);
  });

  els.loadSampleBtn.addEventListener("click", () => {
    hideError();
    els.resumeInput.value = SAMPLE_RESUME;
    els.jdInput.value = SAMPLE_JD;
    updateCounters();
    renderResults(analyzeMatch(SAMPLE_RESUME, SAMPLE_JD));
  });

  els.clearAllBtn.addEventListener("click", () => {
    hideError();
    els.resumeInput.value = "";
    els.jdInput.value = "";
    els.resultsSection.classList.add("hidden");
    lastReport = null;
    updateCounters();
  });

  els.missingList.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-copy]");
    if (!chip) return;
    copyText(chip.getAttribute("data-copy"), `Copied "${chip.getAttribute("data-copy")}"`);
  });

  els.copyMissingBtn.addEventListener("click", () => {
    if (!lastReport || lastReport.missing.length === 0) {
      showToast("No missing keywords to copy.");
      return;
    }
    const text = lastReport.missing.map((m) => m.label).join(", ");
    copyText(text, "Missing keywords copied.");
  });

  els.copyReportBtn.addEventListener("click", () => {
    if (!lastReport) return;
    const lines = [
      `Resume Match Score: ${lastReport.score}%`,
      `Matched Keywords (${lastReport.matched.length}): ${lastReport.matched.map((m) => m.label).join(", ") || "None"}`,
      `Missing Keywords (${lastReport.missing.length}): ${lastReport.missing.map((m) => m.label).join(", ") || "None"}`,
      "",
      "Suggestions:",
      ...lastReport.tips.map((t) => `- ${t}`)
    ];
    copyText(lines.join("\n"), "Match report copied.");
  });

  els.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // Initialize theme and word counters
  const savedTheme = localStorage.getItem("rmc-theme") ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  applyTheme(savedTheme);
  updateCounters();
})();
