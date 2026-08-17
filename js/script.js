/**
 * ============================================================================
 * MYDAILY – YOUR EVERYDAY WELLNESS COMPANION
 * JavaScript Core Architecture - Gamified & Dynamic Interactive Dark Engine
 * ============================================================================
 */

// ==========================================
// 1. MOTIVATIONAL QUOTES & INITIAL DEFAULT STATE
// ==========================================
const DEFAULT_MOTIVATIONAL_QUOTES = [
  "Small steps every day create big changes. 🌿",
  "Your health is an investment, not an expense. ✨",
  "Consistency is what transforms average into excellence. 💫",
  "Nourish your body, clear your mind, rest your soul. 🧘",
  "Hydrated body, clear mind, unstoppable energy. 💧",
  "Each morning brings a fresh start to build great habits. 🌅",
  "Listen to your body, give it water, movement, and rest. 🏃",
  "Self-care is how you take your power back. 🌸",
  "Every small win builds momentum. Keep shining! ⭐"
];

const DEFAULT_STATE = {
  theme: "dark",
  user: {
    name: "Anbupriya",
    avatar: "🌿",
    streak: 7,
    xp: 350,
    level: 3
  },
  hydration: {
    current: 5,
    target: 8,
    drops: [true, true, true, true, true, false, false, false]
  },
  sleep: {
    hours: 7,
    minutes: 20,
    target: 8,
    quality: "Good"
  },
  exercise: {
    minutes: 25,
    target: 30,
    calories: 180
  },
  meals: {
    breakfast: true,
    lunch: true,
    snack: false,
    dinner: false
  },
  mood: {
    selected: "Happy",
    message: "Keep that positive energy going! ✨"
  },
  routines: [
    { id: 1, time: "06:00 AM", title: "Wake Up 🌅", category: "Morning", completed: true },
    { id: 2, time: "06:15 AM", title: "Drink Water 💧", category: "Hydration", completed: true },
    { id: 3, time: "06:30 AM", title: "Stretching 🧘", category: "Fitness", completed: true },
    { id: 4, time: "07:00 AM", title: "Breakfast 🥗", category: "Food", completed: true },
    { id: 5, time: "09:00 AM", title: "Study / Work 💻", category: "Work", completed: true },
    { id: 6, time: "01:00 PM", title: "Lunch 🍱", category: "Food", completed: true },
    { id: 7, time: "05:00 PM", title: "Walking / Exercise 🏃", category: "Fitness", completed: false },
    { id: 8, time: "07:30 PM", title: "Dinner 🍲", category: "Food", completed: false },
    { id: 9, time: "09:30 PM", title: "Relax / Reading 📖", category: "Relaxation", completed: false },
    { id: 10, time: "10:30 PM", title: "Sleep 😴", category: "Sleep", completed: false }
  ],
  habits: [
    { id: 'h1', title: "Drink Water", desc: "8 glasses a day", icon: "💧", completed: true },
    { id: 'h2', title: "Eat Fruits", desc: "2 portions daily", icon: "🥗", completed: true },
    { id: 'h3', title: "Walk 5,000 Steps", desc: "Keep moving daily", icon: "🚶", completed: false },
    { id: 'h4', title: "Meditation", desc: "10 mins mindfulness", icon: "🧘", completed: true },
    { id: 'h5', title: "Reduce Screen Time", desc: "< 2 hrs non-work", icon: "📵", completed: false },
    { id: 'h6', title: "Read 20 Minutes", desc: "Daily reading habit", icon: "📖", completed: true },
    { id: 'h7', title: "Sleep on Time", desc: "In bed by 10:30 PM", icon: "😴", completed: false },
    { id: 'h8', title: "Skincare", desc: "Morning & evening", icon: "🧴", completed: true }
  ],
  weekly: {
    Mon: 80, Tue: 65, Wed: 90, Thu: 75, Fri: 82, Sat: 95, Sun: 70
  },
  quoteIndex: 0,
  activeCategory: "All",
  habitSearch: ""
};

// ==========================================
// 2. GLOBAL APP STATE & AUDIO SYNTHESIZER
// ==========================================
let state = loadState();
let timerInterval = null;
let timerSeconds = 0;
let totalTimerSeconds = 0;
let isTimerRunning = false;
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playPopSound(freq = 520, type = 'sine') {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  } catch (e) {}
}

function playSuccessSound() {
  const notes = [523.25, 659.25, 783.99, 1046.50];
  notes.forEach((freq, idx) => {
    setTimeout(() => playPopSound(freq, 'triangle'), idx * 75);
  });
}

