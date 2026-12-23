/**
 * Hệ Thống Ôn Luyện Trắc Nghiệm Cơ Sở Dữ Liệu - PTIT
 * Ngân hàng 567 câu hỏi DB-Lab PTIT (Chương 2, Chương 3, Chương 4)
 * Giao diện & tính năng đồng bộ theo chuẩn web trắc nghiệm MMT PTIT:
 * - Chế độ chọn đáp án: "Chọn là chốt luôn" & "Chọn trước, xác nhận sau" (Enter)
 * - Đảo ngẫu nhiên câu hỏi & đáp án (Fisher-Yates)
 * - Chế độ xem Từng câu / Tất cả, tìm kiếm nhanh (/), lọc theo trạng thái / chương / mức độ
 * - Hệ thống phím tắt hỗ trợ bộ gõ tiếng Việt UniKey/Telex & vuốt ngang trên mobile
 * - Hỗ trợ công thức toán học KaTeX và phóng to sơ đồ ERD (Lightbox)
 */

// Bộ 124 câu hỏi đặc trưng tinh gọn — phủ trọn kiến thức, cách hỏi & 3 mức độ (Dễ / Trung bình / Khó) của cả 3 chương
const FEATURED_QUESTION_NUMBERS = new Set([
  // Chương 2 (39 câu): Mô hình quan hệ, Ràng buộc & Đại số quan hệ
  567, 83, 114,
  476, 477, 478, 479, 480, 482, 483, 484, 485, 486, 493, 497,
  36, 66, 97, 217, 308,
  37, 38, 67, 96, 98, 126, 129, 157, 216,
  40, 69, 70, 99, 100, 128, 158, 218, 246, 276,

  // Chương 3 (46 câu): Bao đóng, Suy diễn FD, Phủ tối thiểu, Khóa, Dạng chuẩn & Phân rã
  26, 27, 28, 30, 32, 63,
  31, 59, 369, 418, 425,
  34, 64, 212, 350, 60, 33, 35, 274,
  2, 1, 17, 4, 8, 12, 71, 250, 507,
  44, 3, 20, 45, 74, 5, 14, 509, 163, 223, 282,
  75, 104, 105, 254, 313,
  85, 231,

  // Chương 4 (39 câu): Ký hiệu ERD, Thuộc tính, Thực thể yếu, Quan hệ 1-1/1-N/N-N/Tam phân/Đệ quy, Ảnh ERD & EER
  386, 113, 387, 392, 323, 53, 138,
  389, 24, 23,
  396, 84, 203, 321, 342, 546, 542, 328, 325, 322, 50, 80,
  21, 22, 141, 112, 202,
  46, 554, 48, 106, 107, 333, 166, 137, 49, 355,
  539, 144
]);

const STORAGE_KEYS = {
  ANSWERS: 'ptit_db_answers_v1',
  FLAGGED: 'ptit_db_bookmarks_v1',
  THEME: 'csdl_quiz_theme',
  ANSWER_MODE: 'csdl_answer_mode',
  QUESTION_LANG: 'csdl_question_lang'
};

const state = {
  allQuestions: [],
  filteredQuestions: [],
  groupFilter: 'all',      // 'all' | 'unanswered' | 'correct' | 'wrong' | 'saved'
  chapterFilter: 'all',    // 'all' | 'ch2' | 'ch3' | 'ch4'
  difficultyFilter: 'all', // 'all' | 'Easy' | 'Medium' | 'Hard'
  searchQuery: '',
  viewType: 'paged',       // 'paged' | 'list'
  currentIndex: 0,
  userAnswers: {},         // { [qId]: optionId }
  pendingAnswers: {},      // { [qId]: optionId } (chỉ dùng khi answerMode === 'confirm')
  answerMode: 'instant',   // 'instant' | 'confirm'
  questionLang: 'vi',      // 'vi' | 'en' (cho các câu song ngữ Anh - Việt)
  flaggedQuestions: new Set(),
  isDark: false,
  shuffleQuestions: false,
  shuffledQuestionsList: null,
  optionsPermutation: {}   // { [qId]: [origIdx0, origIdx1, origIdx2, origIdx3] }
};

let dom = {};

function initDom() {
  dom = {
    themeToggle: document.getElementById('themeToggle'),
    groupSelect: document.getElementById('groupSelect'),
    chapterSelect: document.getElementById('chapterSelect'),
    difficultyFilter: document.getElementById('difficultyFilter'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    searchSlashKbd: document.getElementById('searchSlashKbd'),
    viewPagedBtn: document.getElementById('viewPagedBtn'),
    viewListBtn: document.getElementById('viewListBtn'),
    shuffleToggle: document.getElementById('shuffleToggle'),
    resetBtn: document.getElementById('resetBtn'),
    settingsWrapper: document.getElementById('settingsWrapper'),
    settingsBtn: document.getElementById('settingsBtn'),
    settingsPanel: document.getElementById('settingsPanel'),
    closeSettingsBtn: document.getElementById('closeSettingsBtn'),
    settingsActiveDot: document.getElementById('settingsActiveDot'),
    confirmShortcutHint: document.getElementById('confirmShortcutHint'),

    progressText: document.getElementById('progressText'),
    progressBar: document.getElementById('progressBar'),
    scoreBadge: document.getElementById('scoreBadge'),

    mainQuizContainer: document.getElementById('mainQuizContainer'),
    paletteContainer: document.getElementById('paletteContainer'),
    jumpUnansweredBtn: document.getElementById('jumpUnansweredBtn'),
    jumpUnansweredBtnText: document.getElementById('jumpUnansweredBtnText'),

    pagedControls: document.getElementById('pagedControls'),
    prevBtn: document.getElementById('prevBtn'),
    flagBtn: document.getElementById('flagBtn'),
    nextBtn: document.getElementById('nextBtn'),

    lightboxModal: document.getElementById('lightboxModal'),
    lightboxImg: document.getElementById('lightboxImg'),
    lightboxCloseBtn: document.getElementById('lightboxCloseBtn')
  };
}

// Fisher-Yates (Knuth) Shuffle algorithm
function fisherYatesShuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Generate options permutation for a question
function getOptionsPermutation(q) {
  const base = q.options.map((_, i) => i);
  if (!state.shuffleQuestions) {
    return base;
  }
  if (!state.optionsPermutation[q.id]) {
    state.optionsPermutation[q.id] = fisherYatesShuffle(base);
  }
  return state.optionsPermutation[q.id];
}

// Trích xuất văn bản thuần từ HTML (giữ cả data-value của công thức KaTeX) để tìm kiếm nhanh & chính xác
function extractSearchableText(htmlStr) {
  if (!htmlStr) return '';
  const dataValues = [];
  const valRegex = /data-value="([^"]+)"/g;
  let match;
  while ((match = valRegex.exec(htmlStr)) !== null) {
    dataValues.push(match[1]);
  }
  const stripped = htmlStr
    .replace(/<math[\s\S]*?<\/math>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return `${stripped} ${dataValues.join(' ')}`.toLowerCase();
}

// Tách đề song ngữ Anh - Việt dạng "<English> ( <Tiếng Việt> )" và vẫn giữ nguyên ảnh ERD nếu có
const VI_DIACRITIC_RE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ]/;

function splitBilingualQuestionContent(htmlStr) {
  if (!htmlStr || !VI_DIACRITIC_RE.test(htmlStr) || /ql-formula|katex/i.test(htmlStr)) {
    return null;
  }

  const imgs = [];
  const withoutImgs = htmlStr.replace(/<img\b[^>]*>/gi, (match) => {
    imgs.push(match);
    return '';
  });

  const plainText = withoutImgs
    .replace(/<\/p>\s*<p[^>]*>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!plainText.endsWith(')')) return null;

  // Đi ngược từ dấu ')' cuối cùng để tìm đúng dấu '(' tương ứng (an toàn với ngoặc lồng như R(A,B,C), (AB)+)
  let depth = 0;
  let openIdx = -1;
  for (let i = plainText.length - 1; i >= 0; i--) {
    const ch = plainText[i];
    if (ch === ')') depth++;
    else if (ch === '(') {
      depth--;
      if (depth === 0) {
        openIdx = i;
        break;
      }
    }
  }
  if (openIdx <= 10) return null;

  const enPart = plainText.slice(0, openIdx).trim();
  const viPart = plainText.slice(openIdx + 1, -1).trim();

  if (VI_DIACRITIC_RE.test(enPart) || !VI_DIACRITIC_RE.test(viPart)) return null;
  if (enPart.length < 15 || viPart.length < 15) return null;

  const imgHtml = imgs.length ? `<p>${imgs.join('')}</p>` : '';
  return {
    en: `<p>${enPart}</p>${imgHtml}`,
    vi: `<p>${viPart}</p>${imgHtml}`
  };
}

