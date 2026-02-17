// ─── Config ──────────────────────────────────────────────
// Days of the week starting from Sunday (JS getDay() order)
const SCHEDULE = [
    { day: 'Sun', task: 'Web Development', type: 'dev' },
    { day: 'Mon', task: 'Web Development', type: 'dev' },
    { day: 'Tue', task: 'Web Development', type: 'dev' },
    { day: 'Wed', task: 'Web Development', type: 'dev' },
    { day: 'Thu', task: 'Web Development', type: 'dev' },
    { day: 'Fri', task: 'Problem Solving', type: 'ps' },
    { day: 'Sat', task: 'Problem Solving', type: 'ps' },
];

const STORAGE_KEY = 'weeklyCheckin';

// ─── Helpers ─────────────────────────────────────────────

// Get the Sunday 00:00 of the current week
function getWeekStart() {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    d.setDate(d.getDate() - d.getDay()); // rewind to Sunday
    return d.getTime();
}

// Format a date like "Feb 17"
function fmtShort(date) {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Load saved state (or reset if it's a new week)
function loadState() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
        const state = JSON.parse(raw);
        if (state.weekStart === getWeekStart()) {
            return state;
        }
    }
    // New week → fresh state
    return {
        weekStart: getWeekStart(),
        checked: [false, false, false, false, false, false, false],
    };
}

function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ─── Render ──────────────────────────────────────────────

function render() {
    const state = loadState();
    const today = new Date().getDay(); // 0 = Sunday
    const weekStartDate = new Date(state.weekStart);

    // Week range label
    const weekEndDate = new Date(state.weekStart);
    weekEndDate.setDate(weekEndDate.getDate() + 6);
    document.getElementById('weekRange').textContent =
        `${fmtShort(weekStartDate)} – ${fmtShort(weekEndDate)}`;

    // Today banner
    const todayInfo = SCHEDULE[today];
    const bannerEl = document.getElementById('todayBanner');
    const highlightClass = todayInfo.type === 'dev' ? 'highlight-dev' : 'highlight-ps';
    bannerEl.innerHTML = `Today is <strong>${todayInfo.day}</strong> — <span class="${highlightClass}">${todayInfo.task}</span>`;

    // Build day cards
    const grid = document.getElementById('weekGrid');
    grid.innerHTML = '';

    SCHEDULE.forEach((info, i) => {
        const card = document.createElement('div');
        const isToday = i === today;
        const isChecked = state.checked[i];
        const isPast = i < today;

        card.className = 'day-card'
            + (isToday ? ' today' : '')
            + (isChecked ? ' checked' : '')
            + (info.type === 'ps' ? ' ps' : '');

        // Date for this day
        const dayDate = new Date(state.weekStart);
        dayDate.setDate(dayDate.getDate() + i);

        card.innerHTML = `
      <div class="day-name">${info.day}</div>
      <div class="day-task ${info.type}">${info.task}</div>
      <div class="check-circle">
        <svg viewBox="0 0 24 24" fill="none" stroke="#0f0f13" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
      <div class="day-date">${fmtShort(dayDate)}</div>
    `;

        card.addEventListener('click', () => toggleDay(i, card));
        grid.appendChild(card);
    });

    // Streak / progress
    const checkedCount = state.checked.filter(Boolean).length;
    const streakEl = document.getElementById('streakInfo');
    streakEl.innerHTML = `<strong>${checkedCount}</strong> / 7 days checked in this week`;
}

function toggleDay(index, cardEl) {
    const state = loadState();
    state.checked[index] = !state.checked[index];
    saveState(state);

    // Quick pop animation
    cardEl.classList.add('pop');
    setTimeout(() => cardEl.classList.remove('pop'), 300);

    render();
}

// ─── Auto-reset at midnight Sunday ──────────────────────
function scheduleReset() {
    const now = new Date();
    // Next Sunday 00:00
    const next = new Date(now);
    next.setDate(next.getDate() + (7 - next.getDay()) % 7);
    if (next.getDay() === now.getDay() && now.getHours() === 0 && now.getMinutes() === 0) {
        // It's exactly Sunday midnight now, reset immediately
        render();
    }
    next.setHours(0, 0, 0, 0);

    let ms = next.getTime() - now.getTime();
    if (ms <= 0) ms += 7 * 24 * 60 * 60 * 1000; // next week

    setTimeout(() => {
        render();          // re-render will auto-detect the new week
        scheduleReset();   // schedule the next one
    }, ms);
}

// ─── Init ────────────────────────────────────────────────
render();
scheduleReset();