function playSplashSound() {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {}
}

function playLevelUpSound() {
  const notes = [440, 554.37, 659.25, 880, 1108.73];
  notes.forEach((freq, idx) => {
    setTimeout(() => playPopSound(freq, 'triangle'), idx * 90);
  });
}

// ==========================================
// 3. LOCALSTORAGE ENGINE
// ==========================================
function loadState() {
  const saved = localStorage.getItem("MyDaily_State");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return { ...DEFAULT_STATE, ...parsed, theme: "dark" };
    } catch (e) {
      console.error("Error loading state:", e);
    }
  }
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveState() {
  localStorage.setItem("MyDaily_State", JSON.stringify(state));
  updateUI();
}

// ==========================================
// 4. GAMIFICATION & XP LEVEL SYSTEM
// ==========================================
function addXP(amount, targetElement = null) {
  if (!state.user.xp) state.user.xp = 0;
  if (!state.user.level) state.user.level = 1;

  state.user.xp += amount;
  
  createXPFloatParticle(amount, targetElement);

  const requiredXP = state.user.level * 100;
  if (state.user.xp >= requiredXP) {
    state.user.level += 1;
    triggerConfettiCelebration();
    playLevelUpSound();
    showToast(`LEVEL UP! Reached Level ${state.user.level}! ⭐`, '🎉');
  } else {
    playSuccessSound();
  }

  saveState();
}

function createXPFloatParticle(amount, targetElement) {
  const particle = document.createElement("div");
  particle.className = "xp-float-particle";
  particle.textContent = `+${amount} XP`;

  let x = window.innerWidth / 2 - 40;
  let y = window.innerHeight / 2 - 20;

  if (targetElement && targetElement.getBoundingClientRect) {
    const rect = targetElement.getBoundingClientRect();
    x = rect.left + rect.width / 2 - 20;
    y = rect.top - 10;
  }

  particle.style.left = `${x}px`;
  particle.style.top = `${y}px`;

  document.body.appendChild(particle);
  setTimeout(() => particle.remove(), 1200);
}

function updateXPDisplay() {
  const levelEl = document.getElementById("header-user-level");
  const xpEl = document.getElementById("header-user-xp");
  const barEl = document.getElementById("header-xp-bar");

  const lvl = state.user.level || 1;
  const xp = state.user.xp || 0;
  const targetXP = lvl * 100;
  const pct = Math.min(Math.round((xp / targetXP) * 100), 100);

  if (levelEl) levelEl.textContent = `Lvl ${lvl}`;
  if (xpEl) xpEl.textContent = `${xp}/${targetXP} XP`;
  if (barEl) barEl.style.width = `${pct}%`;
}

// ==========================================
// 5. DOM INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  initHeaderDate();
  initNavLinks();
  initEventListeners();
  updateUI();
  initConfettiCanvas();
});

function initHeaderDate() {
  const dateEl = document.getElementById("header-date");
  if (dateEl) {
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    const today = new Date();
    dateEl.textContent = today.toLocaleDateString('en-US', options);
  }
}