// Chuẩn hóa danh sách câu hỏi từ window.QUESTIONS_DATA hoặc questions.json
async function loadAllQuestions() {
  let rawQuestions = Array.isArray(window.QUESTIONS_DATA) ? window.QUESTIONS_DATA : [];

  if (rawQuestions.length === 0) {
    try {
      const res = await fetch('questions.json');
      if (res.ok) {
        rawQuestions = await res.json();
      }
    } catch (err) {
      console.error('Could not fetch questions.json:', err);
    }
  }

  state.allQuestions = rawQuestions.map(q => {
    const options = Array.isArray(q.options) ? q.options : [];
    const optionsSearch = options.map(o => extractSearchableText(o.content)).join(' ');
    const contentSearch = extractSearchableText(q.content);
    const explSearch = (q.explanation || '').toLowerCase();
    const chapSearch = (q.chapterName || '').toLowerCase();
    const diffSearch = (q.difficulty || '').toLowerCase();
    const bilingual = splitBilingualQuestionContent(q.content);

    return {
      ...q,
      options,
      isFeatured: FEATURED_QUESTION_NUMBERS.has(q.number),
      isBilingual: Boolean(bilingual),
      contentVi: bilingual ? bilingual.vi : q.content,
      contentEn: bilingual ? bilingual.en : q.content,
      _searchText: `#${q.number} câu ${q.number} ${contentSearch} ${optionsSearch} ${explSearch} ${chapSearch} ${diffSearch}`
    };
  });
}

// Nhãn badge chương đồng bộ tông màu xanh dương
function getChapterBadge(q) {
  const chMap = {
    ch2: 'Chương 2: Mô Hình & Đại Số Quan Hệ',
    ch3: 'Chương 3: Phụ Thuộc Hàm & Dạng Chuẩn',
    ch4: 'Chương 4: Mô Hình ER & Ánh Xạ Quan Hệ'
  };
  const label = chMap[q.chapterId] || q.chapterName || 'CSDL PTIT';
  const colorClass = q.chapterId === 'ch3'
    ? 'bg-blue-600/12 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200 border border-blue-300/60 dark:border-blue-500/30'
    : 'bg-sky-500/12 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200 border border-sky-300/60 dark:border-sky-500/30';
  return `<span class="px-2.5 py-1 text-xs font-semibold rounded-md ${colorClass}">${label}</span>`;
}

// Nhãn badge mức độ khó (Easy / Medium / Hard)
function getDifficultyBadge(diff) {
  if (diff === 'Hard') {
    return '<span class="px-2.5 py-1 text-xs font-semibold rounded-md bg-rose-500/12 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 border border-rose-500/25 dark:border-rose-500/30">Khó (Hard)</span>';
  }
  if (diff === 'Medium') {
    return '<span class="px-2.5 py-1 text-xs font-semibold rounded-md bg-amber-500/12 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-500/25 dark:border-amber-500/30">Trung bình</span>';
  }
  return '<span class="px-2.5 py-1 text-xs font-semibold rounded-md bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300 border border-emerald-500/25 dark:border-emerald-500/30">Dễ (Easy)</span>';
}

document.addEventListener('DOMContentLoaded', async () => {
  initDom();
  loadSavedTheme();
  loadSavedAnswerMode();
  loadSavedQuestionLang();
  await loadAllQuestions();
  loadSavedState();
  populateGroupFilterCounts();
  populateChapterFilter();
  populateDifficultyFilter();
  applyFilters();
  bindEvents();
  updateSearchControls();
  updateSettingsUI();
  renderApp();
});

// Đảm bảo KaTeX render xong sau khi script defer load xong
window.addEventListener('load', () => {
  renderMathInScope(dom.mainQuizContainer);
});

function getQuestionsByGroup(group) {
  let list = state.allQuestions;
  if (group === 'featured') {
    return list.filter(q => q.isFeatured);
  }
  if (group === 'unanswered') {
    return list.filter(q => state.userAnswers[q.id] === undefined);
  }
  if (group === 'correct') {
    return list.filter(q => state.userAnswers[q.id] !== undefined && state.userAnswers[q.id] === q.correctOptionId);
  }
  if (group === 'wrong') {
    return list.filter(q => state.userAnswers[q.id] !== undefined && state.userAnswers[q.id] !== q.correctOptionId);
  }
  if (group === 'saved') {
    return list.filter(q => state.flaggedQuestions.has(q.id));
  }
  return list;
}

function populateGroupFilterCounts() {
  if (!dom.groupSelect) return;
  const total = state.allQuestions.length;
  const featured = getQuestionsByGroup('featured').length;
  const unanswered = getQuestionsByGroup('unanswered').length;
  const correct = getQuestionsByGroup('correct').length;
  const wrong = getQuestionsByGroup('wrong').length;
  const saved = getQuestionsByGroup('saved').length;

  const labels = {
    all: `🌐 Tất cả câu hỏi (${total} câu)`,
    featured: `⭐ Bộ câu hỏi đặc trưng (${featured} câu)`,
    unanswered: `⬜ Các câu chưa làm (${unanswered} câu)`,
    correct: `✅ Các câu trả lời đúng (${correct} câu)`,
    wrong: `↩️ Các câu làm sai cần luyện lại (${wrong} câu)`,
    saved: `🔖 Các câu đã đánh dấu xem lại (${saved} câu)`
  };

  Array.from(dom.groupSelect.options).forEach(opt => {
    if (labels[opt.value]) {
      opt.textContent = labels[opt.value];
    }
  });
}

// Cập nhật danh sách Chương theo nhóm trạng thái đang chọn
function populateChapterFilter() {
  const currentChapter = state.chapterFilter;
  const groupQuestions = getQuestionsByGroup(state.groupFilter);

  const chapterDefs = [
    { value: 'ch2', label: '📊 Chương 2: Mô hình & Đại số quan hệ' },
    { value: 'ch3', label: '⚖️ Chương 3: Phụ thuộc hàm & Dạng chuẩn' },
    { value: 'ch4', label: '🔗 Chương 4: Mô hình ER & Ánh xạ quan hệ' }
  ];

  dom.chapterSelect.innerHTML = '';

  const validValues = ['all'];
  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = `Tất cả các chương (${groupQuestions.length} câu)`;
  if (currentChapter === 'all') allOpt.selected = true;
  dom.chapterSelect.appendChild(allOpt);

  chapterDefs.forEach(ch => {
    const count = groupQuestions.filter(q => q.chapterId === ch.value).length;
    if (count === 0) return;
    validValues.push(ch.value);
    const opt = document.createElement('option');
    opt.value = ch.value;
    opt.textContent = `${ch.label} (${count} câu)`;
    if (ch.value === currentChapter) opt.selected = true;
    dom.chapterSelect.appendChild(opt);
  });

  if (!validValues.includes(state.chapterFilter)) {
    state.chapterFilter = 'all';
    dom.chapterSelect.value = 'all';
  }
}

// Cập nhật danh sách Mức độ khó theo Nhóm & Chương đang chọn
function populateDifficultyFilter() {
  let relevantQuestions = getQuestionsByGroup(state.groupFilter);
  if (state.chapterFilter !== 'all') {
    relevantQuestions = relevantQuestions.filter(q => q.chapterId === state.chapterFilter);
  }

  const diffDefs = [
    { value: 'Easy',   label: '🟢 Dễ (Easy)' },
    { value: 'Medium', label: '🟡 Trung bình (Medium)' },
    { value: 'Hard',   label: '🔴 Khó (Hard)' }
  ];

  dom.difficultyFilter.innerHTML = '';

  const validValues = ['all'];
  const allOpt = document.createElement('option');
  allOpt.value = 'all';
  allOpt.textContent = `Tất cả mức độ (${relevantQuestions.length} câu)`;
  if (state.difficultyFilter === 'all') allOpt.selected = true;
  dom.difficultyFilter.appendChild(allOpt);

  diffDefs.forEach(d => {
    const count = relevantQuestions.filter(q => q.difficulty === d.value).length;
    if (count === 0) return;
    validValues.push(d.value);
    const opt = document.createElement('option');
    opt.value = d.value;
    opt.textContent = `${d.label} (${count} câu)`;
    if (d.value === state.difficultyFilter) opt.selected = true;
    dom.difficultyFilter.appendChild(opt);
  });

  if (!validValues.includes(state.difficultyFilter)) {
    state.difficultyFilter = 'all';
    dom.difficultyFilter.value = 'all';
  }
}

function loadSavedTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || localStorage.getItem('ptit_db_theme_v1');
  if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    state.isDark = true;
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    state.isDark = false;
    document.documentElement.removeAttribute('data-theme');
  }
  updateThemeIcon();
}

function toggleTheme() {
  state.isDark = !state.isDark;
  if (state.isDark) {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem(STORAGE_KEYS.THEME, 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
    localStorage.setItem(STORAGE_KEYS.THEME, 'light');
  }
  updateThemeIcon();
}

function updateThemeIcon() {
  if (!dom.themeToggle) return;
  dom.themeToggle.innerHTML = state.isDark
    ? `<svg class="w-4 h-4 sm:w-5 sm:h-5 text-blue-300" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clip-rule="evenodd"/></svg>`
    : `<svg class="w-4 h-4 sm:w-5 sm:h-5 text-blue-700" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z"/></svg>`;
}

function updateSearchControls() {
  if (!dom.searchInput) return;
  const hasVal = dom.searchInput.value.trim().length > 0;
  if (dom.clearSearchBtn) dom.clearSearchBtn.classList.toggle('hidden', !hasVal);
  if (dom.searchSlashKbd) dom.searchSlashKbd.classList.toggle('hidden', hasVal);
}

function loadSavedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.ANSWERS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        state.userAnswers = parsed;
      }
    }

    const flagged = localStorage.getItem(STORAGE_KEYS.FLAGGED);
    if (flagged) {
      const parsedFlags = JSON.parse(flagged);
      if (Array.isArray(parsedFlags)) {
        state.flaggedQuestions = new Set(parsedFlags);
      }
    }
  } catch (e) {
    console.error('Failed to load state', e);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEYS.ANSWERS, JSON.stringify(state.userAnswers));
    localStorage.setItem(STORAGE_KEYS.FLAGGED, JSON.stringify(Array.from(state.flaggedQuestions)));
  } catch (e) {
    console.error('Failed to save state', e);
  }
}

// Lightbox cho sơ đồ ERD
function openLightbox(src) {
  if (!dom.lightboxModal || !dom.lightboxImg || !src) return;
  dom.lightboxImg.src = src;
  dom.lightboxModal.classList.add('active');
}

function closeLightbox() {
  if (!dom.lightboxModal) return;
  dom.lightboxModal.classList.remove('active');
  if (dom.lightboxImg) dom.lightboxImg.src = '';
}

let scrollAnimationId = null;

function scrollToQuestion(smooth = true) {
  if (scrollAnimationId) {
    cancelAnimationFrame(scrollAnimationId);
  }

  scrollAnimationId = requestAnimationFrame(() => {
    scrollAnimationId = null;
    const currentQ = state.filteredQuestions[state.currentIndex];
    const card = (currentQ ? document.getElementById(`q-card-${currentQ.id}`) : null)
                 || dom.mainQuizContainer.firstElementChild
                 || dom.mainQuizContainer;
    if (!card) return;

    const header = document.querySelector('header');
    const headerHeight = header ? header.offsetHeight : 64;

    const rect = card.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop || 0;
    const targetY = Math.max(0, Math.round(rect.top + scrollTop - headerHeight - 12));

    window.scrollTo({
      top: targetY,
      behavior: smooth ? 'smooth' : 'auto'
    });
  });
}

