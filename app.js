(() => {
  "use strict";

  // Configure PDF.js worker
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  // ==================== STATE ====================
  const state = {
    terms: [], // { id, term, def, defAr }
    sourceName: "",
    lastRawText: "",
    lastPdfFile: null,
    questions: [], // generated test items
    results: [], // graded items
    currentFilter: "all",
    flashcards: {
      list: [],
      index: 0,
      flipped: false,
      onlyMissed: false,
      returnView: "review",
    },
  };

  const SAMPLE_TERMS = [
    {
      term: "Algorithm",
      def: "A step-by-step logical procedure for solving a specific problem",
      defAr: "مجموعة خطوات منطقية ومرتبة لحل مشكلة معينة",
    },
    {
      term: "Photosynthesis",
      def: "The process by which green plants use sunlight to synthesize nutrients",
      defAr: "عملية البناء الضوئي التي تصنع بها النباتات غذاءها من ضوء الشمس",
    },
    {
      term: "Hypothesis",
      def: "A proposed scientific explanation made as a starting point for investigation",
      defAr: "فرضية علمية مقترحة لتفسير ظاهرة قابلة للاختبار",
    },
    {
      term: "Catalyst",
      def: "A substance that increases the rate of a chemical reaction without being consumed",
      defAr: "مادة تزيد من سرعة التفاعل الكيميائي دون أن تُستهلك فيه",
    },
    {
      term: "Metaphor",
      def: "A figure of speech comparing two unrelated things directly without using like or as",
      defAr: "استعارة بلاغية تشبه شيئاً بآخر دون أداة تشبيه",
    },
    {
      term: "Ecosystem",
      def: "A biological community of interacting organisms and their physical environment",
      defAr: "نظام بيئي يتكون من الكائنات الحية والعوامل غير الحية المتفاعلة",
    },
    {
      term: "Democracy",
      def: "A system of government in which citizens choose representatives through elections",
      defAr: "نظام حكم يختار فيه الشعب ممثليه عبر الانتخابات",
    },
    {
      term: "Velocity",
      def: "The speed of an object in a particular direction",
      defAr: "السرعة المتجهة لجسم معين مع تحديد اتجاه حركته",
    },
    {
      term: "Osmosis",
      def: "The movement of water molecules through a semipermeable membrane",
      defAr: "انتقال جزيئات الماء عبر غشاء شبه منفذ من التركيز الأعلى للأقل",
    },
    {
      term: "Inflation",
      def: "A general increase in prices and a fall in the purchasing value of money",
      defAr: "الارتفاع المستمر في المستوى العام للأسعار وانخفاض القوة الشرائية",
    },
  ];

  // ==================== DOM ELEMENTS ====================
  const views = {
    welcome: document.getElementById("view-welcome"),
    upload: document.getElementById("view-upload"),
    review: document.getElementById("view-review"),
    test: document.getElementById("view-test"),
    results: document.getElementById("view-results"),
    flashcards: document.getElementById("view-flashcards"),
  };

  const enterAppBtn = document.getElementById("enterAppBtn");
  const homeNavBtn = document.getElementById("homeNavBtn");
  const stepPills = Array.from(document.querySelectorAll(".step-pill"));

  // Theme
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  // Upload
  const dropzone = document.getElementById("dropzone");
  const pdfInput = document.getElementById("pdfInput");
  const browseBtn = document.getElementById("browseBtn");
  const fileStatus = document.getElementById("fileStatus");
  const fileStatusText = document.getElementById("fileStatusText");
  const loadSampleBtn = document.getElementById("loadSampleBtn");
  const togglePasteBtn = document.getElementById("togglePasteBtn");
  const pasteBox = document.getElementById("pasteBox");
  const manualText = document.getElementById("manualText");
  const parseManualBtn = document.getElementById("parseManualBtn");
  const autoEnrichBtn = document.getElementById("autoEnrichBtn");

  // Review & Config
  const termsCount = document.getElementById("termsCount");
  const sourceFileName = document.getElementById("sourceFileName");
  const translationStatus = document.getElementById("translationStatus");
  const termsTableBody = document.getElementById("termsTableBody");
  const swapColumnsBtn = document.getElementById("swapColumnsBtn");
  const addTermBtn = document.getElementById("addTermBtn");
  const backToUploadBtn = document.getElementById("backToUploadBtn");

  const maxQuestionsLabel = document.getElementById("maxQuestionsLabel");
  const rangeStartInput = document.getElementById("rangeStart");
  const rangeEndInput = document.getElementById("rangeEnd");
  const selectAllRangeBtn = document.getElementById("selectAllRangeBtn");
  const rangeSummary = document.getElementById("rangeSummary");
  const typeWritten = document.getElementById("typeWritten");
  const typeMcq = document.getElementById("typeMcq");
  const typeMatching = document.getElementById("typeMatching");
  const typeTrueFalse = document.getElementById("typeTrueFalse");
  const optShuffle = document.getElementById("optShuffle");
  const optSmartGrade = document.getElementById("optSmartGrade");
  const optShowTranslation = document.getElementById("optShowTranslation");
  const configError = document.getElementById("configError");
  const startTestBtn = document.getElementById("startTestBtn");

  // Test
  const testTitle = document.getElementById("testTitle");
  const answeredCounter = document.getElementById("answeredCounter");
  const testProgressFill = document.getElementById("testProgressFill");
  const questionsContainer = document.getElementById("questionsContainer");
  const quitTestBtn = document.getElementById("quitTestBtn");
  const submitTestBtn = document.getElementById("submitTestBtn");
  const submitTestBottomBtn = document.getElementById("submitTestBottomBtn");

  // Results
  const scoreRingCircle = document.getElementById("scoreRingCircle");
  const resultPercent = document.getElementById("resultPercent");
  const resultHeadline = document.getElementById("resultHeadline");
  const resultSubtext = document.getElementById("resultSubtext");
  const statCorrect = document.getElementById("statCorrect");
  const statWrong = document.getElementById("statWrong");
  const statUnanswered = document.getElementById("statUnanswered");
  const statAnswered = document.getElementById("statAnswered");
  const retryMissedBtn = document.getElementById("retryMissedBtn");
  const openFlashcardsFromResultsBtn = document.getElementById("openFlashcardsFromResultsBtn");
  const openFlashcardsFromReviewBtn = document.getElementById("openFlashcardsFromReviewBtn");
  const retakeAllBtn = document.getElementById("retakeAllBtn");
  const editTermsBtn = document.getElementById("editTermsBtn");
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const countAll = document.getElementById("countAll");
  const countWrong = document.getElementById("countWrong");
  const countUnanswered = document.getElementById("countUnanswered");
  const countCorrect = document.getElementById("countCorrect");
  const correctionList = document.getElementById("correctionList");

  // Flashcards
  const flashcardEl = document.getElementById("flashcard");
  const fcFrontText = document.getElementById("fcFrontText");
  const fcTranslation = document.getElementById("fcTranslation");
  const fcBackText = document.getElementById("fcBackText");
  const fcCounter = document.getElementById("fcCounter");
  const fcSubtitle = document.getElementById("fcSubtitle");
  const fcPrevBtn = document.getElementById("fcPrevBtn");
  const fcNextBtn = document.getElementById("fcNextBtn");
  const fcShuffleBtn = document.getElementById("fcShuffleBtn");
  const fcToggleMissedBtn = document.getElementById("fcToggleMissedBtn");
  const fcBackBtn = document.getElementById("fcBackBtn");

  // ==================== NAVIGATION & THEME ====================
  function switchView(name) {
    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle("active", key === name);
    });

    const order = ["upload", "review", "test", "results"];
    const stepName = name === "flashcards" ? state.flashcards.returnView : name;
    const activeIdx = order.indexOf(stepName);
    stepPills.forEach((pill, idx) => {
      pill.classList.toggle("active", idx === activeIdx);
      pill.classList.toggle("done", idx < activeIdx);
      const target = pill.dataset.step;
      const canClick =
        target === "upload" ||
        (target === "review" && state.terms.length > 0) ||
        (target === "results" && state.results.length > 0);
      pill.classList.toggle("clickable", canClick);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  stepPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const target = pill.dataset.step;
      if (target === "upload") switchView("upload");
      else if (target === "review" && state.terms.length > 0) switchView("review");
      else if (target === "results" && state.results.length > 0) switchView("results");
    });
  });

  function initTheme() {
    const saved = localStorage.getItem("morajea-theme") || "dark";
    document.documentElement.setAttribute("data-theme", saved);
    themeIcon.textContent = saved === "dark" ? "☀️" : "🌙";
  }

  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("morajea-theme", next);
    themeIcon.textContent = next === "dark" ? "☀️" : "🌙";
  });

  document.getElementById("brandLogo").addEventListener("click", () => {
    switchView(state.terms.length > 0 ? "review" : "welcome");
  });

  enterAppBtn.addEventListener("click", () => {
    switchView("upload");
  });

  homeNavBtn.addEventListener("click", () => {
    switchView("welcome");
  });

  // ==================== PDF EXTRACTION ====================
  function setLoading(isLoading, message = "جاري قراءة الملف واستخراج الكلمات...") {
    fileStatus.classList.toggle("hidden", !isLoading);
    fileStatusText.textContent = message;
  }

  async function extractLinesFromPdf(file) {
    if (!window.pdfjsLib) {
      throw new Error("مكتبة قراءة PDF غير محمّلة. تأكد من اتصالك بالإنترنت.");
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const allLines = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      try {
        // Ensure font objects (with real Bold/Italic names) are loaded into page.commonObjs
        await page.getOperatorList();
      } catch {
        // Ignore if operator list fails; fallback heuristics still apply
      }
      const textContent = await page.getTextContent();
      const styles = textContent.styles || {};
      const items = textContent.items.filter((it) => it.str && it.str.trim() !== "");

      // Group items by Y coordinate (with tolerance for slight baseline shifts)
      const rows = [];
      const yTolerance = 4.5;

      for (const item of items) {
        const x = item.transform[4];
        const y = item.transform[5];
        const width = item.width || 0;
        const fontFamily = styles[item.fontName]?.fontFamily || "";
        let resolvedFontName = "";
        try {
          if (page.commonObjs && page.commonObjs.has(item.fontName)) {
            resolvedFontName = page.commonObjs.get(item.fontName)?.name || "";
          }
        } catch {
          // ignore if font object is not in commonObjs
        }
        const boldRegex = /bold|black|heavy|semibold|demi|700|800|900/i;
        const isBold =
          boldRegex.test(item.fontName || "") ||
          boldRegex.test(fontFamily) ||
          boldRegex.test(resolvedFontName);

        let row = rows.find((r) => Math.abs(r.y - y) <= yTolerance);
        if (!row) {
          row = { y, items: [] };
          rows.push(row);
        }
        row.items.push({ str: item.str, x, width, isBold });
      }

      // Sort rows top-to-bottom (higher Y is higher on page in PDF coordinates)
      rows.sort((a, b) => b.y - a.y);

      for (const row of rows) {
        // Sort items left-to-right
        row.items.sort((a, b) => a.x - b.x);

        // Detect large horizontal gap (two-column table layout)
        let maxGap = 0;
        let maxGapIdx = -1;
        for (let i = 0; i < row.items.length - 1; i++) {
          const curEnd = row.items[i].x + row.items[i].width;
          const nextStart = row.items[i + 1].x;
          const gap = nextStart - curEnd;
          if (gap > maxGap) {
            maxGap = gap;
            maxGapIdx = i;
          }
        }

        const fullLine = row.items.map((it) => it.str).join(" ").replace(/\s+/g, " ").trim();
        if (!fullLine) continue;

        const nonEmptyItems = row.items.filter((it) => it.str.trim() !== "");
        const allBold = nonEmptyItems.length > 0 && nonEmptyItems.every((it) => it.isBold);
        const hasAnyBold = nonEmptyItems.some((it) => it.isBold);

        if (allBold) {
          allLines.push({ text: fullLine, isBold: true });
          continue;
        }

        // 1. Bold-first extraction: bold word(s) = term, non-bold text = definition
        if (hasAnyBold) {
          // Group contiguous items by isBold, ignoring leading bullet/number tokens
          const cleanItems = [...nonEmptyItems];
          while (
            cleanItems.length > 1 &&
            /^(?:\d+[.)\-]?|[•●▪▫*\-–—])$/.test(cleanItems[0].str.trim())
          ) {
            cleanItems.shift();
          }

          const segments = [];
          for (const it of cleanItems) {
            const isPunctSep = /^[:：\-–—|]+$/.test(it.str.trim());
            const segBold = isPunctSep && segments.length > 0 ? segments[segments.length - 1].isBold : it.isBold;
            if (segments.length > 0 && segments[segments.length - 1].isBold === segBold) {
              segments[segments.length - 1].text += " " + it.str;
            } else {
              segments.push({ isBold: segBold, text: it.str });
            }
          }

          const boldSegs = segments.filter((s) => s.isBold && s.text.replace(/^[\s:：\-–—|]+|[\s:：\-–—|]+$/g, "").trim());
          const nonBoldSegs = segments.filter((s) => !s.isBold && s.text.replace(/^[\s:：\-–—|]+|[\s:：\-–—|]+$/g, "").trim());

          // Multiple bold+non-bold pairs on the same row (e.g. 2-column layout)
          if (boldSegs.length > 1 && nonBoldSegs.length >= 1) {
            let emitted = 0;
            for (let sIdx = 0; sIdx < segments.length; sIdx++) {
              if (!segments[sIdx].isBold) continue;
              const termPart = segments[sIdx].text.replace(/^[\s:：\-–—|]+|[\s:：\-–—|]+$/g, "").trim();
              if (!termPart || termPart.length > 80) continue;
              const nextSeg = segments[sIdx + 1];
              const defPart =
                nextSeg && !nextSeg.isBold
                  ? nextSeg.text.replace(/^[\s:：\-–—|]+/, "").trim()
                  : "";
              if (defPart) {
                allLines.push({ text: `${termPart}\t${defPart}`, isBold: false });
              } else {
                allLines.push({ text: termPart, isBold: true });
              }
              emitted++;
            }
            if (emitted > 0) continue;
          }

          // Single bold term + non-bold definition (in either LTR or RTL order)
          if (boldSegs.length === 1 && nonBoldSegs.length >= 1) {
            const boldPart = boldSegs[0].text.replace(/^[\s:：\-–—|]+|[\s:：\-–—|]+$/g, "").trim();
            const restPart = nonBoldSegs
              .map((s) => s.text.replace(/^[\s:：\-–—|]+|[\s:：\-–—|]+$/g, "").trim())
              .filter(Boolean)
              .join(" ")
              .trim();
            if (boldPart && restPart && boldPart.length <= 80) {
              allLines.push({ text: `${boldPart}\t${restPart}`, isBold: false });
              continue;
            }
          }
        }

        // 2. If no true pair delimiter exists and there's a column gap (significantly wider than normal word spacing), insert tab
        const hasPairDelimiter = /[\t|]|=>|->|[:：]|\s+[–—-]\s+/.test(fullLine);
        if (!hasPairDelimiter && maxGapIdx >= 0) {
          const gaps = [];
          for (let i = 0; i < row.items.length - 1; i++) {
            const g = row.items[i + 1].x - (row.items[i].x + row.items[i].width);
            if (g > 0 && i !== maxGapIdx) gaps.push(g);
          }
          gaps.sort((a, b) => a - b);
          const typicalGap = gaps.length > 0 ? gaps[Math.floor(gaps.length / 2)] : 4;
          const isColumnGap = maxGap > 22 || (maxGap > 11 && maxGap > typicalGap * 2.4);

          if (isColumnGap) {
            const leftPart = row.items
              .slice(0, maxGapIdx + 1)
              .map((it) => it.str)
              .join(" ")
              .trim();
            const rightPart = row.items
              .slice(maxGapIdx + 1)
              .map((it) => it.str)
              .join(" ")
              .trim();

            if (leftPart && rightPart) {
              allLines.push({ text: `${leftPart}\t${rightPart}`, isBold: false });
              continue;
            }
          }
        }

        allLines.push({ text: fullLine, isBold: allBold });
      }
    }

    return allLines;
  }

  // Smart cleaner for vocabulary answers (removes POS tags, phonetics, stray single letters, sense digits, symbols)
  const POS_WORDS =
    "(?:phr\\.?\\s*v\\.?|ph\\.?\\s*v\\.?|phrv|pv|adv|adj|prep|conj|pron|interj|art|aux|det|num|noun|verb|adverb|adjective|pl|sing|vt|vi|tr|intr|sb|sth|idm|id|uk|us|bre|ame|fml|infml|inf|coll|slang|sl|fig|lit|opp|syn|ant|v|n|c|u)";
  const POS_GROUP_PARENS = new RegExp(
    `\\s*[\\(\\[]\\s*${POS_WORDS}(?:\\s*[,\\/&،;]\\s*${POS_WORDS})*\\s*\\.?\\s*[\\)\\]]\\s*$`,
    "i"
  );
  const POS_TRAILING_BARE = new RegExp(
    `(?:\\s+|\\s*[,\\/،;]\\s*)${POS_WORDS}(?:\\s*[,\\/&،;]\\s*${POS_WORDS})*\\.?\\s*$`,
    "i"
  );
  const POS_LEADING_DEF = new RegExp(
    `^(?:[\\(\\[]\\s*${POS_WORDS}(?:\\s*[,\\/&،;]\\s*${POS_WORDS})*\\s*\\.?\\s*[\\)\\]]|${POS_WORDS}\\.?)\\s+`,
    "i"
  );

  function stripPartOfSpeechTags(term) {
    let cleaned = (term || "").trim();

    // Remove phonetic transcriptions like /əˈbændən/ or [əˈbændən]
    cleaned = cleaned.replace(/\s*\/[^/\n]{1,40}\/\s*/g, " ").trim();
    cleaned = cleaned.replace(/\s*\[[^\]\n]{1,40}\]\s*/g, " ").trim();

    // Strip leading bullets/numbering/stray symbols
    cleaned = cleaned.replace(/^(?:\d+[.)\-]\s*|[•●▪▫*†‡\-–—]+\s*)/, "").trim();

    let prev;
    do {
      prev = cleaned;
      // Remove trailing parenthesized/bracketed grammar/POS/sense numbers e.g. (v), (C, U), (1)
      cleaned = cleaned.replace(POS_GROUP_PARENS, "").trim();
      cleaned = cleaned.replace(/\s*[\(\[]\s*\d+\s*[\)\]]\s*$/, "").trim();
      // Remove trailing POS abbreviations e.g. "word adv.", "word phr v"
      cleaned = cleaned.replace(POS_TRAILING_BARE, "").trim();
      // Remove trailing standalone lowercase single letter (e.g. "decent a", "run v", "book n")
      cleaned = cleaned.replace(/(?:\s+|\s*[,\/]\s*)[a-z]\.?\s*$/, "").trim();
      // Remove trailing comma/slash + single uppercase letter (e.g. "water, U", "book / C")
      cleaned = cleaned.replace(/\s*[,\/]\s*[A-Z]\.?\s*$/, "").trim();
      // Remove trailing sense digits or stray symbols attached/spaced (e.g. "bank1", "bank 2", "word*")
      cleaned = cleaned.replace(/([A-Za-z\u0600-\u06FF])\d+\s*$/, "$1").trim();
      cleaned = cleaned.replace(/\s+\d+\s*$/, "").trim();
      cleaned = cleaned.replace(/[\s,.;:\/\-–—*†‡•]+$/, "").trim();
    } while (cleaned !== prev);

    return cleaned;
  }

  function stripLeadingPosFromDef(def) {
    return (def || "").trim().replace(POS_LEADING_DEF, "").trim();
  }

  function isNoiseHeaderOrFooter(line) {
    if (!line) return true;
    // Page numbers e.g. "1", "Page 2", "2 / 10", "- 3 -"
    if (/^(?:page|p\.?|صفحة)?\s*\d+(?:\s*(?:\/|of|من)\s*\d+)?$/i.test(line)) return true;
    if (/^[-–—]\s*\d+\s*[-–—]$/.test(line)) return true;
    // Common section/unit/table headers that shouldn't be treated as terms or glued onto definitions
    if (
      /^(?:unit|lesson|chapter|module|part|section|grade|term|vocabulary(?:\s+list)?|word\s+bank|glossary|definitions?|keywords?)\s*(?:\d+|[A-Z])?(?:\s*[:\-–—].*)?$/i.test(
        line
      ) &&
      line.length <= 50
    ) {
      return true;
    }
    if (/^(?:الوحدة|الدرس|الفصل|المفردات|الكلمات|التعريفات|قائمة\s+الكلمات)(?:\s+.*)?$/.test(line) && line.length <= 45) {
      return true;
    }
    // URLs, emails, copyright lines
    if (/^(?:https?:\/\/|www\.|©)/i.test(line)) return true;
    return false;
  }

  function parseLinesToTerms(rawLines) {
    const pairs = [];
    const sepRegex = /^(.+?)\s*(?:\t|\||=>|->|[:：]|\s+[–—-]\s+)\s*(.+)$/;
    const bulletOrNumRegex = /^(\d+[.)\-]\s*|[•●▪▫*]\s+)/;

    for (let entry of rawLines) {
      const rawText = typeof entry === "string" ? entry : entry?.text || "";
      const isAllBold = typeof entry === "object" && Boolean(entry?.isBold);

      let line = rawText.trim();
      if (!line || isNoiseHeaderOrFooter(line)) continue;

      const hadBulletOrNumber = bulletOrNumRegex.test(line);
      line = line.replace(bulletOrNumRegex, "").trim();
      if (!line || isNoiseHeaderOrFooter(line)) continue;

      const match = line.match(sepRegex);
      const isTabSeparated = line.includes("\t");

      if (match) {
        const rawLeft = match[1].trim();
        const wordCount = rawLeft.split(/\s+/).length;
        // If not tab-separated and left side looks like a wrapped sentence (and no bullet/bold), append as continuation
        if (!isTabSeparated && !hadBulletOrNumber && !isAllBold && pairs.length > 0 && (rawLeft.length > 60 || wordCount > 7)) {
          if (pairs[pairs.length - 1].def) {
            pairs[pairs.length - 1].def += " " + line;
          } else {
            pairs[pairs.length - 1].def = line;
          }
          continue;
        }

        const term = stripPartOfSpeechTags(rawLeft);
        const def = stripLeadingPosFromDef(match[2]);
        if (term && def) {
          pairs.push({ id: uid(), term, def, defAr: "" });
        }
        continue;
      }

      // Fallback: "<term> <POS tag> <definition>" when PDF had no bold/tab metadata
      const posSplitRegex = new RegExp(
        `^([A-Za-z][A-Za-z\\s'’-]{0,40}?)\\s+(?:[\\(\\[]?${POS_WORDS}\\.?[\\)\\]]?)\\s+(.{6,})$`,
        "i"
      );
      const posMatch = line.match(posSplitRegex);
      if (posMatch && posMatch[1].split(/\s+/).length <= 4) {
        const term = stripPartOfSpeechTags(posMatch[1]);
        const def = stripLeadingPosFromDef(posMatch[2]);
        if (term && def) {
          pairs.push({ id: uid(), term, def, defAr: "" });
          continue;
        }
      }

      // No delimiter on this line:
      const wordsInLine = line.split(/\s+/).length;
      const looksLikeShortTerm = wordsInLine <= 4 && line.length <= 45 && !/[.!؟]$/.test(line);
      const prev = pairs[pairs.length - 1];
      const prevDefLooksComplete = prev && prev.def && /[.!?؟]$/.test(prev.def.trim());

      // Start a NEW term (with empty def to be filled by next line or auto-lookup) if:
      // - the entire line is bold (bold word/phrase above its definition)
      // - OR it had a bullet/number (e.g. "5. apothecary")
      // - OR the previous definition already ended with sentence punctuation and this line is a short word
      if ((isAllBold && line.length <= 80) || hadBulletOrNumber || (prevDefLooksComplete && looksLikeShortTerm)) {
        const term = stripPartOfSpeechTags(line);
        if (term && term.length >= 2) {
          pairs.push({ id: uid(), term, def: "", defAr: "" });
        }
        continue;
      }

      // Otherwise, treat as continuation of the previous item's definition
      if (prev) {
        const cleanCont = prev.def ? line : stripLeadingPosFromDef(line);
        prev.def = prev.def ? `${prev.def} ${cleanCont}` : cleanCont;
      }
    }

    return pairs;
  }

  async function handlePdfFile(file) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      alert("الرجاء اختيار ملف بصيغة PDF فقط.");
      return;
    }

    setLoading(true, `جاري تحليل "${file.name}" واستخراج الكلمات تلقائياً...`);
    try {
      const lines = await extractLinesFromPdf(file);
      state.lastRawText = lines.map((l) => (typeof l === "string" ? l : l.text)).join("\n");
      state.lastPdfFile = file;

      const parsed = await smartExtractTermsAutomatic(lines, (msg) => setLoading(true, msg));

      if (parsed.length === 0) {
        setLoading(false);
        alert(
          "لم يتم العثور على نص قابل للقراءة داخل ملف PDF.\n" +
            "إذا كان الملف عبارة عن صور ممسوحة ضوئياً (Scanned)، يمكنك نسخ النص ولصقه يدوياً."
        );
        pasteBox.classList.remove("hidden");
        return;
      }

      loadTermsIntoReview(parsed, `ملف: ${file.name}`);
    } catch (err) {
      console.error(err);
      alert("حدث خطأ أثناء قراءة ملف PDF: " + (err.message || err));
    } finally {
      setLoading(false);
      pdfInput.value = "";
    }
  }

  // Dropzone events
  browseBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    pdfInput.click();
  });

  dropzone.addEventListener("click", () => pdfInput.click());

  pdfInput.addEventListener("change", (e) => {
    if (e.target.files[0]) handlePdfFile(e.target.files[0]);
  });

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("dragover");
  });

  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    const file = e.dataTransfer.files[0];
    if (file) handlePdfFile(file);
  });

  loadSampleBtn.addEventListener("click", () => {
    state.lastRawText = "";
    state.lastPdfFile = null;
    const sample = SAMPLE_TERMS.map((item) => ({ id: uid(), ...item }));
    loadTermsIntoReview(sample, "مثال تجريبي جاهز (وحدة مصطلحات)");
  });

  togglePasteBtn.addEventListener("click", () => {
    pasteBox.classList.toggle("hidden");
  });

  parseManualBtn.addEventListener("click", async () => {
    const text = manualText.value.trim();
    if (!text) {
      alert("الرجاء لصق النص أولاً.");
      return;
    }
    state.lastRawText = text;
    state.lastPdfFile = null;
    parseManualBtn.disabled = true;
    const origText = parseManualBtn.textContent;
    parseManualBtn.textContent = "⏳ جاري الاستخراج...";
    try {
      const parsed = await smartExtractTermsAutomatic(text.split(/\r?\n/), (msg) => {
        parseManualBtn.textContent = `⏳ ${msg}`;
      });
      if (parsed.length === 0) {
        alert("لم يتم التعرف على كلمات صالحة في النص المدخل.");
        return;
      }
      loadTermsIntoReview(parsed, "نص ملصوق يدوياً");
    } finally {
      parseManualBtn.disabled = false;
      parseManualBtn.textContent = origText;
    }
  });

  // ==================== AUTOMATIC SMART EXTRACTION ====================
  const STOP_WORDS_EN = new Set([
    "about","above","after","again","against","all","almost","also","although","always","among","an","and","another","any",
    "are","around","as","at","be","because","been","before","being","below","between","both","but","by","can","could",
    "did","do","does","doing","done","down","during","each","either","else","enough","even","ever","every","few","for",
    "from","further","get","got","had","has","have","having","he","her","here","hers","herself","him","himself","his",
    "how","however","if","in","into","is","it","its","itself","just","keep","kept","know","known","large","last","least",
    "less","let","like","likely","little","long","made","make","many","may","me","might","more","most","mostly","much",
    "must","my","myself","near","need","neither","never","new","next","no","none","nor","not","now","of","off","often",
    "on","once","one","only","or","other","others","our","ours","ourselves","out","over","own","page","part","people",
    "perhaps","put","quite","rather","really","right","said","same","saw","say","see","seem","seen","several","she",
    "should","show","since","small","so","some","something","sometimes","soon","still","such","take","taken","than","that",
    "the","their","theirs","them","themselves","then","there","these","they","thing","things","think","this","those",
    "though","through","thus","time","to","today","together","too","took","toward","under","until","up","upon","us","use",
    "used","using","very","want","was","way","we","well","were","what","whatever","when","where","whether","which","while",
    "who","whom","whose","why","will","with","within","without","work","would","year","years","yes","yet","you","your",
    "yours","yourself","unit","lesson","chapter","vocabulary","words","definitions","meaning","example","examples","note"
  ]);

  const STOP_WORDS_AR = new Set([
    "في","من","على","إلى","عن","مع","هذا","هذه","ذلك","تلك","التي","الذي","الذين","اللذان","اللتان","كل","بعض",
    "بين","عند","منذ","حتى","قبل","بعد","أمام","خلف","فوق","تحت","هو","هي","هم","هن","نحن","أنت","أنتم","أنا",
    "كان","كانت","يكون","تكون","ليس","ليست","إن","أن","لأن","لكن","أو","ثم","بل","لا","لم","لن","ما","ماذا","كيف",
    "أين","متى","لماذا","كم","أي","قد","سوف","مثل","غير","سوى","فقط","جداً","أكثر","أقل","هنا","هناك","الآن","اليوم",
    "الوحدة","الدرس","الفصل","الكلمات","المفردات","التعريف","التعريفات","المعنى","مثال","أمثلة","صفحة"
  ]);

  const defLookupCache = (() => {
    try {
      return JSON.parse(localStorage.getItem("morajea-def-cache") || "{}");
    } catch {
      return {};
    }
  })();

  function saveDefCache() {
    try {
      localStorage.setItem("morajea-def-cache", JSON.stringify(defLookupCache));
    } catch {
      // ignore
    }
  }

  async function fetchAutoDefinition(rawTerm) {
    const term = stripPartOfSpeechTags(rawTerm).trim();
    if (!term) return "";
    const cacheKey = term.toLowerCase();
    if (defLookupCache[cacheKey]) return defLookupCache[cacheKey];

    const isArabic = isMostlyArabic(term);

    // 1. For English words/short phrases, try Free Dictionary API first (no API key needed)
    if (!isArabic && /^[A-Za-z][A-Za-z\s'-]{1,40}$/.test(term) && term.split(/\s+/).length <= 2) {
      try {
        const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(term.toLowerCase())}`);
        if (res.ok) {
          const data = await res.json();
          const def = data?.[0]?.meanings?.[0]?.definitions?.[0]?.definition?.trim() || "";
          if (def) {
            defLookupCache[cacheKey] = def;
            saveDefCache();
            return def;
          }
        }
      } catch {
        // fallback to Wikipedia
      }
    }

    // 2. Fallback: Wikipedia REST summary API (English or Arabic, no API key needed)
    try {
      const lang = isArabic ? "ar" : "en";
      const res = await fetch(
        `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(term.replace(/\s+/g, "_"))}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.type !== "disambiguation" && data?.extract) {
          const firstSentence = data.extract.split(/(?<=[.!?؟])\s+/)[0].trim();
          const cleanDef = firstSentence.length > 220 ? firstSentence.slice(0, 217).trim() + "..." : firstSentence;
          if (cleanDef) {
            defLookupCache[cacheKey] = cleanDef;
            saveDefCache();
            return cleanDef;
          }
        }
      }
    } catch {
      // ignore
    }

    return "";
  }

  function extractCandidateTermsFromLines(lines) {
    const cleanedLines = [];
    for (const raw of lines) {
      const rawText = typeof raw === "string" ? raw : raw?.text || "";
      let line = rawText.trim();
      if (!line || isNoiseHeaderOrFooter(line)) continue;
      line = line.replace(/^(\d+[.)\-]\s*|[•●▪▫*\-–—]\s*)/, "").trim();
      if (line && !isNoiseHeaderOrFooter(line)) cleanedLines.push(line);
    }

    if (cleanedLines.length === 0) return [];

    // Check if lines look like a word/term list (most lines are short, 1-4 words)
    const shortLines = cleanedLines.filter((l) => l.split(/\s+/).length <= 4 && l.length <= 48);
    const seen = new Set();
    const candidates = [];

    if (shortLines.length >= Math.max(2, Math.floor(cleanedLines.length * 0.55))) {
      for (const l of shortLines) {
        const term = stripPartOfSpeechTags(l);
        if (!term || term.length < 2) continue;
        const lower = term.toLowerCase();
        if (STOP_WORDS_EN.has(lower) || STOP_WORDS_AR.has(lower)) continue;
        if (!seen.has(lower)) {
          seen.add(lower);
          candidates.push(term);
        }
      }
      return candidates;
    }

    // Otherwise, extract key vocabulary words from prose/paragraphs
    const fullText = cleanedLines.join(" ");
    const tokens = fullText.match(/[A-Za-z]{4,}(?:-[A-Za-z]{2,})?|[\u0600-\u06FF]{3,}/g) || [];
    const freq = new Map();
    const originalForm = new Map();

    for (const tok of tokens) {
      const lower = tok.toLowerCase();
      if (STOP_WORDS_EN.has(lower) || STOP_WORDS_AR.has(lower)) continue;
      if (/^\d+$/.test(lower)) continue;
      freq.set(lower, (freq.get(lower) || 0) + 1);
      if (!originalForm.has(lower)) originalForm.set(lower, tok);
    }

    const ranked = Array.from(freq.keys()).sort((a, b) => {
      const scoreA = Math.min(a.length, 14) + (freq.get(a) > 1 ? 2 : 0);
      const scoreB = Math.min(b.length, 14) + (freq.get(b) > 1 ? 2 : 0);
      return scoreB - scoreA;
    });

    return ranked.slice(0, 35).map((k) => originalForm.get(k));
  }

  async function smartExtractTermsAutomatic(lines, onProgress = null) {
    // 1. Try structured pair extraction first (delimiters, bold headwords, 2-column tables)
    const pairs = parseLinesToTerms(lines);
    if (pairs.length >= 2) {
      // Automatically fill definitions for any standalone words that had no inline definition
      const missingDefs = pairs.filter((p) => !p.def || !p.def.trim());
      if (missingDefs.length > 0) {
        const batchSize = 5;
        for (let i = 0; i < missingDefs.length; i += batchSize) {
          const batch = missingDefs.slice(i, i + batchSize);
          if (onProgress) {
            onProgress(`جاري جلب التعريفات الناقصة (${i} / ${missingDefs.length})...`);
          }
          await Promise.all(
            batch.map(async (item) => {
              const found = await fetchAutoDefinition(item.term);
              if (found) item.def = found;
            })
          );
        }
      }
      return pairs;
    }

    // 2. Fallback: automatically detect word list or key terms and fetch their appropriate definitions
    const candidates = extractCandidateTermsFromLines(lines);
    if (candidates.length === 0) {
      return pairs;
    }

    const results = [...pairs];
    const seen = new Set(results.map((r) => r.term.toLowerCase()));
    const toLookup = candidates.filter((c) => !seen.has(c.toLowerCase()));

    const batchSize = 5;
    let done = 0;
    for (let i = 0; i < toLookup.length; i += batchSize) {
      const batch = toLookup.slice(i, i + batchSize);
      if (onProgress) {
        onProgress(`جاري تحديد الكلمات والتعريفات المناسبة (${done} / ${toLookup.length})...`);
      }
      await Promise.all(
        batch.map(async (term) => {
          const def = await fetchAutoDefinition(term);
          if (def) {
            const key = term.toLowerCase();
            if (!seen.has(key)) {
              seen.add(key);
              results.push({ id: uid(), term, def, defAr: "" });
            }
          }
          done++;
        })
      );
    }

    return results;
  }
  // ==================== ARABIC TRANSLATION ====================
  const translationCache = (() => {
    try {
      return JSON.parse(localStorage.getItem("morajea-tr-cache") || "{}");
    } catch {
      return {};
    }
  })();

  function saveTranslationCache() {
    try {
      localStorage.setItem("morajea-tr-cache", JSON.stringify(translationCache));
    } catch {
      // Ignore storage quota errors
    }
  }

  function isMostlyArabic(text) {
    const arChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
    const latinChars = (text.match(/[A-Za-z]/g) || []).length;
    return arChars > 0 && arChars >= latinChars;
  }

  async function translateToArabic(text) {
    const clean = (text || "").trim();
    if (!clean || isMostlyArabic(clean)) return "";
    if (translationCache[clean]) return translationCache[clean];

    // 1. Try Google Translate GTX endpoint
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ar&dt=t&q=${encodeURIComponent(clean)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const translated = Array.isArray(data?.[0])
          ? data[0].map((part) => part?.[0] || "").join("").trim()
          : "";
        if (translated && translated !== clean) {
          translationCache[clean] = translated;
          saveTranslationCache();
          return translated;
        }
      }
    } catch {
      // Fallback below
    }

    // 2. Fallback to MyMemory API
    try {
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=en|ar`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const translated = data?.responseData?.translatedText?.trim() || "";
        if (translated && translated !== clean) {
          translationCache[clean] = translated;
          saveTranslationCache();
          return translated;
        }
      }
    } catch {
      // Offline or blocked
    }

    return "";
  }

  let activeTranslationRun = 0;
  async function translateTermsInBackground(terms) {
    const runId = ++activeTranslationRun;
    const needTranslation = terms.filter((t) => t.def && !t.defAr && !isMostlyArabic(t.def));

    if (needTranslation.length === 0) {
      translationStatus.classList.add("hidden");
      return;
    }

    translationStatus.classList.remove("hidden");
    let done = 0;
    translationStatus.textContent = `جاري ترجمة التعريفات للعربية (0 / ${needTranslation.length})...`;

    const batchSize = 4;
    for (let i = 0; i < needTranslation.length; i += batchSize) {
      if (runId !== activeTranslationRun) return;
      const batch = needTranslation.slice(i, i + batchSize);
      await Promise.all(
        batch.map(async (item) => {
          const ar = await translateToArabic(item.def);
          if (runId !== activeTranslationRun) return;
          if (ar) {
            item.defAr = ar;
            const subEl = termsTableBody.querySelector(`[data-tr-id="${item.id}"]`);
            if (subEl) {
              subEl.textContent = `الترجمة: ${ar}`;
              subEl.classList.remove("hidden");
            }
          }
          done++;
        })
      );
      if (runId !== activeTranslationRun) return;
      translationStatus.textContent = `جاري ترجمة التعريفات للعربية (${done} / ${needTranslation.length})...`;
    }

    translationStatus.textContent = "✓ تمت ترجمة التعريفات للعربية";
  }

  // ==================== REVIEW & CONFIG ====================
  function loadTermsIntoReview(terms, sourceName) {
    state.terms = terms;
    state.sourceName = sourceName;
    autoEnrichBtn.classList.remove("hidden");
    renderTermsTable();
    syncRangeLimits(true);
    switchView("review");
    translateTermsInBackground(state.terms);
  }

  autoEnrichBtn.addEventListener("click", async () => {
    if (state.terms.length === 0) return;

    autoEnrichBtn.disabled = true;
    const origText = autoEnrichBtn.textContent;
    let updated = 0;

    try {
      const batchSize = 5;
      for (let i = 0; i < state.terms.length; i += batchSize) {
        const batch = state.terms.slice(i, i + batchSize);
        autoEnrichBtn.textContent = `⏳ جاري تحسين التعريفات (${i} / ${state.terms.length})...`;
        await Promise.all(
          batch.map(async (item) => {
            const needsDef = !item.def || item.def.trim().length < 4;
            if (needsDef && item.term.trim()) {
              const found = await fetchAutoDefinition(item.term);
              if (found) {
                item.def = found;
                item.defAr = "";
                updated++;
              }
            }
          })
        );
      }

      if (updated > 0) {
        renderTermsTable();
        syncRangeLimits(false);
        translateTermsInBackground(state.terms);
      } else {
        // Also try re-parsing raw text if any terms are missing
        alert("جميع الكلمات تحتوي على تعريفات مناسبة بالفعل.");
      }
    } finally {
      autoEnrichBtn.disabled = false;
      autoEnrichBtn.textContent = origText;
    }
  });

  function autoResizeTextarea(el) {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  }

  function resizeAllTermTextareas() {
    termsTableBody.querySelectorAll("textarea").forEach(autoResizeTextarea);
  }

  window.addEventListener("resize", resizeAllTermTextareas);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(resizeAllTermTextareas);
  }

  function makeAutoTextarea(value, extraClass, onInput) {
    const el = document.createElement("textarea");
    el.rows = 1;
    el.className = `term-input ${extraClass}`;
    el.dir = "auto";
    el.value = value;
    el.addEventListener("input", (e) => {
      onInput(e.target.value);
      autoResizeTextarea(el);
    });
    requestAnimationFrame(() => autoResizeTextarea(el));
    return el;
  }

  function renderTermsTable() {
    termsCount.textContent = state.terms.length;
    sourceFileName.textContent = state.sourceName;
    termsTableBody.innerHTML = "";

    state.terms.forEach((item, idx) => {
      const tr = document.createElement("tr");

      const tdIdx = document.createElement("td");
      tdIdx.textContent = idx + 1;
      tdIdx.className = "muted";

      const tdTerm = document.createElement("td");
      const termInput = makeAutoTextarea(item.term, "term-textarea", (val) => {
        item.term = val;
      });
      tdTerm.appendChild(termInput);

      const tdDef = document.createElement("td");
      const defInput = makeAutoTextarea(item.def, "def-textarea", (val) => {
        item.def = val;
        item.defAr = "";
      });
      tdDef.appendChild(defInput);

      const arSub = document.createElement("div");
      arSub.className = "def-ar-sub" + (item.defAr ? "" : " hidden");
      arSub.dir = "rtl";
      arSub.dataset.trId = item.id;
      arSub.textContent = item.defAr ? `الترجمة: ${item.defAr}` : "";
      tdDef.appendChild(arSub);

      const tdDel = document.createElement("td");
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-row-btn";
      delBtn.title = "حذف";
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        state.terms.splice(idx, 1);
        renderTermsTable();
        syncRangeLimits(false);
      });
      tdDel.appendChild(delBtn);

      tr.append(tdIdx, tdTerm, tdDef, tdDel);
      termsTableBody.appendChild(tr);
    });

    highlightRangeInTable();
  }

  function syncRangeLimits(resetAll = false) {
    const validCount = getValidTerms().length;
    const max = Math.max(1, validCount);
    maxQuestionsLabel.textContent = validCount;
    rangeStartInput.max = max;
    rangeEndInput.max = max;

    if (resetAll) {
      rangeStartInput.value = 1;
      rangeEndInput.value = max;
    } else {
      let s = Math.min(Math.max(1, Number(rangeStartInput.value) || 1), max);
      let e = Math.min(Math.max(1, Number(rangeEndInput.value) || max), max);
      if (s > e) s = e;
      rangeStartInput.value = s;
      rangeEndInput.value = e;
    }
    updateRangeSummaryAndHighlight();
  }

  function getSelectedRange(maxCount) {
    const start = Math.min(Math.max(1, Number(rangeStartInput.value) || 1), maxCount);
    const end = Math.min(Math.max(1, Number(rangeEndInput.value) || maxCount), maxCount);
    return { start, end };
  }

  function updateRangeSummaryAndHighlight() {
    const validCount = getValidTerms().length;
    if (validCount === 0) {
      rangeSummary.textContent = "لا توجد كلمات صالحة";
      highlightRangeInTable(0, 0);
      return;
    }
    const { start, end } = getSelectedRange(validCount);
    if (start > end) {
      rangeSummary.textContent = "تأكد أن رقم البداية أصغر من أو يساوي رقم النهاية";
      highlightRangeInTable(0, 0);
    } else {
      const count = end - start + 1;
      rangeSummary.textContent = `سيتم اختبار ${count} كلمة (من ${start} إلى ${end})`;
      highlightRangeInTable(start, end);
    }
  }

  function highlightRangeInTable(start = null, end = null) {
    const validCount = getValidTerms().length;
    if (start === null || end === null) {
      const r = getSelectedRange(Math.max(1, validCount));
      start = r.start;
      end = r.end;
    }
    const rows = Array.from(termsTableBody.querySelectorAll("tr"));
    rows.forEach((tr, idx) => {
      const num = idx + 1;
      const inRange = validCount > 0 && start <= end && num >= start && num <= end;
      tr.classList.toggle("in-range", inRange);
      tr.classList.toggle("out-range", validCount > 0 && start <= end && !inRange);
    });
  }

  rangeStartInput.addEventListener("input", updateRangeSummaryAndHighlight);
  rangeEndInput.addEventListener("input", updateRangeSummaryAndHighlight);

  selectAllRangeBtn.addEventListener("click", () => {
    syncRangeLimits(true);
  });

  swapColumnsBtn.addEventListener("click", () => {
    state.terms.forEach((item) => {
      const tmp = item.term;
      item.term = item.def;
      item.def = tmp;
      item.defAr = "";
    });
    renderTermsTable();
    translateTermsInBackground(state.terms);
  });

  addTermBtn.addEventListener("click", () => {
    state.terms.push({ id: uid(), term: "", def: "", defAr: "" });
    renderTermsTable();
    syncRangeLimits(false);
    const textareas = termsTableBody.querySelectorAll("tr:last-child textarea");
    if (textareas[0]) textareas[0].focus();
  });

  backToUploadBtn.addEventListener("click", () => {
    switchView("upload");
  });

  function getValidTerms() {
    return state.terms
      .map((t) => ({
        id: t.id,
        term: t.term.trim(),
        def: t.def.trim(),
        defAr: (t.defAr || "").trim(),
      }))
      .filter((t) => t.term.length > 0 && t.def.length > 0);
  }

  // ==================== TEST GENERATION (QUIZLET STYLE) ====================
  startTestBtn.addEventListener("click", () => {
    const validTerms = getValidTerms();
    configError.classList.add("hidden");

    if (validTerms.length === 0) {
      showConfigError("يجب أن تحتوي القائمة على كلمة وتعريف واحد على الأقل.");
      return;
    }

    const { start, end } = getSelectedRange(validTerms.length);
    if (start > end) {
      showConfigError("نطاق الكلمات غير صحيح: يجب أن يكون رقم البداية أصغر من أو يساوي رقم النهاية.");
      return;
    }

    const selectedTypes = [];
    if (typeWritten.checked) selectedTypes.push("written");
    if (typeMcq.checked) selectedTypes.push("mcq");
    if (typeMatching.checked) selectedTypes.push("matching");
    if (typeTrueFalse.checked) selectedTypes.push("tf");

    if (selectedTypes.length === 0) {
      showConfigError("اختر نوعاً واحداً على الأقل من أنواع الأسئلة.");
      return;
    }

    const selectedSlice = validTerms.slice(start - 1, end);
    generateAndStartTest(selectedSlice, selectedSlice.length, selectedTypes, validTerms);
  });

  function showConfigError(msg) {
    configError.textContent = msg;
    configError.classList.remove("hidden");
  }

  function generateAndStartTest(pool, count, selectedTypes, distractorPool = pool) {
    let chosen = pool.slice(0, count);
    if (optShuffle.checked) {
      chosen = shuffle(chosen);
    }

    const buckets = { written: [], mcq: [], matching: [], tf: [] };
    chosen.forEach((item, idx) => {
      const type = selectedTypes[idx % selectedTypes.length];
      buckets[type].push(item);
    });

    const questions = [];
    let qNumber = 1;

    // 1. Written questions
    buckets.written.forEach((item) => {
      questions.push({
        id: uid(),
        number: qNumber++,
        type: "written",
        term: item.term,
        def: item.def,
        defAr: item.defAr || "",
        userAnswer: "",
        skipped: false,
      });
    });

    // 2. Matching questions (grouped up to 5 per block)
    if (buckets.matching.length > 0) {
      const chunkSize = 5;
      for (let i = 0; i < buckets.matching.length; i += chunkSize) {
        const chunk = buckets.matching.slice(i, i + chunkSize);
        const options = shuffle(chunk.map((c) => c.term));
        if (options.length < 2 && distractorPool.length >= 2) {
          const extra = distractorPool.find((p) => p.term !== chunk[0].term);
          if (extra) options.push(extra.term);
        }
        const matchGroupId = uid();
        chunk.forEach((item) => {
          questions.push({
            id: uid(),
            number: qNumber++,
            type: "matching",
            matchGroupId,
            matchOptions: options,
            term: item.term,
            def: item.def,
            defAr: item.defAr || "",
            userAnswer: "",
            skipped: false,
          });
        });
      }
    }

    // 3. Multiple Choice questions
    buckets.mcq.forEach((item) => {
      const distractors = shuffle(distractorPool.filter((p) => p.term !== item.term))
        .slice(0, 3)
        .map((p) => p.term);
      const options = shuffle([item.term, ...distractors]);
      questions.push({
        id: uid(),
        number: qNumber++,
        type: "mcq",
        term: item.term,
        def: item.def,
        defAr: item.defAr || "",
        options,
        userAnswer: "",
        skipped: false,
      });
    });

    // 4. True / False questions
    buckets.tf.forEach((item) => {
      const canFake = distractorPool.length > 1;
      const isTruePair = !canFake || Math.random() < 0.5;
      let shownTerm = item.term;
      if (!isTruePair) {
        const other = shuffle(distractorPool.filter((p) => p.term !== item.term))[0];
        shownTerm = other ? other.term : item.term;
      }
      questions.push({
        id: uid(),
        number: qNumber++,
        type: "tf",
        term: item.term,
        def: item.def,
        defAr: item.defAr || "",
        shownTerm,
        isTruePair,
        userAnswer: "",
        skipped: false,
      });
    });

    state.questions = questions;
    renderTestQuestions();
    updateTestProgress();
    switchView("test");
    if (optShowTranslation.checked) {
      fillMissingQuestionTranslations();
    }
  }

  async function fillMissingQuestionTranslations() {
    const missing = state.questions.filter((q) => !q.defAr && !isMostlyArabic(q.def));
    for (const q of missing) {
      const ar = await translateToArabic(q.def);
      if (ar) {
        q.defAr = ar;
        const el = questionsContainer.querySelector(`[data-q-ar="${q.id}"]`);
        if (el) {
          el.textContent = `الترجمة: ${ar}`;
          el.classList.remove("hidden");
        }
      }
    }
  }

  function renderTestQuestions() {
    questionsContainer.innerHTML = "";
    testTitle.textContent = `اختبار الوحدة (${state.questions.length} سؤال)`;

    const typeLabels = {
      written: "كتابة الكلمة",
      matching: "أسئلة التوصيل",
      mcq: "اختيار من متعدد",
      tf: "صح أو خطأ",
    };

    let lastSection = "";
    let i = 0;

    while (i < state.questions.length) {
      const q = state.questions[i];

      if (q.type !== lastSection) {
        lastSection = q.type;
        const banner = document.createElement("div");
        banner.className = "section-banner";
        banner.innerHTML = `<h3>${typeLabels[q.type]}</h3>`;
        questionsContainer.appendChild(banner);
      }

      if (q.type === "matching") {
        const groupId = q.matchGroupId;
        const groupItems = [];
        while (i < state.questions.length && state.questions[i].matchGroupId === groupId) {
          groupItems.push(state.questions[i]);
          i++;
        }
        questionsContainer.appendChild(renderMatchingCard(groupItems));
      } else {
        questionsContainer.appendChild(renderSingleQuestionCard(q));
        i++;
      }
    }
  }

  function createDefArElement(q, className = "q-def-ar") {
    const arEl = document.createElement("div");
    arEl.dir = "rtl";
    arEl.dataset.qAr = q.id;
    const show = optShowTranslation.checked && q.defAr;
    arEl.className = className + (show ? "" : " hidden");
    arEl.textContent = show ? `الترجمة: ${q.defAr}` : "";
    return arEl;
  }

  function renderSingleQuestionCard(q) {
    const card = document.createElement("div");
    card.className = "question-card";
    card.dataset.qid = q.id;

    const typeBadge =
      q.type === "written"
        ? "كتابة الكلمة"
        : q.type === "mcq"
        ? "اختيار من متعدد"
        : "صح أو خطأ";

    const meta = document.createElement("div");
    meta.className = "q-meta";
    meta.innerHTML = `
      <span>سؤال ${q.number} من ${state.questions.length}</span>
      <span class="q-type-tag">${typeBadge}</span>
    `;
    card.appendChild(meta);

    if (q.type === "written") {
      const lbl = document.createElement("div");
      lbl.className = "q-prompt-label";
      lbl.textContent = "التعريف:";
      const prompt = document.createElement("div");
      prompt.className = "q-prompt";
      prompt.dir = "auto";
      prompt.textContent = q.def;

      const row = document.createElement("div");
      row.className = "q-written-row";

      const input = document.createElement("input");
      input.type = "text";
      input.className = "q-written-input";
      input.dir = "auto";
      input.placeholder = "اكتب الكلمة المناسبة لهذا التعريف...";
      input.autocomplete = "off";

      const skipBtn = document.createElement("button");
      skipBtn.type = "button";
      skipBtn.className = "btn btn-secondary skip-btn";
      skipBtn.textContent = "لا أعرف";

      input.addEventListener("input", () => {
        q.userAnswer = input.value;
        if (q.userAnswer.trim() !== "") {
          q.skipped = false;
          skipBtn.classList.remove("active");
        }
        refreshCardState(card, q);
      });

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          const allInputs = Array.from(questionsContainer.querySelectorAll(".q-written-input"));
          const next = allInputs[allInputs.indexOf(input) + 1];
          if (next) next.focus();
        }
      });

      skipBtn.addEventListener("click", () => {
        q.skipped = !q.skipped;
        if (q.skipped) {
          q.userAnswer = "";
          input.value = "";
        }
        skipBtn.classList.toggle("active", q.skipped);
        refreshCardState(card, q);
      });

      row.append(input, skipBtn);
      card.append(lbl, prompt, createDefArElement(q), row);
    } else if (q.type === "mcq") {
      const lbl = document.createElement("div");
      lbl.className = "q-prompt-label";
      lbl.textContent = "اختر الكلمة المناسبة للتعريف:";
      const prompt = document.createElement("div");
      prompt.className = "q-prompt";
      prompt.dir = "auto";
      prompt.textContent = q.def;

      const grid = document.createElement("div");
      grid.className = "mcq-grid";

      q.options.forEach((opt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mcq-option";
        btn.innerHTML = `<span class="mcq-key">${idx + 1}</span><span dir="auto"></span>`;
        btn.querySelector("span[dir]").textContent = opt;

        btn.addEventListener("click", () => {
          if (q.userAnswer === opt) {
            q.userAnswer = "";
            btn.classList.remove("selected");
          } else {
            q.userAnswer = opt;
            q.skipped = false;
            grid.querySelectorAll(".mcq-option").forEach((b) => b.classList.remove("selected"));
            btn.classList.add("selected");
          }
          refreshCardState(card, q);
        });

        grid.appendChild(btn);
      });

      card.append(lbl, prompt, createDefArElement(q), grid);
    } else if (q.type === "tf") {
      const lbl = document.createElement("div");
      lbl.className = "q-prompt-label";
      lbl.textContent = "هل الكلمة تطابق هذا التعريف؟";

      const pair = document.createElement("div");
      pair.className = "tf-pair";
      pair.innerHTML = `
        <div class="tf-box">
          <small>التعريف</small>
          <strong dir="auto"></strong>
        </div>
        <div class="tf-box">
          <small>الكلمة المقترحة</small>
          <strong dir="auto"></strong>
        </div>
      `;
      const strongs = pair.querySelectorAll("strong");
      strongs[0].textContent = q.def;
      strongs[1].textContent = q.shownTerm;
      pair.querySelector(".tf-box").appendChild(createDefArElement(q, "matching-def-ar"));

      const grid = document.createElement("div");
      grid.className = "mcq-grid";

      [
        { val: "true", label: "✓ صح" },
        { val: "false", label: "✕ خطأ" },
      ].forEach((choice) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mcq-option";
        btn.textContent = choice.label;
        btn.addEventListener("click", () => {
          if (q.userAnswer === choice.val) {
            q.userAnswer = "";
            btn.classList.remove("selected");
          } else {
            q.userAnswer = choice.val;
            grid.querySelectorAll(".mcq-option").forEach((b) => b.classList.remove("selected"));
            btn.classList.add("selected");
          }
          refreshCardState(card, q);
        });
        grid.appendChild(btn);
      });

      card.append(lbl, pair, grid);
    }

    return card;
  }

  function renderMatchingCard(groupItems) {
    const card = document.createElement("div");
    card.className = "question-card";

    const firstNum = groupItems[0].number;
    const lastNum = groupItems[groupItems.length - 1].number;

    const meta = document.createElement("div");
    meta.className = "q-meta";
    meta.innerHTML = `
      <span>الأسئلة ${firstNum} – ${lastNum}</span>
      <span class="q-type-tag">توصيل</span>
    `;

    const lbl = document.createElement("div");
    lbl.className = "q-prompt-label";
    lbl.style.marginBottom = "12px";
    lbl.textContent = "اختر الكلمة المناسبة لكل تعريف:";

    const rows = document.createElement("div");
    rows.className = "matching-rows";

    groupItems.forEach((q) => {
      const row = document.createElement("div");
      row.className = "matching-row";

      const defEl = document.createElement("div");
      defEl.className = "matching-def";
      const defText = document.createElement("div");
      defText.dir = "auto";
      defText.textContent = `${q.number}. ${q.def}`;
      defEl.append(defText, createDefArElement(q, "matching-def-ar"));

      const select = document.createElement("select");
      select.className = "matching-select";
      select.dir = "auto";

      const defaultOpt = document.createElement("option");
      defaultOpt.value = "";
      defaultOpt.textContent = "-- اختر الكلمة --";
      select.appendChild(defaultOpt);

      q.matchOptions.forEach((opt) => {
        const option = document.createElement("option");
        option.value = opt;
        option.textContent = opt;
        select.appendChild(option);
      });

      select.addEventListener("change", () => {
        q.userAnswer = select.value;
        updateTestProgress();
      });

      row.append(defEl, select);
      rows.appendChild(row);
    });

    card.append(meta, lbl, rows);
    return card;
  }

  function refreshCardState(card, q) {
    const answered = q.userAnswer.trim() !== "";
    card.classList.toggle("is-answered", answered);
    card.classList.toggle("is-skipped", q.skipped && !answered);
    updateTestProgress();
  }

  function updateTestProgress() {
    const total = state.questions.length;
    const answered = state.questions.filter((q) => q.userAnswer.trim() !== "").length;
    answeredCounter.textContent = `تمت الإجابة على ${answered} من ${total}`;
    const pct = total > 0 ? Math.round((answered / total) * 100) : 0;
    testProgressFill.style.width = `${pct}%`;
  }

  quitTestBtn.addEventListener("click", () => {
    switchView("review");
  });

  submitTestBtn.addEventListener("click", gradeAndShowResults);
  submitTestBottomBtn.addEventListener("click", gradeAndShowResults);

  // ==================== GRADING & RESULTS ====================
  function normalizeText(str) {
    let s = stripPartOfSpeechTags(str).replace(/\s+/g, " ");
    if (!optSmartGrade.checked) return s;

    return s
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/[.,،؛!?؟"'`]/g, "");
  }

  function gradeAndShowResults() {
    const graded = state.questions.map((q) => {
      const rawAns = q.userAnswer.trim();
      const isUnanswered = rawAns === "";
      let isCorrect = false;
      let displayUserAns = rawAns;
      let displayCorrectAns = q.term;

      if (q.type === "tf") {
        displayCorrectAns = q.isTruePair ? "صح" : `خطأ (الصحيح: ${q.term})`;
        if (!isUnanswered) {
          displayUserAns = rawAns === "true" ? "صح" : "خطأ";
          isCorrect = (rawAns === "true") === q.isTruePair;
        }
      } else if (!isUnanswered) {
        isCorrect = normalizeText(rawAns) === normalizeText(q.term);
      }

      const status = isUnanswered ? "unanswered" : isCorrect ? "correct" : "wrong";

      return {
        ...q,
        status,
        displayUserAns,
        displayCorrectAns,
      };
    });

    state.results = graded;
    renderResults();
    switchView("results");
  }

  function renderResults() {
    const total = state.results.length;
    const correct = state.results.filter((r) => r.status === "correct").length;
    const wrong = state.results.filter((r) => r.status === "wrong").length;
    const unanswered = state.results.filter((r) => r.status === "unanswered").length;
    const answered = correct + wrong;
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

    resultPercent.textContent = `${percent}%`;
    statCorrect.textContent = correct;
    statWrong.textContent = wrong;
    statUnanswered.textContent = unanswered;
    statAnswered.textContent = `${answered} / ${total}`;

    const circumference = 326.73;
    const offset = circumference - (percent / 100) * circumference;
    scoreRingCircle.style.strokeDashoffset = offset;
    scoreRingCircle.style.stroke =
      percent >= 80 ? "var(--success)" : percent >= 50 ? "var(--warning)" : "var(--danger)";

    if (percent === 100) {
      resultHeadline.textContent = "ممتاز! درجة كاملة 🎉";
      resultSubtext.textContent = "أجبت على جميع الكلمات بشكل صحيح بدون أي خطأ.";
    } else if (percent >= 80) {
      resultHeadline.textContent = "أداء رائع جداً! 👏";
      resultSubtext.textContent = "مستوى متميز، راجع الأخطاء القليلة أدناه لتثبيت الحفظ.";
    } else if (percent >= 50) {
      resultHeadline.textContent = "جيد، وتحتاج لمراجعة إضافية 💪";
      resultSubtext.textContent = "يمكنك إعادة اختبار الكلمات التي أخطأت فيها فقط من الزر أدناه.";
    } else {
      resultHeadline.textContent = "بداية جيدة، واصل المراجعة 📚";
      resultSubtext.textContent = "راجع التصحيح بالأسفل ثم أعد اختبار الكلمات غير المحفوظة.";
    }

    countAll.textContent = total;
    countWrong.textContent = wrong;
    countUnanswered.textContent = unanswered;
    countCorrect.textContent = correct;

    const missedCount = wrong + unanswered;
    retryMissedBtn.classList.toggle("hidden", missedCount === 0);

    setFilter("all");
  }

  function setFilter(filter) {
    state.currentFilter = filter;
    filterTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.filter === filter);
    });
    renderCorrectionList();
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => setFilter(tab.dataset.filter));
  });

  function renderCorrectionList() {
    correctionList.innerHTML = "";
    const filtered = state.results.filter((r) =>
      state.currentFilter === "all" ? true : r.status === state.currentFilter
    );

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "card muted";
      empty.style.textAlign = "center";
      empty.textContent = "لا توجد عناصر في هذا التصنيف.";
      correctionList.appendChild(empty);
      return;
    }

    filtered.forEach((r) => {
      const card = document.createElement("div");
      card.className = `correction-card status-${r.status}`;

      const badgeText =
        r.status === "correct"
          ? "✓ إجابة صحيحة"
          : r.status === "wrong"
          ? "✕ إجابة خاطئة"
          : "— لم تُجب عليها";

      const top = document.createElement("div");
      top.className = "corr-top";
      top.innerHTML = `
        <span class="muted">سؤال ${r.number}</span>
        <span class="status-badge ${r.status}">${badgeText}</span>
      `;

      const def = document.createElement("div");
      def.className = "corr-def";
      def.dir = "auto";
      def.textContent = r.def;

      const answers = document.createElement("div");
      answers.className = "corr-answers";

      const userBox = document.createElement("div");
      userBox.className = "corr-box";
      userBox.innerHTML = `<small>إجابتك</small><strong dir="auto"></strong>`;
      const userStrong = userBox.querySelector("strong");
      if (r.status === "unanswered") {
        userStrong.className = "is-empty";
        userStrong.textContent = "لم تتم الإجابة";
      } else if (r.status === "wrong") {
        userStrong.className = "is-wrong";
        userStrong.textContent = r.displayUserAns;
      } else {
        userStrong.className = "is-correct";
        userStrong.textContent = r.displayUserAns;
      }

      const correctBox = document.createElement("div");
      correctBox.className = "corr-box";
      correctBox.innerHTML = `<small>الكلمة الصحيحة</small><strong class="is-correct" dir="auto"></strong>`;
      correctBox.querySelector("strong").textContent = r.displayCorrectAns;

      answers.append(userBox, correctBox);
      if (optShowTranslation.checked && r.defAr) {
        const defArEl = document.createElement("div");
        defArEl.className = "corr-def-ar";
        defArEl.dir = "rtl";
        defArEl.textContent = `الترجمة: ${r.defAr}`;
        card.append(top, def, defArEl, answers);
      } else {
        card.append(top, def, answers);
      }
      correctionList.appendChild(card);
    });
  }

  retryMissedBtn.addEventListener("click", () => {
    const missed = state.results
      .filter((r) => r.status !== "correct")
      .map((r) => ({ id: uid(), term: r.term, def: r.def, defAr: r.defAr || "" }));

    if (missed.length === 0) return;

    const unique = [];
    const seen = new Set();
    for (const item of missed) {
      const key = `${item.term}|||${item.def}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(item);
      }
    }

    const selectedTypes = [];
    if (typeWritten.checked) selectedTypes.push("written");
    if (typeMcq.checked) selectedTypes.push("mcq");
    if (typeMatching.checked) selectedTypes.push("matching");
    if (typeTrueFalse.checked) selectedTypes.push("tf");
    if (selectedTypes.length === 0) selectedTypes.push("written");

    generateAndStartTest(unique, unique.length, selectedTypes, getValidTerms());
  });

  retakeAllBtn.addEventListener("click", () => {
    startTestBtn.click();
  });

  editTermsBtn.addEventListener("click", () => {
    switchView("review");
  });

  // ==================== FLASHCARD REVIEW ====================
  function getMissedTermsFromResults() {
    const unique = [];
    const seen = new Set();
    for (const r of state.results) {
      if (r.status === "correct") continue;
      const key = `${r.term}|||${r.def}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push({ id: uid(), term: r.term, def: r.def, defAr: r.defAr || "" });
      }
    }
    return unique;
  }

  function openFlashcards(returnView) {
    const valid = getValidTerms();
    if (valid.length === 0) {
      alert("لا توجد كلمات للمراجعة.");
      return;
    }

    state.flashcards.returnView = returnView;
    const missed = returnView === "results" ? getMissedTermsFromResults() : [];
    state.flashcards.onlyMissed = false;
    state.flashcards.list = valid;
    state.flashcards.index = 0;
    state.flashcards.flipped = false;

    fcToggleMissedBtn.classList.toggle("hidden", missed.length === 0);
    fcToggleMissedBtn.textContent = `تصفية: الأخطاء فقط (${missed.length})`;
    fcSubtitle.textContent = "اضغط على البطاقة لقلبها بين التعريف والكلمة";

    renderFlashcard();
    switchView("flashcards");
  }

  function renderFlashcard() {
    const { list, index, flipped } = state.flashcards;
    if (list.length === 0) return;

    const item = list[index];
    fcFrontText.textContent = item.def;
    fcBackText.textContent = item.term;
    fcCounter.textContent = `${index + 1} / ${list.length}`;
    flashcardEl.classList.toggle("is-flipped", flipped);

    if (optShowTranslation.checked && !isMostlyArabic(item.def)) {
      if (item.defAr) {
        fcTranslation.textContent = `الترجمة: ${item.defAr}`;
        fcTranslation.classList.remove("hidden");
      } else {
        fcTranslation.textContent = "جاري ترجمة التعريف...";
        fcTranslation.classList.remove("hidden");
        const targetIndex = index;
        translateToArabic(item.def).then((ar) => {
          if (ar) {
            item.defAr = ar;
            const match = state.terms.find((t) => t.def.trim() === item.def);
            if (match) match.defAr = ar;
          }
          if (state.flashcards.index === targetIndex && state.flashcards.list[targetIndex] === item) {
            if (ar) {
              fcTranslation.textContent = `الترجمة: ${ar}`;
            } else {
              fcTranslation.classList.add("hidden");
            }
          }
        });
      }
    } else {
      fcTranslation.classList.add("hidden");
    }
  }

  openFlashcardsFromReviewBtn.addEventListener("click", () => openFlashcards("review"));
  openFlashcardsFromResultsBtn.addEventListener("click", () => openFlashcards("results"));

  fcBackBtn.addEventListener("click", () => {
    switchView(state.flashcards.returnView || "review");
  });

  flashcardEl.addEventListener("click", () => {
    state.flashcards.flipped = !state.flashcards.flipped;
    flashcardEl.classList.toggle("is-flipped", state.flashcards.flipped);
  });

  fcPrevBtn.addEventListener("click", () => {
    const len = state.flashcards.list.length;
    if (len === 0) return;
    state.flashcards.index = (state.flashcards.index - 1 + len) % len;
    state.flashcards.flipped = false;
    renderFlashcard();
  });

  fcNextBtn.addEventListener("click", () => {
    const len = state.flashcards.list.length;
    if (len === 0) return;
    state.flashcards.index = (state.flashcards.index + 1) % len;
    state.flashcards.flipped = false;
    renderFlashcard();
  });

  fcShuffleBtn.addEventListener("click", () => {
    state.flashcards.list = shuffle(state.flashcards.list);
    state.flashcards.index = 0;
    state.flashcards.flipped = false;
    renderFlashcard();
  });

  fcToggleMissedBtn.addEventListener("click", () => {
    const missed = getMissedTermsFromResults();
    state.flashcards.onlyMissed = !state.flashcards.onlyMissed;
    if (state.flashcards.onlyMissed && missed.length > 0) {
      state.flashcards.list = missed;
      fcToggleMissedBtn.textContent = "عرض كل الكلمات";
      fcSubtitle.textContent = "تراجع الآن الكلمات التي أخطأت فيها أو لم تجب عليها فقط";
    } else {
      state.flashcards.onlyMissed = false;
      state.flashcards.list = getValidTerms();
      fcToggleMissedBtn.textContent = `تصفية: الأخطاء فقط (${missed.length})`;
      fcSubtitle.textContent = "اضغط على البطاقة لقلبها بين التعريف والكلمة";
    }
    state.flashcards.index = 0;
    state.flashcards.flipped = false;
    renderFlashcard();
  });

  document.addEventListener("keydown", (e) => {
    if (!views.flashcards.classList.contains("active")) return;
    if (e.code === "Space") {
      e.preventDefault();
      flashcardEl.click();
    } else if (e.key === "ArrowLeft") {
      fcNextBtn.click();
    } else if (e.key === "ArrowRight") {
      fcPrevBtn.click();
    }
  });

  // ==================== HELPERS ====================
  function uid() {
    return Math.random().toString(36).slice(2, 10);
  }

  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Init
  initTheme();
})();