function initNavLinks() {
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-link");
  navLinks.forEach(link => {
    const href = link.getAttribute("href");
    if (href === currentPath || (currentPath === "" && href === "index.html")) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  const menuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-drawer");
  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener("click", () => {
      mobileDrawer.classList.toggle("hidden");
      playPopSound(440);
    });
  }
}

// ==========================================
// 6. REACTIVE UI RENDERING SYSTEM
// ==========================================
function updateUI() {
  updateXPDisplay();
  updateDailyOverview();
  renderRoutines();
  renderHabits();
  renderHydration();
  renderExercise();
  renderMeals();
  renderSleep();
  renderMood();
  updateHealthScore();
  renderWeeklyChart();
  updateBadges();
  updateQuoteDisplay();
}

function updateDailyOverview() {
  // Water
  const waterVal = document.getElementById("overview-water-val");
  const waterBar = document.getElementById("overview-water-bar");
  const waterPct = document.getElementById("overview-water-pct");
  if (waterVal && waterBar && waterPct) {
    const pct = Math.round((state.hydration.current / state.hydration.target) * 100);
    waterVal.textContent = `${state.hydration.current} / ${state.hydration.target} glasses`;
    waterBar.style.width = `${Math.min(pct, 100)}%`;
    waterPct.textContent = `${pct}%`;
  }

  // Sleep
  const sleepVal = document.getElementById("overview-sleep-val");
  const sleepBar = document.getElementById("overview-sleep-bar");
  const sleepPct = document.getElementById("overview-sleep-pct");
  if (sleepVal && sleepBar && sleepPct) {
    const totalMins = state.sleep.hours * 60 + state.sleep.minutes;
    const targetMins = state.sleep.target * 60;
    const pct = Math.round((totalMins / targetMins) * 100);
    sleepVal.textContent = `${state.sleep.hours}h ${state.sleep.minutes}m`;
    sleepBar.style.width = `${Math.min(pct, 100)}%`;
    sleepPct.textContent = `${pct}%`;
  }

  // Exercise
  const exVal = document.getElementById("overview-ex-val");
  const exBar = document.getElementById("overview-ex-bar");
  const exPct = document.getElementById("overview-ex-pct");
  if (exVal && exBar && exPct) {
    const pct = Math.round((state.exercise.minutes / state.exercise.target) * 100);
    exVal.textContent = `${state.exercise.minutes} min`;
    exBar.style.width = `${Math.min(pct, 100)}%`;
    exPct.textContent = `${pct}%`;
  }

  // Meals
  const mealVal = document.getElementById("overview-meals-val");
  const mealBar = document.getElementById("overview-meals-bar");
  const mealPct = document.getElementById("overview-meals-pct");
  if (mealVal && mealBar && mealPct) {
    const completedCount = Object.values(state.meals).filter(Boolean).length;
    const totalCount = 4;
    const pct = Math.round((completedCount / totalCount) * 100);
    mealVal.textContent = `${completedCount} / ${totalCount} logged`;
    mealBar.style.width = `${Math.min(pct, 100)}%`;
    mealPct.textContent = `${pct}%`;
  }
}

// ==========================================
// 7. ROUTINE TIMELINE WITH CATEGORY FILTER
// ==========================================
function renderRoutines() {
  const container = document.getElementById("routine-timeline-container");
  const pctEl = document.getElementById("routine-progress-pct");
  const barEl = document.getElementById("routine-progress-bar");
  if (!container) return;

  container.innerHTML = "";
  let completed = 0;
  const activeCat = state.activeCategory || "All";

  const filteredRoutines = state.routines.filter(item => {
    if (activeCat === "All") return true;
    return item.category === activeCat;
  });

  state.routines.forEach(item => { if (item.completed) completed++; });

  if (filteredRoutines.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8 text-gray-400">
        <span class="text-3xl">📌</span>
        <p class="mt-2 font-medium">No routine tasks found for "${activeCat}".</p>
      </div>
    `;
  } else {
    filteredRoutines.forEach(item => {
      const itemEl = document.createElement("div");
      itemEl.className = `timeline-item flex items-center justify-between p-4 mb-3 wellness-card transition-all ${item.completed ? 'completed opacity-80' : ''}`;
      itemEl.innerHTML = `
        <div class="flex items-center gap-4">
          <div class="timeline-dot"></div>
          <div>
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full ${getCategoryBadgeClass(item.category)}">${item.category}</span>
            <h4 class="font-semibold text-gray-100 mt-1 ${item.completed ? 'line-through text-gray-400' : ''}">${item.title}</h4>
            <p class="text-xs text-gray-400">🕒 ${item.time}</p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <div class="custom-checkbox ${item.completed ? 'checked' : ''}" onclick="toggleRoutine(${item.id}, event)">
            ${item.completed ? '✓' : ''}
          </div>
          <button onclick="deleteRoutine(${item.id})" class="text-gray-500 hover:text-red-400 text-sm p-1" title="Delete">🗑️</button>
        </div>
      `;
      container.appendChild(itemEl);
    });
  }

  const total = state.routines.length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  if (pctEl) pctEl.textContent = `${pct}% Completed`;
  if (barEl) barEl.style.width = `${pct}%`;

  updateCategoryFilterPills();
}

function updateCategoryFilterPills() {
  const pills = document.querySelectorAll(".routine-filter-pill");
  const current = state.activeCategory || "All";
  pills.forEach(p => {
    const cat = p.getAttribute("data-category");
    if (cat === current) p.classList.add("active");
    else p.classList.remove("active");
  });
}

function filterRoutinesCategory(cat) {
  state.activeCategory = cat;
  playPopSound(500);
  saveState();
}

function getCategoryBadgeClass(category) {
  switch (category) {
    case 'Morning': return 'bg-amber-500/20 text-amber-300 border border-amber-500/30';
    case 'Hydration': return 'bg-sky-500/20 text-sky-300 border border-sky-500/30';
    case 'Fitness': return 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
    case 'Food': return 'bg-orange-500/20 text-orange-300 border border-orange-500/30';
    case 'Work': return 'bg-purple-500/20 text-purple-300 border border-purple-500/30';
    case 'Relaxation': return 'bg-pink-500/20 text-pink-300 border border-pink-500/30';
    default: return 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30';
  }
}

function toggleRoutine(id, event) {
  const item = state.routines.find(r => r.id === id);
  if (item) {
    item.completed = !item.completed;
    if (item.completed) {
      addXP(25, event ? event.target : null);
      showToast(`Completed: ${item.title}`, '🎉');
    } else {
      playPopSound(350);
      saveState();
    }
  }
}

function deleteRoutine(id) {
  state.routines = state.routines.filter(r => r.id !== id);
  saveState();
  playPopSound(300);
  showToast("Routine task removed", "🗑️");
}

// ==========================================
// 8. HABITS GRID WITH SEARCH & ADD HABIT
// ==========================================
function renderHabits() {
  const container = document.getElementById("habits-grid");
  if (!container) return;

  container.innerHTML = "";
  const query = (state.habitSearch || "").toLowerCase();

  const filteredHabits = state.habits.filter(h => 
    h.title.toLowerCase().includes(query) || h.desc.toLowerCase().includes(query)
  );

  if (filteredHabits.length === 0) {
    container.innerHTML = `
      <div class="col-span-full text-center py-8 text-gray-400">
        <span class="text-3xl">🔍</span>
        <p class="mt-2 font-medium">No habits matching "${query}".</p>
      </div>
    `;
    return;
  }

  filteredHabits.forEach(h => {
    const card = document.createElement("div");
    card.className = `wellness-card p-5 flex flex-col justify-between transition-all ${h.completed ? 'bg-emerald-950/40 border-emerald-500/60 shadow-md' : ''}`;
    card.innerHTML = `
      <div class="flex items-start justify-between">
        <div class="text-3xl">${h.icon}</div>
        <div class="flex items-center gap-2">
          <div class="custom-checkbox ${h.completed ? 'checked' : ''}" onclick="toggleHabit('${h.id}', event)">
            ${h.completed ? '✓' : ''}
          </div>
          <button onclick="deleteHabit('${h.id}')" class="text-gray-500 hover:text-red-400 text-xs ml-1" title="Delete">🗑️</button>
        </div>
      </div>
      <div class="mt-4" onclick="toggleHabit('${h.id}', event)" style="cursor: pointer;">
        <h4 class="font-bold text-gray-100">${h.title}</h4>
        <p class="text-xs text-gray-400 mt-1">${h.desc}</p>
      </div>
      <div class="mt-4 flex items-center justify-between border-t border-gray-700/50 pt-3">
        <span class="text-xs font-semibold ${h.completed ? 'text-emerald-400' : 'text-gray-400'}">
          ${h.completed ? 'Completed ✓ (+30 XP)' : 'Tap to Complete'}
        </span>
        <div class="w-16 h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <div class="h-full bg-emerald-500 transition-all" style="width: ${h.completed ? '100%' : '0%'}"></div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function handleHabitSearchInput(query) {
  state.habitSearch = query;
  renderHabits();
}

function toggleHabit(id, event) {
  const h = state.habits.find(item => item.id === id);
  if (h) {
    h.completed = !h.completed;
    if (h.completed) {
      addXP(30, event ? event.currentTarget : null);
      showToast(`Completed habit: ${h.title}`, '🌟');
      if (state.habits.every(habit => habit.completed)) {
        triggerConfettiCelebration();
        playSuccessSound();
      }
    } else {
      playPopSound(380);
      saveState();
    }
  }
}

function deleteHabit(id) {
  state.habits = state.habits.filter(h => h.id !== id);
  saveState();
  playPopSound(300);
  showToast("Habit deleted", "🗑️");
}

// ==========================================
// 9. HYDRATION WATER TRACKER & PRESETS
// ==========================================
function renderHydration() {
  const counterEl = document.getElementById("hydration-counter");
  const container = document.getElementById("hydration-drops-container");
  const msgEl = document.getElementById("hydration-message");
  const barEl = document.getElementById("hydration-bar");

  if (counterEl) counterEl.textContent = `${state.hydration.current} / ${state.hydration.target} glasses`;

  const pct = Math.round((state.hydration.current / state.hydration.target) * 100);
  if (barEl) barEl.style.width = `${Math.min(pct, 100)}%`;

  if (container) {
    container.innerHTML = "";
    for (let i = 0; i < state.hydration.target; i++) {
      const isFilled = i < state.hydration.current;
      const btn = document.createElement("button");
      btn.className = `water-drop-btn ${isFilled ? 'filled' : ''}`;
      btn.onclick = (e) => toggleWaterDrop(i, e);
      btn.innerHTML = `<span class="drop-inner">${isFilled ? '💧' : (i + 1)}</span>`;
      container.appendChild(btn);
    }
  }

  if (msgEl) {
    if (state.hydration.current === 0) msgEl.textContent = "Start your day with a fresh glass of water! 💧";
    else if (state.hydration.current < 4) msgEl.textContent = "Great start! Keep sipping! 💧";
    else if (state.hydration.current < 7) msgEl.textContent = "Halfway there! Stay energized! 🌊";
    else if (state.hydration.current === 8) msgEl.textContent = "Daily hydration goal completed! 🎉";
    else msgEl.textContent = "Hydration goal exceeded! Champion effort! 🌊";
  }
}

function toggleWaterDrop(index, event) {
  if (index < state.hydration.current) {
    state.hydration.current = index;
    playPopSound(350);
    saveState();
  } else {
    state.hydration.current = index + 1;
    playSplashSound();
    addXP(15, event ? event.target : null);
    showToast("Water glass logged (+15 XP)! 💧", "💧");
    if (state.hydration.current >= state.hydration.target) {
      triggerConfettiCelebration();
    }
  }
}

function addWaterPreset(glasses, event) {
  state.hydration.current += glasses;
  playSplashSound();
  addXP(glasses * 15, event ? event.target : null);
  showToast(`Added ${glasses} glass(es) of water! 💧`, "💧");
}

function resetWater() {
  state.hydration.current = 0;
  saveState();
  playPopSound(300);
  showToast("Hydration tracker reset", "🔄");
}

// ==========================================
// 10. EXERCISE & LIVE WORKOUT COUNTDOWN TIMER
// ==========================================
function renderExercise() {
  const minEl = document.getElementById("exercise-min-val");
  const calEl = document.getElementById("exercise-cal-val");
  if (minEl) minEl.textContent = `${state.exercise.minutes} mins`;
  if (calEl) calEl.textContent = `${state.exercise.calories} kcal`;
}

function selectExercise(name, durationMinutes, calories) {
  startWorkoutTimerModal(name, durationMinutes, calories);
}

function startWorkoutTimerModal(name, durationMinutes, calories) {
  const modal = document.getElementById("modal-exercise-timer");
  if (!modal) return;

  const titleEl = document.getElementById("timer-exercise-title");
  const displayEl = document.getElementById("timer-display");
  if (titleEl) titleEl.textContent = `Active Workout: ${name}`;

  totalTimerSeconds = durationMinutes * 60;
  timerSeconds = totalTimerSeconds;

  updateTimerDisplay(displayEl);
  updateTimerCircleProgress();

  openModal("modal-exercise-timer");
  playPopSound(480);
}

function updateTimerDisplay(displayEl) {
  if (!displayEl) displayEl = document.getElementById("timer-display");
  if (!displayEl) return;

  const m = Math.floor(timerSeconds / 60);
  const s = timerSeconds % 60;
  displayEl.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateTimerCircleProgress() {
  const circleEl = document.getElementById("timer-circle-ring");
  if (!circleEl) return;

  const radius = 100;
  const circumference = 2 * Math.PI * radius;
  const pct = totalTimerSeconds > 0 ? (totalTimerSeconds - timerSeconds) / totalTimerSeconds : 0;
  const offset = circumference - pct * circumference;
  circleEl.style.strokeDasharray = `${circumference}`;
  circleEl.style.strokeDashoffset = `${offset}`;
}

function startTimer() {
  if (isTimerRunning) return;
  isTimerRunning = true;
  playPopSound(600);
  const btn = document.getElementById("btn-timer-start-pause");
  if (btn) btn.textContent = "⏸️ Pause";

  timerInterval = setInterval(() => {
    if (timerSeconds > 0) {
      timerSeconds--;
      updateTimerDisplay();
      updateTimerCircleProgress();
    } else {
      pauseTimer();
      showToast("Workout Completed! Phenomenal effort! 🏃", "🏆");
      finishWorkout(Math.round(totalTimerSeconds / 60), Math.round(totalTimerSeconds / 60 * 6.5));
    }
  }, 1000);
}

function pauseTimer() {
  isTimerRunning = false;
  clearInterval(timerInterval);
  const btn = document.getElementById("btn-timer-start-pause");
  if (btn) btn.textContent = "▶️ Resume";
  playPopSound(400);
}

function toggleTimerStartPause() {
  if (isTimerRunning) pauseTimer();
  else startTimer();
}

function resetTimer() {
  pauseTimer();
  timerSeconds = totalTimerSeconds;
  updateTimerDisplay();
  updateTimerCircleProgress();
  const btn = document.getElementById("btn-timer-start-pause");
  if (btn) btn.textContent = "▶️ Start Workout";
  playPopSound(350);
}

function finishWorkout(addedMins = 20, addedCals = 130) {
  pauseTimer();
  closeModal("modal-exercise-timer");
  state.exercise.minutes += addedMins;
  state.exercise.calories += addedCals;
  addXP(50);
  triggerConfettiCelebration();
  showToast(`Added ${addedMins} mins workout & burned ${addedCals} kcal (+50 XP)! 🔥`, '🔥');
}

// ==========================================
// 11. MEALS & SLEEP TRACKER
// ==========================================
function renderMeals() {
  const keys = ['breakfast', 'lunch', 'snack', 'dinner'];
  keys.forEach(k => {
    const el = document.getElementById(`meal-check-${k}`);
    if (el) {
      if (state.meals[k]) el.classList.add('checked');
      else el.classList.remove('checked');
      el.innerHTML = state.meals[k] ? '✓' : '';
    }
  });
}

function toggleMeal(mealKey, event) {
  state.meals[mealKey] = !state.meals[mealKey];
  if (state.meals[mealKey]) {
    addXP(20, event ? event.currentTarget : null);
    showToast(`Logged ${mealKey} (+20 XP)! 🥗`, '🍽️');
  } else {
    playPopSound(350);
    saveState();
  }
}

function renderSleep() {
  const hoursEl = document.getElementById("sleep-display-val");
  const qualityPills = document.querySelectorAll(".sleep-quality-pill");

  if (hoursEl) hoursEl.textContent = `${state.sleep.hours}h ${state.sleep.minutes}m`;

  qualityPills.forEach(pill => {
    const val = pill.getAttribute("data-quality");
    if (val === state.sleep.quality) {
      pill.classList.add("bg-purple-600", "text-white");
      pill.classList.remove("bg-purple-500/20", "text-purple-300");
    } else {
      pill.classList.remove("bg-purple-600", "text-white");
      pill.classList.add("bg-purple-500/20", "text-purple-300");
    }
  });
}

function selectSleepQuality(quality, event) {
  state.sleep.quality = quality;
  addXP(15, event ? event.currentTarget : null);
  showToast(`Sleep quality updated to ${quality} (+15 XP)! 😴`, '🌙');
}

// ==========================================
// 12. MOOD SELECTION & REFLECTION
// ==========================================
function renderMood() {
  const cards = document.querySelectorAll(".mood-card");
  const msgEl = document.getElementById("mood-recommendation-msg");

  cards.forEach(card => {
    const moodVal = card.getAttribute("data-mood");
    if (moodVal === state.mood.selected) {
      card.classList.add("selected");
    } else {
      card.classList.remove("selected");
    }
  });

  if (msgEl) msgEl.textContent = state.mood.message;
}

function selectMood(mood, message, event) {
  state.mood.selected = mood;
  state.mood.message = message;
  addXP(15, event ? event.currentTarget : null);
  showToast(`Mood recorded: ${mood} 😊`, '💛');
}

// ==========================================
// 13. HEALTH SCORE ALGORITHM & WEEKLY CHART
// ==========================================
function updateHealthScore() {
  const waterPct = Math.min((state.hydration.current / state.hydration.target) * 100, 100);
  const sleepPct = Math.min(((state.sleep.hours * 60 + state.sleep.minutes) / (state.sleep.target * 60)) * 100, 100);
  const exPct = Math.min((state.exercise.minutes / state.exercise.target) * 100, 100);
  
  const completedMeals = Object.values(state.meals).filter(Boolean).length;
  const mealsPct = (completedMeals / 4) * 100;
  
  const completedHabits = state.habits.filter(h => h.completed).length;
  const habitsPct = state.habits.length > 0 ? (completedHabits / state.habits.length) * 100 : 0;

  const totalScore = Math.round((waterPct * 0.2) + (sleepPct * 0.2) + (exPct * 0.2) + (mealsPct * 0.2) + (habitsPct * 0.2));

  const scoreEl = document.getElementById("daily-health-score-val");
  const ringEl = document.getElementById("score-circle-ring");
  const msgEl = document.getElementById("health-score-feedback-msg");

  if (scoreEl) scoreEl.textContent = `${totalScore}`;

  if (ringEl) {
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (totalScore / 100) * circumference;
    ringEl.style.strokeDasharray = `${circumference}`;
    ringEl.style.strokeDashoffset = `${offset}`;
  }

  setBarValue("score-bar-water", waterPct);
  setBarValue("score-bar-exercise", exPct);
  setBarValue("score-bar-sleep", sleepPct);
  setBarValue("score-bar-meals", mealsPct);
  setBarValue("score-bar-habits", habitsPct);

  if (msgEl) {
    if (totalScore >= 85) msgEl.textContent = "Outstanding progress today! You're glowing! 🌿";
    else if (totalScore >= 70) msgEl.textContent = "You're doing great today! Keep going! ☀️";
    else if (totalScore >= 50) msgEl.textContent = "Good effort! A little more water & movement will boost you up! 💪";
    else msgEl.textContent = "Small steps matter! Take a break, drink water and breathe. 💧";
  }
}

function setBarValue(id, pct) {
  const el = document.getElementById(id);
  const textEl = document.getElementById(`${id}-text`);
  if (el) el.style.width = `${Math.round(pct)}%`;
  if (textEl) textEl.textContent = `${Math.round(pct)}%`;
}

function renderWeeklyChart() {
  const container = document.getElementById("weekly-bars-container");
  if (!container) return;

  container.innerHTML = "";
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  days.forEach(day => {
    const val = state.weekly[day] || 70;
    const col = document.createElement("div");
    col.className = "flex flex-col items-center flex-1 h-full justify-end group";
    col.innerHTML = `
      <div class="text-xs font-semibold text-emerald-400 mb-1 opacity-0 group-hover:opacity-100 transition-opacity">${val}%</div>
      <div class="w-full bg-gray-800/60 rounded-t-xl overflow-hidden flex items-end h-40">
        <div class="w-full bg-gradient-to-t from-emerald-500 to-teal-400 rounded-t-xl transition-all duration-700 hover:brightness-110" style="height: ${val}%;"></div>
      </div>
      <span class="text-xs font-medium text-gray-400 mt-2">${day}</span>
    `;
    container.appendChild(col);
  });
}

function updateBadges() {
  const badges = [
    { id: 'b1', name: "First Day", desc: "Logged into MyDaily", icon: "🌱", condition: () => true },
    { id: 'b2', name: "Hydration Hero", desc: "Drank 8 glasses of water", icon: "💧", condition: () => state.hydration.current >= 8 },
    { id: 'b3', name: "Active Day", desc: "25+ mins of exercise", icon: "🏃", condition: () => state.exercise.minutes >= 25 },
    { id: 'b4', name: "Sleep Champion", desc: "7+ hours of sleep", icon: "😴", condition: () => state.sleep.hours >= 7 },
    { id: 'b5', name: "Healthy Eater", desc: "Completed main meals", icon: "🥗", condition: () => state.meals.breakfast && state.meals.lunch },
    { id: 'b6', name: "7 Day Streak", desc: "7 days active streak", icon: "🔥", condition: () => state.user.streak >= 7 },
    { id: 'b7', name: "Wellness Master", desc: "Health score 85+", icon: "🏆", condition: () => getHealthScoreNumber() >= 85 }
  ];

  const container = document.getElementById("badges-grid");
  if (!container) return;

  container.innerHTML = "";
  badges.forEach(b => {
    const isUnlocked = b.condition();
    const badgeEl = document.createElement("div");
    badgeEl.className = `badge-card p-4 rounded-2xl border text-center flex flex-col items-center justify-center ${isUnlocked ? 'unlocked' : 'locked'}`;
    badgeEl.innerHTML = `
      <div class="text-3xl mb-2">${b.icon}</div>
      <h4 class="font-bold text-sm text-gray-100">${b.name}</h4>
      <p class="text-xs text-gray-400 mt-0.5">${b.desc}</p>
    `;
    container.appendChild(badgeEl);
  });
}

function getHealthScoreNumber() {
  const waterPct = Math.min((state.hydration.current / state.hydration.target) * 100, 100);
  const sleepPct = Math.min(((state.sleep.hours * 60 + state.sleep.minutes) / (state.sleep.target * 60)) * 100, 100);
  const exPct = Math.min((state.exercise.minutes / state.exercise.target) * 100, 100);
  const completedMeals = Object.values(state.meals).filter(Boolean).length;
  const mealsPct = (completedMeals / 4) * 100;
  const completedHabits = state.habits.filter(h => h.completed).length;
  const habitsPct = state.habits.length > 0 ? (completedHabits / state.habits.length) * 100 : 0;

  return Math.round((waterPct * 0.2) + (sleepPct * 0.2) + (exPct * 0.2) + (mealsPct * 0.2) + (habitsPct * 0.2));
}

// Quote Generator
function nextQuote() {
  state.quoteIndex = (state.quoteIndex + 1) % DEFAULT_MOTIVATIONAL_QUOTES.length;
  saveState();
  playPopSound(550);
}

function updateQuoteDisplay() {
  const el = document.getElementById("motivational-quote-text");
  if (el) {
    el.textContent = DEFAULT_MOTIVATIONAL_QUOTES[state.quoteIndex || 0];
  }
}

// Modals Controller
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add("active");
  playPopSound(400);
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove("active");
  playPopSound(300);
}

// Submissions
function handleAddRoutineSubmit(event) {
  event.preventDefault();
  const title = document.getElementById("new-routine-title").value;
  const time = document.getElementById("new-routine-time").value;
  const category = document.getElementById("new-routine-category").value;

  if (!title || !time) return;

  const newId = Date.now();
  state.routines.push({
    id: newId,
    title: title,
    time: formatTimeInput(time),
    category: category || "General",
    completed: false
  });

  addXP(20);
  closeModal("modal-add-routine");
  document.getElementById("form-add-routine").reset();
  showToast("Added new routine item (+20 XP)!", "✨");
}

function formatTimeInput(timeStr) {
  const [h, m] = timeStr.split(":");
  let hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${String(hour).padStart(2, '0')}:${m} ${ampm}`;
}

function handleAddHabitSubmit(event) {
  event.preventDefault();
  const title = document.getElementById("new-habit-title").value;
  const desc = document.getElementById("new-habit-desc").value;
  const icon = document.getElementById("new-habit-icon").value || "🌟";

  if (!title) return;

  state.habits.push({
    id: `h_${Date.now()}`,
    title: title,
    desc: desc || "Daily habit",
    icon: icon,
    completed: false
  });

  addXP(20);
  closeModal("modal-add-habit");
  document.getElementById("form-add-habit").reset();
  showToast("Added new habit (+20 XP)!", "🌟");
}

function initEventListeners() {
  const routineForm = document.getElementById("form-add-routine");
  if (routineForm) routineForm.addEventListener("submit", handleAddRoutineSubmit);

  const habitForm = document.getElementById("form-add-habit");
  if (habitForm) habitForm.addEventListener("submit", handleAddHabitSubmit);
}

// Toast Notifications System
function showToast(message, icon = '🌿') {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(50px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// ==========================================
// 14. CANVAS CONFETTI CELEBRATION ENGINE
// ==========================================
function initConfettiCanvas() {
  if (document.getElementById("confetti-canvas")) return;
  const canvas = document.createElement("canvas");
  canvas.id = "confetti-canvas";
  canvas.style.position = "fixed";
  canvas.style.top = "0";
  canvas.style.left = "0";
  canvas.style.width = "100vw";
  canvas.style.height = "100vh";
  canvas.style.pointerEvents = "none";
  canvas.style.zIndex = "9999";
  document.body.appendChild(canvas);
}

function triggerConfettiCelebration() {
  initConfettiCanvas();
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ["#10B981", "#38BDF8", "#A78BFA", "#FB923C", "#FBBF24", "#F43F5E", "#34D399"];

  for (let i = 0; i < 110; i++) {
    particles.push({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.7) * 18,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rSpeed: (Math.random() - 0.5) * 12
    });
  }

  let animationFrame;
  let opacity = 1;

  function renderConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.3;
      p.rotation += p.rSpeed;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    });

    opacity -= 0.015;
    if (opacity > 0) {
      animationFrame = requestAnimationFrame(renderConfetti);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      cancelAnimationFrame(animationFrame);
    }
  }

  renderConfetti();
}