function bindEvents() {
  dom.themeToggle.addEventListener('click', toggleTheme);

  // Lightbox events
  if (dom.lightboxModal) {
    dom.lightboxModal.addEventListener('click', (e) => {
      if (e.target === dom.lightboxModal || (dom.lightboxCloseBtn && dom.lightboxCloseBtn.contains(e.target))) {
        closeLightbox();
      }
    });
  }

  // Click ảnh trong nội dung câu hỏi để phóng to
  dom.mainQuizContainer.addEventListener('click', (e) => {
    const zoomBtn = e.target.closest ? e.target.closest('.img-zoom-btn') : null;
    if (zoomBtn) {
      e.stopPropagation();
      const imgSrc = zoomBtn.getAttribute('data-img-src');
      if (imgSrc) openLightbox(imgSrc);
      return;
    }
    if (e.target && e.target.tagName === 'IMG' && e.target.closest('.question-content')) {
      e.stopPropagation();
      openLightbox(e.target.getAttribute('src'));
    }
  });

  // Thay đổi Mục / Trạng thái
  dom.groupSelect.addEventListener('change', (e) => {
    state.groupFilter = e.target.value;
    state.chapterFilter = 'all';
    state.difficultyFilter = 'all';
    state.currentIndex = 0;
    state.shuffledQuestionsList = null;
    populateChapterFilter();
    populateDifficultyFilter();
    applyFilters();
    renderApp();
  });

  // Thay đổi Chương
  dom.chapterSelect.addEventListener('change', (e) => {
    state.chapterFilter = e.target.value;
    state.difficultyFilter = 'all';
    state.currentIndex = 0;
    state.shuffledQuestionsList = null;
    populateDifficultyFilter();
    applyFilters();
    renderApp();
  });

  // Thay đổi Mức độ khó
  dom.difficultyFilter.addEventListener('change', (e) => {
    state.difficultyFilter = e.target.value;
    state.currentIndex = 0;
    state.shuffledQuestionsList = null;
    applyFilters();
    renderApp();
  });

  // Tìm kiếm kiểu GitHub trên header
  dom.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value.trim().toLowerCase();
    state.currentIndex = 0;
    state.shuffledQuestionsList = null;
    updateSearchControls();
    applyFilters();
    renderApp();
  });

  dom.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (dom.searchInput.value) {
        dom.searchInput.value = '';
        state.searchQuery = '';
        state.currentIndex = 0;
        state.shuffledQuestionsList = null;
        updateSearchControls();
        applyFilters();
        renderApp();
      } else {
        dom.searchInput.blur();
      }
    }
  });

  if (dom.clearSearchBtn) {
    dom.clearSearchBtn.addEventListener('click', () => {
      dom.searchInput.value = '';
      state.searchQuery = '';
      state.currentIndex = 0;
      state.shuffledQuestionsList = null;
      updateSearchControls();
      applyFilters();
      renderApp();
      dom.searchInput.focus();
    });
  }

  if (dom.viewPagedBtn) {
    dom.viewPagedBtn.addEventListener('click', () => setViewType('paged'));
  }
  if (dom.viewListBtn) {
    dom.viewListBtn.addEventListener('click', () => setViewType('list'));
  }

  // Nút đảo câu hỏi và đáp án (Fisher-Yates)
  dom.shuffleToggle.addEventListener('click', () => {
    state.shuffleQuestions = !state.shuffleQuestions;
    dom.shuffleToggle.classList.toggle('bg-blue-600', state.shuffleQuestions);
    dom.shuffleToggle.classList.toggle('text-white', state.shuffleQuestions);
    dom.shuffleToggle.classList.toggle('border-blue-600', state.shuffleQuestions);
    dom.shuffleToggle.title = state.shuffleQuestions
      ? 'Đang BẬT đảo ngẫu nhiên câu hỏi & đáp án (nhấn để tắt)'
      : 'Đảo ngẫu nhiên câu hỏi & đáp án';

    state.optionsPermutation = {};
    state.shuffledQuestionsList = null;

    applyFilters();
    renderApp();
  });

  // Nút reset làm lại từ đầu
  dom.resetBtn.addEventListener('click', () => {
    if (confirm('Bạn có chắc muốn làm lại từ đầu và xóa toàn bộ câu trả lời hiện tại?')) {
      state.userAnswers = {};
      state.pendingAnswers = {};
      state.flaggedQuestions.clear();
      saveState();
      populateGroupFilterCounts();
      populateChapterFilter();
      populateDifficultyFilter();
      applyFilters();
      renderApp();
    }
  });

  // Cài đặt kiểu chọn đáp án (Popover)
  if (dom.settingsBtn && dom.settingsPanel) {
    dom.settingsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSettingsPanel();
    });

    if (dom.closeSettingsBtn) {
      dom.closeSettingsBtn.addEventListener('click', () => closeSettingsPanel());
    }

    dom.settingsPanel.querySelectorAll('.answer-mode-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-answer-mode');
        setAnswerMode(mode);
        closeSettingsPanel();
      });
    });

    dom.settingsPanel.querySelectorAll('.lang-mode-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-question-lang');
        setQuestionLang(lang);
        closeSettingsPanel();
      });
    });

    document.addEventListener('click', (e) => {
      if (!dom.settingsPanel.classList.contains('hidden') &&
          dom.settingsWrapper && !dom.settingsWrapper.contains(e.target)) {
        closeSettingsPanel();
      }
    });
  }

  dom.prevBtn.addEventListener('click', () => {
    if (state.currentIndex > 0) {
      state.currentIndex--;
      renderApp();
      scrollToQuestion();
    }
  });

  if (dom.flagBtn) {
    dom.flagBtn.addEventListener('click', () => {
      const currentQ = state.filteredQuestions[state.currentIndex];
      if (!currentQ) return;
      toggleQuestionFlag(currentQ.id);
    });
  }

  dom.nextBtn.addEventListener('click', () => {
    if (state.currentIndex < state.filteredQuestions.length - 1) {
      state.currentIndex++;
      renderApp();
      scrollToQuestion();
    }
  });

  if (dom.jumpUnansweredBtn) {
    dom.jumpUnansweredBtn.addEventListener('click', () => {
      jumpToNextUnanswered();
    });
  }

  // Hệ thống phím tắt bàn phím (hỗ trợ bộ gõ tiếng Việt Telex/UniKey + GitHub search "/")
  const IME_BURST_IDLE_MS = 25;
  const IME_DUP_GUARD_MS = 35;
  const SWALLOWED_KEYUP_WINDOW_MS = 600;
  const OPTION_CODE_MAP = {
    Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3,
    KeyA: 0, KeyB: 1, KeyC: 2, KeyD: 3
  };
  const NUMPAD_CODE_MAP = { Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 };
  const TELEX_GRAVE_SET = new Set(['à', 'ầ', 'ằ', 'è', 'ề', 'ì', 'ò', 'ồ', 'ờ', 'ù', 'ừ', 'ỳ']);
  const TELEX_HOOK_SET = new Set(['ả', 'ẩ', 'ẳ', 'ẻ', 'ể', 'ỉ', 'ỏ', 'ổ', 'ở', 'ủ', 'ử', 'ỷ']);

  let imeBurstTimer = null;
  let imeBurstBackspaces = 0;
  let imeBurstEntries = [];
  let imeBurstEntryCodes = new Set();
  let swallowedKeyupCandidate = null;
  let pendingSwallowedKeyupAt = -Infinity;
  let lastShortcut = { action: '', at: -Infinity };

  function isEditableTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  function resolveActionFromCode(code, numLock) {
    if (code === 'ArrowLeft' || code === 'KeyQ') return 'prev';
    if (code === 'ArrowRight' || code === 'KeyE') return 'next';
    if (typeof OPTION_CODE_MAP[code] === 'number') return `opt:${OPTION_CODE_MAP[code]}`;
    if (numLock && typeof NUMPAD_CODE_MAP[code] === 'number') return `opt:${NUMPAD_CODE_MAP[code]}`;
    if (code === 'KeyR') return 'retry';
    if (code === 'KeyF') return 'flag';
    return null;
  }

  function resolveTelexAccentAction(key) {
    const k = (key || '').normalize('NFC').toLowerCase();
    if (TELEX_GRAVE_SET.has(k)) return 'flag';
    if (TELEX_HOOK_SET.has(k)) return 'retry';
    if (k === 'ê') return 'next';
    if (k === 'â') return 'opt:0';
    if (k === 'đ') return 'opt:3';
    return null;
  }

  function resolveActionFromKey(key) {
    const accentAction = resolveTelexAccentAction(key);
    if (accentAction) return accentAction;
    const k = (key || '').normalize('NFC').toLowerCase();
    if (k === 'arrowleft' || k === 'q') return 'prev';
    if (k === 'arrowright' || k === 'e') return 'next';
    if (k === '1' || k === 'a') return 'opt:0';
    if (k === '2' || k === 'b') return 'opt:1';
    if (k === '3' || k === 'c') return 'opt:2';
    if (k === '4' || k === 'd') return 'opt:3';
    if (k === 'r') return 'retry';
    if (k === 'f') return 'flag';
    return null;
  }

  function resolveBurstAction(backspaces, entries) {
    if (entries.length === 0) return null;
    if (entries.length > backspaces) {
      const last = entries[entries.length - 1];
      return resolveActionFromCode(last.code, last.numLock) || resolveActionFromKey(last.key);
    }
    for (const entry of entries) {
      const accentAction = resolveTelexAccentAction(entry.key);
      if (accentAction) return accentAction;
    }
    const last = entries[entries.length - 1];
    return resolveActionFromCode(last.code, last.numLock) || resolveActionFromKey(last.key);
  }

  function executePagedAction(action, isRepeat = false) {
    if (!action || state.viewType !== 'paged') return false;
    const now = performance.now();
    if (!isRepeat && lastShortcut.action === action && (now - lastShortcut.at) < IME_DUP_GUARD_MS) {
      return false;
    }
    lastShortcut = { action, at: now };

    if (action === 'prev') {
      dom.prevBtn.click();
      return true;
    }
    if (action === 'next') {
      dom.nextBtn.click();
      return true;
    }

    const currentQ = state.filteredQuestions[state.currentIndex];
    if (!currentQ) return false;

    if (action.startsWith('opt:')) {
      const visualIdx = Number(action.slice(4));
      const perm = getOptionsPermutation(currentQ);
      const origOptIndex = perm[visualIdx];
      const optObj = origOptIndex !== undefined ? currentQ.options[origOptIndex] : null;
      if (optObj) {
        selectOption(currentQ.id, optObj.id, true);
        return true;
      }
      return false;
    }
    if (action === 'retry') {
      retryQuestion(currentQ.id);
      return true;
    }
    if (action === 'flag') {
      toggleQuestionFlag(currentQ.id);
      return true;
    }
    return false;
  }

  function flushImeBurst() {
    if (imeBurstTimer !== null) {
      clearTimeout(imeBurstTimer);
      imeBurstTimer = null;
    }
    const backspaces = imeBurstBackspaces;
    const entries = imeBurstEntries;
    const keyupFallback = swallowedKeyupCandidate;
    imeBurstBackspaces = 0;
    imeBurstEntries = [];
    imeBurstEntryCodes = new Set();
    swallowedKeyupCandidate = null;

    if (state.viewType !== 'paged' || isEditableTarget(document.activeElement)) {
      return false;
    }

    const action = resolveBurstAction(backspaces, entries);
    if (action) {
      pendingSwallowedKeyupAt = -Infinity;
      return executePagedAction(action, false);
    }
    if (keyupFallback) {
      pendingSwallowedKeyupAt = -Infinity;
      return executePagedAction(keyupFallback, false);
    }
    pendingSwallowedKeyupAt = performance.now();
    return false;
  }

  function scheduleImeBurstFlush() {
    if (imeBurstTimer !== null) {
      clearTimeout(imeBurstTimer);
    }
    imeBurstTimer = setTimeout(flushImeBurst, IME_BURST_IDLE_MS);
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) {
      if (imeBurstTimer === null) pendingSwallowedKeyupAt = -Infinity;
      return;
    }

    // Đóng Lightbox khi nhấn Escape
    if (e.key === 'Escape' && dom.lightboxModal && dom.lightboxModal.classList.contains('active')) {
      e.preventDefault();
      closeLightbox();
      return;
    }

    const isTyping = isEditableTarget(e.target);

    // Đóng popover Cài đặt khi nhấn Escape
    if (e.key === 'Escape' && dom.settingsPanel && !dom.settingsPanel.classList.contains('hidden')) {
      e.preventDefault();
      closeSettingsPanel();
      return;
    }

    // Phím "/" mở nhanh ô tìm kiếm kiểu GitHub
    if (e.key === '/' && !isTyping) {
      e.preventDefault();
      dom.searchInput.focus();
      dom.searchInput.select();
      return;
    }

    if (isTyping || state.viewType !== 'paged') return;

    const code = e.code || '';
    const numLock = Boolean(e.getModifierState && e.getModifierState('NumLock'));

    if (code === 'Backspace' || e.key === 'Backspace') {
      e.preventDefault();
      imeBurstBackspaces++;
      scheduleImeBurstFlush();
      return;
    }

    if (imeBurstTimer !== null) {
      if (code === 'ArrowLeft' || code === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        flushImeBurst();
      } else {
        imeBurstEntries.push({ code, key: e.key, numLock });
        if (code) imeBurstEntryCodes.add(code);
        if (resolveActionFromCode(code, numLock) || resolveActionFromKey(e.key)) {
          e.preventDefault();
        }
        scheduleImeBurstFlush();
        return;
      }
    }

    pendingSwallowedKeyupAt = -Infinity;

    // Enter: xác nhận đáp án đang chọn tạm khi bật chế độ "Chọn trước, xác nhận sau"
    if (e.key === 'Enter' && state.answerMode === 'confirm') {
      const currentQ = state.filteredQuestions[state.currentIndex];
      const insideHeader = e.target.closest && e.target.closest('header');
      if (currentQ && !insideHeader &&
          state.userAnswers[currentQ.id] === undefined &&
          state.pendingAnswers[currentQ.id] !== undefined) {
        e.preventDefault();
        confirmAnswer(currentQ.id);
        return;
      }
    }

    const action = resolveActionFromCode(code, numLock) || resolveActionFromKey(e.key);
    if (!action) return;

    if (!action.startsWith('opt:')) {
      e.preventDefault();
    }
    executePagedAction(action, Boolean(e.repeat));
  });

  document.addEventListener('keyup', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (state.viewType !== 'paged' || isEditableTarget(e.target)) return;

    const code = e.code || '';
    if (!code || code === 'ArrowLeft' || code === 'ArrowRight') return;
    const numLock = Boolean(e.getModifierState && e.getModifierState('NumLock'));
    const action = resolveActionFromCode(code, numLock);
    if (!action) return;

    if (imeBurstTimer !== null) {
      if (!imeBurstEntryCodes.has(code)) {
        swallowedKeyupCandidate = action;
      }
      return;
    }

    if ((performance.now() - pendingSwallowedKeyupAt) < SWALLOWED_KEYUP_WINDOW_MS) {
      pendingSwallowedKeyupAt = -Infinity;
      executePagedAction(action, false);
    }
  });

  // Hỗ trợ vuốt ngang trên giao diện mobile
  initMobileSwipeNavigation();
}

function initMobileSwipeNavigation() {
  const swipeZone = dom.mainQuizContainer ? dom.mainQuizContainer.parentElement : null;
  if (!swipeZone) return;

  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let tracking = false;
  let directionLocked = null;
  let activeCard = null;

  function resetCardTransform(animate = true) {
    if (!activeCard) return;
    activeCard.style.transition = animate ? 'transform 0.18s ease-out' : '';
    activeCard.style.transform = '';
    if (animate) {
      const cardRef = activeCard;
      setTimeout(() => {
        if (cardRef) cardRef.style.transition = '';
      }, 200);
    }
  }

  swipeZone.addEventListener('touchstart', (e) => {
    if (state.viewType !== 'paged' || state.filteredQuestions.length <= 1) return;
    if (e.touches.length !== 1) {
      tracking = false;
      return;
    }
    if (dom.settingsPanel && !dom.settingsPanel.classList.contains('hidden')) return;
    if (dom.lightboxModal && dom.lightboxModal.classList.contains('active')) return;

    const target = e.target;
    if (!target) return;
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const scrollable = target.closest ? target.closest('pre, .ql-formula, .katex-display') : null;
    if (scrollable && scrollable.scrollWidth > scrollable.clientWidth + 2) return;

    const touch = e.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    startTime = performance.now();
    tracking = true;
    directionLocked = null;
    activeCard = dom.mainQuizContainer.firstElementChild;
    if (activeCard) {
      activeCard.style.transition = 'none';
    }
  }, { passive: true });

  swipeZone.addEventListener('touchmove', (e) => {
    if (!tracking || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;

    if (!directionLocked) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.35) {
        directionLocked = 'horizontal';
      } else {
        directionLocked = 'vertical';
        tracking = false;
        resetCardTransform(false);
        return;
      }
    }

    if (directionLocked === 'horizontal' && activeCard) {
      const sel = window.getSelection ? window.getSelection().toString().trim() : '';
      if (sel.length > 0) {
        tracking = false;
        resetCardTransform(false);
        return;
      }

      const canGoPrev = dx > 0 && state.currentIndex > 0;
      const canGoNext = dx < 0 && state.currentIndex < state.filteredQuestions.length - 1;
      const factor = (canGoPrev || canGoNext) ? 0.28 : 0.1;
      const maxOffset = (canGoPrev || canGoNext) ? 56 : 16;
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, dx * factor));
      activeCard.style.transform = `translateX(${clamped}px)`;
    }
  }, { passive: true });

  swipeZone.addEventListener('touchend', (e) => {
    if (!tracking) return;
    tracking = false;

    const touch = e.changedTouches && e.changedTouches[0];
    if (!touch) {
      resetCardTransform(true);
      return;
    }

    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    const elapsed = performance.now() - startTime;
    const sel = window.getSelection ? window.getSelection().toString().trim() : '';

    const isSwipe =
      sel.length === 0 &&
      Math.abs(dx) > Math.abs(dy) * 1.35 &&
      (Math.abs(dx) >= 55 || (Math.abs(dx) >= 35 && elapsed <= 260));

    if (!isSwipe) {
      resetCardTransform(true);
      return;
    }

    if (dx > 0 && state.currentIndex > 0) {
      state.currentIndex--;
      renderApp();
      const newCard = dom.mainQuizContainer.firstElementChild;
      if (newCard) {
        newCard.classList.remove('fade-in');
        newCard.classList.add('slide-in-left');
      }
      scrollToQuestion();
    } else if (dx < 0 && state.currentIndex < state.filteredQuestions.length - 1) {
      state.currentIndex++;
      renderApp();
      const newCard = dom.mainQuizContainer.firstElementChild;
      if (newCard) {
        newCard.classList.remove('fade-in');
        newCard.classList.add('slide-in-right');
      }
      scrollToQuestion();
    } else {
      resetCardTransform(true);
    }
  }, { passive: true });

  swipeZone.addEventListener('touchcancel', () => {
    tracking = false;
    directionLocked = null;
    resetCardTransform(true);
  }, { passive: true });
}

function setViewType(type) {
  state.viewType = type;
  if (type === 'paged') {
    if (dom.viewPagedBtn) {
      dom.viewPagedBtn.className = 'px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 text-white shadow-xs transition';
    }
    if (dom.viewListBtn) {
      dom.viewListBtn.className = 'px-2.5 py-1 text-xs font-medium rounded-lg text-blue-700/80 dark:text-blue-300/80 hover:text-blue-900 dark:hover:text-white transition';
    }
    dom.pagedControls.classList.remove('hidden');
    renderApp();
    scrollToQuestion(false);
  } else {
    if (dom.viewListBtn) {
      dom.viewListBtn.className = 'px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-600 text-white shadow-xs transition';
    }
    if (dom.viewPagedBtn) {
      dom.viewPagedBtn.className = 'px-2.5 py-1 text-xs font-medium rounded-lg text-blue-700/80 dark:text-blue-300/80 hover:text-blue-900 dark:hover:text-white transition';
    }
    dom.pagedControls.classList.add('hidden');
    renderApp();
  }
}

function applyFilters() {
  let list = getQuestionsByGroup(state.groupFilter);

  if (state.chapterFilter !== 'all') {
    list = list.filter(q => q.chapterId === state.chapterFilter);
  }

  if (state.difficultyFilter !== 'all') {
    list = list.filter(q => q.difficulty === state.difficultyFilter);
  }

  if (state.searchQuery) {
    const qText = state.searchQuery;
    list = list.filter(q => q._searchText && q._searchText.includes(qText));
  }

  if (state.shuffleQuestions) {
    if (!state.shuffledQuestionsList) {
      state.shuffledQuestionsList = fisherYatesShuffle(list);
    }
    list = state.shuffledQuestionsList;
  } else {
    state.shuffledQuestionsList = null;
  }

  state.filteredQuestions = list;
  if (state.currentIndex >= list.length) {
    state.currentIndex = Math.max(0, list.length - 1);
  }
}

// Quản lý cài đặt kiểu chọn đáp án ('instant' | 'confirm')
function loadSavedAnswerMode() {
  const saved = localStorage.getItem(STORAGE_KEYS.ANSWER_MODE);
  state.answerMode = saved === 'confirm' ? 'confirm' : 'instant';
}

function setAnswerMode(mode) {
  const normalized = mode === 'confirm' ? 'confirm' : 'instant';
  if (state.answerMode === normalized) {
    updateSettingsUI();
    return;
  }
  state.answerMode = normalized;
  state.pendingAnswers = {};
  try {
    localStorage.setItem(STORAGE_KEYS.ANSWER_MODE, normalized);
  } catch (e) {
    console.error('Failed to save answer mode', e);
  }
  updateSettingsUI();
  renderApp();
}

// Quản lý cài đặt ngôn ngữ đề bài song ngữ ('vi' | 'en')
function loadSavedQuestionLang() {
  const saved = localStorage.getItem(STORAGE_KEYS.QUESTION_LANG);
  state.questionLang = saved === 'en' ? 'en' : 'vi';
}

function setQuestionLang(lang) {
  const normalized = lang === 'en' ? 'en' : 'vi';
  if (state.questionLang === normalized) {
    updateSettingsUI();
    return;
  }
  state.questionLang = normalized;
  try {
    localStorage.setItem(STORAGE_KEYS.QUESTION_LANG, normalized);
  } catch (e) {
    console.error('Failed to save question language', e);
  }
  updateSettingsUI();
  renderApp();
}

function toggleSettingsPanel() {
  if (!dom.settingsPanel || !dom.settingsBtn) return;
  const willOpen = dom.settingsPanel.classList.contains('hidden');
  dom.settingsPanel.classList.toggle('hidden', !willOpen);
  dom.settingsBtn.setAttribute('aria-expanded', String(willOpen));
}

function closeSettingsPanel() {
  if (!dom.settingsPanel || !dom.settingsBtn) return;
  dom.settingsPanel.classList.add('hidden');
  dom.settingsBtn.setAttribute('aria-expanded', 'false');
}

function updateSettingsUI() {
  document.documentElement.setAttribute('data-answer-mode', state.answerMode);
  document.documentElement.setAttribute('data-question-lang', state.questionLang);
  if (dom.settingsPanel) {
    dom.settingsPanel.querySelectorAll('.answer-mode-option').forEach(btn => {
      const isMatch = btn.getAttribute('data-answer-mode') === state.answerMode;
      btn.classList.toggle('is-active', isMatch);
    });
    dom.settingsPanel.querySelectorAll('.lang-mode-option').forEach(btn => {
      const isMatch = btn.getAttribute('data-question-lang') === state.questionLang;
      btn.classList.toggle('is-active', isMatch);
    });
  }
  if (dom.settingsActiveDot) {
    const hasCustomSetting = state.answerMode !== 'instant' || state.questionLang !== 'vi';
    dom.settingsActiveDot.classList.toggle('hidden', !hasCustomSetting);
  }
  if (dom.confirmShortcutHint) {
    dom.confirmShortcutHint.classList.toggle('hidden', state.answerMode !== 'confirm');
  }
}

// Xử lý chọn đáp án trong chế độ luyện tập
function selectOption(questionId, optId, fromKeyboard = false) {
  if (state.userAnswers[questionId] !== undefined) {
    return;
  }

  if (state.answerMode === 'confirm') {
    if (!fromKeyboard) {
      const selectedText = window.getSelection ? window.getSelection().toString().trim() : '';
      if (selectedText.length > 0) {
        return;
      }
    }
    state.pendingAnswers[questionId] = optId;
    renderApp();
    return;
  }

  state.userAnswers[questionId] = optId;
  saveState();
  populateGroupFilterCounts();
  renderApp();
}

// Xác nhận chốt đáp án đang chọn tạm (chế độ 'confirm' hoặc phím Enter)
function confirmAnswer(questionId) {
  if (state.userAnswers[questionId] !== undefined) return;
  const pendingOptId = state.pendingAnswers[questionId];
  if (pendingOptId === undefined) return;

  state.userAnswers[questionId] = pendingOptId;
  delete state.pendingAnswers[questionId];
  saveState();
  populateGroupFilterCounts();
  renderApp();
}

// Cho phép làm lại câu hiện tại (phím R hoặc nút Làm lại câu này)
function retryQuestion(questionId) {
  const hasAnswered = state.userAnswers[questionId] !== undefined;
  const hasPending = state.pendingAnswers[questionId] !== undefined;
  if (!hasAnswered && !hasPending) return;
  delete state.userAnswers[questionId];
  delete state.pendingAnswers[questionId];
  saveState();
  populateGroupFilterCounts();
  renderApp();
}

function formatExplanation(text) {
  if (!text) return 'Không có giải thích chi tiết.';
  return text
    .replace(/^\s*\*\*(?:Cách giải|Giải thích chi tiết):\*\*\s*\n?/i, '')
    .replace(/^\s*-\s*/, '<br>&bull; ')
    .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/\n\s*-\s*/g, '<br>&bull; ')
    .replace(/\n/g, '<br>');
}

function renderMathInScope(rootEl) {
  if (!window.renderMathInElement || !rootEl) return;
  const targets = rootEl.querySelectorAll('.explanation-content');
  targets.forEach(el => {
    try {
      window.renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        ignoredClasses: ['katex', 'ql-formula'],
        throwOnError: false
      });
    } catch (e) {
      console.warn('KaTeX rendering error:', e);
    }
  });
}

// Làm gọn ảnh bên trong đáp án (chỉ thêm loading="lazy"; nút phóng to đặt ở cột trái dưới A/B/C/D để không che ảnh)
function extractOptionImages(htmlStr) {
  if (!htmlStr || !htmlStr.includes('<img')) return [];
  const srcs = [];
  const imgRegex = /<img[^>]*src="([^"]+)"[^>]*>/gi;
  let match;
  while ((match = imgRegex.exec(htmlStr)) !== null) {
    srcs.push(match[1]);
  }
  return srcs;
}

function enhanceOptionContentHtml(htmlStr) {
  if (!htmlStr || !htmlStr.includes('<img')) return htmlStr;
  return htmlStr.replace(/<img(?![^>]*loading=)/gi, '<img loading="lazy" ');
}

function enhanceQuestionContentHtml(htmlStr) {
  if (!htmlStr || !htmlStr.includes('<img')) return htmlStr;
  return htmlStr.replace(/<img(?![^>]*loading=)/gi, '<img loading="lazy" title="Nhấn vào ảnh để phóng to" ');
}

function renderApp() {
  renderProgress();
  renderPalette();
  if (state.viewType === 'paged') {
    renderPagedView();
  } else {
    renderListView();
  }
  renderMathInScope(dom.mainQuizContainer);
}

function renderProgress() {
  const total = state.filteredQuestions.length;
  const answered = state.filteredQuestions.filter(q => state.userAnswers[q.id] !== undefined).length;
  const percent = total > 0 ? Math.round((answered / total) * 100) : 0;

  dom.progressText.textContent = `${answered} / ${total} câu đã làm (${percent}%)`;
  dom.progressBar.style.width = `${percent}%`;

  let correct = 0;
  state.filteredQuestions.forEach(q => {
    if (state.userAnswers[q.id] === q.correctOptionId) correct++;
  });
  const score10 = total > 0 ? ((correct / total) * 10).toFixed(1) : '0.0';
  dom.scoreBadge.textContent = `Điểm: ${score10}/10 (${correct}/${total} câu đúng)`;
}

function findNextUnansweredIndex() {
  const list = state.filteredQuestions;
  const total = list.length;
  if (total === 0) return -1;

  const start = (state.currentIndex >= 0 && state.currentIndex < total) ? state.currentIndex : -1;
  for (let offset = 1; offset <= total; offset++) {
    const idx = (start + offset) % total;
    if (state.userAnswers[list[idx].id] === undefined) {
      return idx;
    }
  }
  return -1;
}

function jumpToNextUnanswered() {
  const targetIdx = findNextUnansweredIndex();
  if (targetIdx === -1) return;

  const targetQ = state.filteredQuestions[targetIdx];
  state.currentIndex = targetIdx;
  if (state.viewType === 'list') {
    const targetCard = document.getElementById(`q-card-${targetQ.id}`);
    if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } else {
    renderApp();
    scrollToQuestion();
  }
}

function updateJumpUnansweredButton() {
  if (!dom.jumpUnansweredBtn) return;
  const total = state.filteredQuestions.length;
  const unansweredCount = state.filteredQuestions.filter(q => state.userAnswers[q.id] === undefined).length;
  dom.jumpUnansweredBtn.disabled = unansweredCount === 0;

  if (dom.jumpUnansweredBtnText) {
    dom.jumpUnansweredBtnText.textContent = (total > 0 && unansweredCount === 0) ? 'Đã làm hết' : 'Câu chưa làm';
  }
  if (total === 0) {
    dom.jumpUnansweredBtn.title = 'Không có câu hỏi phù hợp';
  } else if (unansweredCount === 0) {
    dom.jumpUnansweredBtn.title = 'Bạn đã làm hết các câu trong danh sách hiện tại';
  } else {
    dom.jumpUnansweredBtn.title = `Chuyển tới câu chưa làm tiếp theo (còn ${unansweredCount} câu)`;
  }
}

function renderPalette() {
  const container = dom.paletteContainer;
  const prevScrollTop = container.scrollTop;
  container.innerHTML = '';
  updateJumpUnansweredButton();

  if (state.filteredQuestions.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-500 col-span-full text-center py-2">Không có câu hỏi phù hợp.</p>';
    return;
  }

  let activeBtn = null;

  state.filteredQuestions.forEach((q, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'palette-btn';
    btn.textContent = idx + 1;
    btn.title = `Câu ${idx + 1} (Gốc #${q.number})`;

    const isAnswered = state.userAnswers[q.id] !== undefined;
    const isFlagged = state.flaggedQuestions.has(q.id);
    const isActive = state.viewType === 'paged' && state.currentIndex === idx;

    if (isActive) {
      btn.classList.add('active');
      activeBtn = btn;
    }
    if (isFlagged) btn.classList.add('marked');

    if (isAnswered) {
      if (state.userAnswers[q.id] === q.correctOptionId) {
        btn.classList.add('correct-eval');
      } else {
        btn.classList.add('wrong-eval');
      }
    }

    btn.addEventListener('click', () => {
      state.currentIndex = idx;
      if (state.viewType === 'list') {
        const targetCard = document.getElementById(`q-card-${q.id}`);
        if (targetCard) targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        renderApp();
        scrollToQuestion();
      }
    });

    container.appendChild(btn);
  });

  // Giữ vị trí cuộn cũ rồi tự động cuộn trong bảng câu hỏi để hàng chứa câu đang xem luôn nằm trọn trong khung nhìn
  container.scrollTop = prevScrollTop;
  if (activeBtn) {
    const contRect = container.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    const margin = 6;
    if (btnRect.top < contRect.top + margin) {
      container.scrollTop += (btnRect.top - contRect.top) - margin;
    } else if (btnRect.bottom > contRect.bottom - margin) {
      container.scrollTop += (btnRect.bottom - contRect.bottom) + margin;
    }
  }
}

function renderPagedView() {
  if (state.filteredQuestions.length === 0) {
    dom.mainQuizContainer.innerHTML = `
      <div class="bg-[#f3efe1] dark:bg-[#111c33] rounded-2xl p-10 text-center border border-[#d6ceb4] dark:border-blue-900/50 shadow-sm">
        <div class="w-16 h-16 bg-blue-600/10 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-3">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        </div>
        <h3 class="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">Không tìm thấy câu hỏi phù hợp</h3>
        <p class="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto">Vui lòng điều chỉnh lại bộ lọc hoặc từ khóa tìm kiếm.</p>
        <button onclick="resetFilter()" class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition shadow-sm">
          Đặt lại bộ lọc về mặc định
        </button>
      </div>
    `;
    dom.pagedControls.classList.add('hidden');
    return;
  }

  dom.pagedControls.classList.remove('hidden');
  const q = state.filteredQuestions[state.currentIndex];
  dom.mainQuizContainer.innerHTML = createQuestionCardHtml(q, state.currentIndex);

  dom.prevBtn.disabled = state.currentIndex === 0;
  dom.nextBtn.disabled = state.currentIndex === state.filteredQuestions.length - 1;

  if (dom.flagBtn) {
    const isFlagged = state.flaggedQuestions.has(q.id);
    if (isFlagged) {
      dom.flagBtn.className = 'px-4 py-2 rounded-xl border border-blue-500 bg-blue-600/10 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 font-semibold text-sm transition flex items-center shadow-xs';
      dom.flagBtn.innerHTML = `<svg class="w-4 h-4 mr-1.5 text-blue-500 dark:text-blue-400 fill-current" fill="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg> <span id="flagBtnText">Đã đánh dấu</span>`;
    } else {
      dom.flagBtn.className = 'px-4 py-2 rounded-xl border border-[#cfc6ab] dark:border-blue-800/80 hover:bg-[#e5dfc9] dark:hover:bg-blue-900/40 font-medium text-sm transition flex items-center text-blue-800 dark:text-blue-200';
      dom.flagBtn.innerHTML = `<svg class="w-4 h-4 mr-1.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg> <span id="flagBtnText">Đánh dấu xem lại</span>`;
    }
  }
}

function renderListView() {
  if (state.filteredQuestions.length === 0) {
    dom.mainQuizContainer.innerHTML = `
      <div class="bg-[#f3efe1] dark:bg-[#111c33] rounded-2xl p-10 text-center border border-[#d6ceb4] dark:border-blue-900/50 shadow-sm">
        <p class="text-slate-600 dark:text-slate-400 text-base">Không tìm thấy câu hỏi nào phù hợp với bộ lọc!</p>
        <button onclick="resetFilter()" class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition shadow-sm">
          Đặt lại bộ lọc về mặc định
        </button>
      </div>
    `;
    return;
  }

  dom.mainQuizContainer.innerHTML = state.filteredQuestions.map((q, idx) => createQuestionCardHtml(q, idx)).join('');
}

function createQuestionCardHtml(q, displayIdx) {
  const selectedOptId = state.userAnswers[q.id];
  const isAnswered = selectedOptId !== undefined;
  const pendingOptId = !isAnswered && state.answerMode === 'confirm' ? state.pendingAnswers[q.id] : undefined;
  const hasPending = pendingOptId !== undefined;
  const isFlagged = state.flaggedQuestions.has(q.id);
  const isList = state.viewType === 'list';

  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
  const perm = getOptionsPermutation(q);

  let visualCorrectLetter = '';
  let pendingVisualLetter = '';

  const optionsHtml = perm.map((origOptIdx, visualIdx) => {
    const opt = q.options[origOptIdx];
    if (!opt) return '';
    const letter = letters[visualIdx] || opt.label || String(visualIdx + 1);
    const isThisConfirmed = isAnswered && selectedOptId === opt.id;
    const isThisPending = hasPending && pendingOptId === opt.id;
    const isThisSelected = isThisConfirmed || isThisPending;
    const isThisCorrect = opt.id === q.correctOptionId;

    if (isThisCorrect) visualCorrectLetter = letter;
    if (isThisPending) pendingVisualLetter = letter;

    let optionClass = 'option-label';
    let checkIcon = '';

    if (isAnswered) {
      if (isThisCorrect) {
        optionClass += ' correct';
        checkIcon = `<span class="option-status ml-auto text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center shrink-0 pl-2"><svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg> Đáp án đúng</span>`;
      } else if (isThisConfirmed) {
        optionClass += ' incorrect';
        checkIcon = `<span class="option-status ml-auto text-rose-600 dark:text-rose-400 font-bold text-xs flex items-center shrink-0 pl-2"><svg class="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"/></svg> Lựa chọn của bạn</span>`;
      }
    } else if (isThisPending) {
      optionClass += ' selected';
      checkIcon = `<span class="option-status ml-auto text-blue-600 dark:text-blue-400 font-semibold text-xs flex items-center shrink-0 pl-2">Đang chọn</span>`;
    }

    const disabledAttr = isAnswered ? 'style="cursor: default;"' : '';
    const optHtml = enhanceOptionContentHtml(opt.content);
    const optImgSrcs = extractOptionImages(opt.content);
    const zoomButtonsHtml = optImgSrcs.map((src, imgIdx) => `
      <button
        type="button"
        class="img-zoom-btn"
        data-img-src="${src}"
        onclick="event.stopPropagation(); openLightbox(this.getAttribute('data-img-src'))"
        title="Phóng to ảnh${optImgSrcs.length > 1 ? ` #${imgIdx + 1}` : ''}"
        aria-label="Phóng to ảnh đáp án ${letter}"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7"/>
        </svg>
      </button>
    `).join('');

    return `
      <div class="${optionClass} mb-2.5" ${disabledAttr} onclick="selectOption('${q.id}', '${opt.id}')">
        <div class="option-left-col flex flex-col items-center gap-1.5 mr-3 shrink-0">
          <div class="option-letter w-7 h-7 rounded-full border flex items-center justify-center font-bold text-xs ${isThisSelected ? 'bg-blue-600 text-white border-blue-600' : 'bg-blue-600/10 dark:bg-blue-950/60 border-blue-600/25 dark:border-blue-800 text-blue-800 dark:text-blue-200'}">
            ${letter}
          </div>
          ${zoomButtonsHtml}
        </div>
        <div class="option-text flex-1 text-slate-800 dark:text-slate-200 text-sm md:text-base leading-relaxed">
          ${optHtml}
        </div>
        ${checkIcon}
      </div>
    `;
  }).join('');

  let confirmActionHtml = '';
  if (!isAnswered && state.answerMode === 'confirm') {
    confirmActionHtml = `
      <div class="mt-4 pt-3 border-t border-[#dcd5bf] dark:border-blue-900/50 flex flex-wrap items-center justify-between gap-3">
        <span class="text-xs text-slate-600 dark:text-slate-400">
          ${hasPending
            ? `Bạn đang chọn đáp án <strong class="text-blue-700 dark:text-blue-300">${pendingVisualLetter}</strong> — có thể đổi đáp án khác trước khi chốt.`
            : 'Chọn một đáp án ở trên, sau đó nhấn Xác nhận để kiểm tra.'}
        </span>
        <button
          type="button"
          onclick="confirmAnswer('${q.id}')"
          ${hasPending ? '' : 'disabled'}
          class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition flex items-center gap-2 shadow-sm shadow-blue-600/20 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M5 13l4 4L19 7"/></svg>
          <span>Xác nhận đáp án</span>
          ${!isList ? '<kbd class="kbd-on-primary">Enter</kbd>' : ''}
        </button>
      </div>
    `;
  }

  let explanationHtml = '';
  if (isAnswered) {
    const isCorrect = selectedOptId === q.correctOptionId;
    const formattedExpl = formatExplanation(q.explanation);

    explanationHtml = `
      <div class="mt-4 p-4 rounded-xl border ${isCorrect ? 'bg-emerald-600/10 dark:bg-emerald-950/30 border-emerald-600/30 dark:border-emerald-800 text-emerald-950 dark:text-emerald-200' : 'bg-rose-600/10 dark:bg-rose-950/30 border-rose-600/30 dark:border-rose-800 text-rose-950 dark:text-rose-200'} fade-in">
        <div class="flex flex-wrap items-center justify-between gap-2 font-bold mb-1.5">
          <div class="flex items-center flex-wrap gap-2">
            <span class="inline-flex items-center">
              ${isCorrect
                ? '<svg class="w-5 h-5 text-emerald-600 dark:text-emerald-400 mr-1.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg> Chính xác!'
                : '<svg class="w-5 h-5 text-rose-600 dark:text-rose-400 mr-1.5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg> Chưa chính xác!'
              }
            </span>
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200">
              Đáp án đúng: ${visualCorrectLetter}
            </span>
          </div>
          <button type="button" onclick="retryQuestion('${q.id}')" class="inline-flex items-center text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold">
            <svg class="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg> Làm lại câu này
          </button>
        </div>
        <div class="explanation-content text-sm leading-relaxed mt-2">
          <strong class="font-semibold">Giải thích chi tiết:</strong> ${formattedExpl}
        </div>
      </div>
    `;
  }

  const chapterBadge = getChapterBadge(q);
  const diffBadge = getDifficultyBadge(q.difficulty);
  const displayRawContent = q.isBilingual
    ? (state.questionLang === 'en' ? q.contentEn : q.contentVi)
    : q.content;
  const contentHtml = enhanceQuestionContentHtml(displayRawContent);
  const showOrigNumber = (displayIdx + 1) !== q.number;

  return `
    <div id="q-card-${q.id}" class="bg-[#f3efe1] dark:bg-[#111c33] rounded-2xl p-5 md:p-7 border border-[#d6ceb4] dark:border-blue-900/50 shadow-sm mb-6 fade-in">
      <div class="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[#dcd5bf] dark:border-blue-900/50">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold text-sm shadow-xs shadow-blue-600/20">Câu ${displayIdx + 1}</span>
          ${showOrigNumber ? `<span class="px-2 py-1 text-xs font-mono font-semibold rounded-md bg-[#e4dec9] dark:bg-blue-950/80 text-slate-600 dark:text-slate-300 border border-[#cfc6ab] dark:border-blue-800/60" title="Số thứ tự gốc trong ngân hàng 567 câu">#${q.number}</span>` : ''}
          ${chapterBadge}
          ${diffBadge}
          ${q.isFeatured ? '<span class="px-2 py-1 text-xs font-semibold rounded-md bg-blue-600/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200 border border-blue-500/30" title="Câu hỏi đặc trưng trong bộ tinh gọn 124 câu">⭐ Đặc trưng</span>' : ''}
        </div>
        ${isList ? `
          <button type="button" onclick="toggleQuestionFlag('${q.id}')" class="text-xs font-semibold flex items-center px-2.5 py-1 rounded-md border transition shrink-0 ${isFlagged ? 'border-blue-500 bg-blue-600/10 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200' : 'border-[#cfc6ab] dark:border-blue-800/70 text-blue-700/80 dark:text-blue-300/80 hover:bg-[#e5dfc9] dark:hover:bg-blue-900/30'}">
            <svg class="w-3.5 h-3.5 mr-1 ${isFlagged ? 'text-blue-500 dark:text-blue-400 fill-current' : 'text-blue-400'}" fill="${isFlagged ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
            ${isFlagged ? 'Đã lưu' : 'Đánh dấu'}
          </button>
        ` : ''}
      </div>

      <!-- Nội dung câu hỏi -->
      <div class="question-content text-base md:text-lg font-semibold text-slate-900 dark:text-white mb-5 leading-snug">
        ${contentHtml}
      </div>

      <!-- Danh sách đáp án -->
      <div class="options-container space-y-1">
        ${optionsHtml}
      </div>

      <!-- Nút xác nhận (chế độ chọn trước, xác nhận sau) -->
      ${confirmActionHtml}

      <!-- Giải thích chi tiết -->
      ${explanationHtml}
    </div>
  `;
}

function toggleQuestionFlag(id) {
  if (state.flaggedQuestions.has(id)) {
    state.flaggedQuestions.delete(id);
  } else {
    state.flaggedQuestions.add(id);
  }
  saveState();
  populateGroupFilterCounts();
  renderApp();
}

function resetFilter() {
  dom.groupSelect.value = 'all';
  state.groupFilter = 'all';
  state.chapterFilter = 'all';
  state.difficultyFilter = 'all';
  dom.searchInput.value = '';
  state.searchQuery = '';
  state.currentIndex = 0;
  state.shuffledQuestionsList = null;
  updateSearchControls();
  populateGroupFilterCounts();
  populateChapterFilter();
  populateDifficultyFilter();
  applyFilters();
  renderApp();
}
