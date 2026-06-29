/**
 * ACT - Client Application Logic (Bilingual Edition)
 */

// Global Error Handler for diagnostics
window.onerror = function(message, source, lineno, colno, error) {
  alert("Global Diagnostic Alert:\nError: " + message + "\nSource: " + source + "\nLine: " + lineno + ":" + colno + "\nStack: " + (error ? error.stack : "N/A"));
  return false;
};

// Self-healing: Unregister any old active service workers to clear cache locks immediately
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations => {
    for (let registration of registrations) {
      registration.unregister().then(success => {
        if (success) {
          console.log("Unregistered old Service Worker successfully to prevent cache locks.");
          // Clear caches as well
          if ('caches' in window) {
            caches.keys().then(names => {
              for (let name of names) caches.delete(name);
            });
          }
        }
      });
    }
  });
}

// Safe localStorage wrapper to prevent crashes when opened via file:// protocol
const localStorage = (() => {
  const memStorage = {
    _data: {},
    setItem(id, val) { this._data[id] = String(val); },
    getItem(id) { return this._data.hasOwnProperty(id) ? this._data[id] : null; },
    removeItem(id) { delete this._data[id]; },
    clear() { this._data = {}; }
  };

  let hasLocalStorage = false;
  try {
    if (window.localStorage) {
      const test = "__storage_test__";
      window.localStorage.setItem(test, test);
      window.localStorage.removeItem(test);
      hasLocalStorage = true;
    }
  } catch (e) {
    console.warn("localStorage test failed, using in-memory storage.");
  }

  return {
    setItem(id, val) {
      if (hasLocalStorage) {
        try {
          window.localStorage.setItem(id, val);
          return;
        } catch (e) {
          console.warn("localStorage.setItem failed, writing to in-memory fallback:", e);
        }
      }
      memStorage.setItem(id, val);
    },
    getItem(id) {
      if (hasLocalStorage) {
        try {
          const val = window.localStorage.getItem(id);
          if (val !== null) return val;
        } catch (e) {
          console.warn("localStorage.getItem failed, reading from in-memory fallback:", e);
        }
      }
      return memStorage.getItem(id);
    },
    removeItem(id) {
      if (hasLocalStorage) {
        try {
          window.localStorage.removeItem(id);
        } catch (e) {
          console.warn("localStorage.removeItem failed:", e);
        }
      }
      memStorage.removeItem(id);
    },
    clear() {
      if (hasLocalStorage) {
        try {
          window.localStorage.clear();
        } catch (e) {
          console.warn("localStorage.clear failed:", e);
        }
      }
      memStorage.clear();
    }
  };
})();

// ==========================================
// SUPABASE CLIENT INITIALIZATION
// ==========================================
// Replace these with your actual Supabase URL and Anon Key from project settings -> API
const SUPABASE_URL = "https://xzkqfrayfirvrxdvudap.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh6a3FmcmF5ZmlydnJ4ZHZ1ZGFwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2NDY5MDksImV4cCI6MjA5ODIyMjkwOX0.oLjF7IMZCYyQMA1O9MpXRubF78bVPmu-Pf39ci7StQY";

let supabaseClient = null;
let localMode = true; // Defaults to localMode until configured and connected

if (typeof supabase !== 'undefined' && SUPABASE_URL !== "YOUR_SUPABASE_URL" && SUPABASE_ANON_KEY !== "YOUR_SUPABASE_ANON_KEY") {
  try {
    supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    localMode = false;
    console.log("Supabase successfully initialized. Running in cloud mode.");
  } catch (err) {
    console.warn("Failed to initialize Supabase client. Running in local mode:", err);
    localMode = true;
  }
} else {
  console.log("Supabase credentials not configured. Running in offline local mode.");
}

// Translation Dictionary
const TRANSLATIONS = {
  en: {
    langBtn: "TR",
    newGoal: "New Goal",
    resetBtn: "Reset",
    welcomeTitle: "ACT Habit Tracker",
    welcomeDesc: "Traditional habit trackers fail because they lack direction. ACT breaks your big ambitions down into quarters, months, weeks, and daily steps automatically.",
    startWizardBtn: "Define Your Journey",
    durText: "Duration",
    periodText: "Active Period",
    streakText: "Current Streak",
    progressTitle: "Goal Roadmap Progress",
    phasesHeader: "Roadmap Phases",
    monthsHeader: "Months in Active Phase",
    editMonthBtn: "Edit Month Target",
    editWeekBtn: "Edit Week Milestones",
    renameBtn: "Rename",
    deleteBtn: "Delete",
    statsHeader: "Habit Statistics",
    statCompleted: "Completed Days",
    statAvg: "Avg Rate",
    statLongest: "Longest Streak",
    statWeeks: "Weeks Completed",
    chartHeader: "Weekly Completion Rates",
    chartDesc: "Daily completions aggregated weekly",
    guideHeader: "How Algorithmic Tracking Works",
    guideList: [
      "Daily Habits drive progress. Ticking all habits completes a day.",
      "Weekly Targets outline milestones. Ticking days updates weekly progress.",
      "Monthly Goals rollup week completions. Try to hit 80%+ every month.",
      "Phases represent 3-month milestones. Stay consistent to finish the roadmap!"
    ],
    wizTitle: "Create Your Journey",
    wizDesc: "Set your destination. Our algorithm will map the optimal steps.",
    wizGoalLabel: "What is your long-term goal?",
    wizGoalPlaceholder: "e.g. Become a fluent Russian speaker, Learn Piano, Save $10K",
    wizDurationLabel: "Target Duration",
    wizCustomCheck: "Set custom duration (months)",
    wizMonthsLabel: "Months",
    wizPhaseLabel: "Phase",
    wizPhasesLabel: "Phases",
    wizCatLabel: "Select Template Category",
    wizCancel: "Cancel",
    wizSubmit: "Generate Roadmap",
    editTitle: "Edit Target",
    editDesc: "Refine your milestone details to fit your schedule.",
    editLabel: "Target Text",
    editCancel: "Cancel",
    editSave: "Save Changes",
    catCoding: "Coding",
    catFitness: "Fitness",
    catLanguage: "Language",
    catWriting: "Writing",
    catFinance: "Finance",
    catCustom: "Custom",
    resetConfirm: "Are you sure you want to delete this goal and reset your progress? This action cannot be undone.",
    goalTitleAlert: "Please enter a goal title!",
    durationAlert: "Please enter a valid duration between 1 and 36 months.",
    renameHabitTitle: "Rename Daily Habit",
    renameHabitLabel: "Habit Name",
    editMonthTitle: "Edit Month Goal",
    editMonthLabel: "Month Milestone Target",
    editWeekTitle: "Edit Week Target",
    editWeekLabel: "Weekly Target Milestone",
    noHabits: "No habits generated for this day.",
    footerDocs: "Documentation",
    addHabitTriggerBtn: "+ Add Habit",
    addHabitPlaceholder: "Habit name...",
    addHabitAdd: "Add",
    addHabitCancel: "Cancel",
    addHabitApplyAll: "Apply to all days this week",
    addHabitEmptyAlert: "Please enter a habit name!",
    myGoalsBtn: "My Goals",
    myGoalsTitle: "My Journeys",
    myGoalsDesc: "View, switch, or manage all your active algorithmic habit roadmaps.",
    myGoalsNewBtn: "+ Define New",
    myGoalsClose: "Close",
    welcomeGoalsTitle: "Active Journeys",
    resumeBtn: "Resume",
    goalDeleteConfirm: "Are you sure you want to delete this goal and all its progress? This action cannot be undone.",
    noGoalsText: "No active goals yet. Define your first journey to start!",
    loginTitle: "Login",
    loginDesc: "Enter your credentials to access your roadmaps.",
    loginUserLabel: "Nickname (Username)",
    loginPassLabel: "Password",
    loginSubmit: "Login",
    gotoRegisterLink: "Register here",
    registerTitle: "Create Profile",
    registerDesc: "Create a profile to store your progress securely.",
    regNameLabel: "First Name",
    regSurnameLabel: "Last Name",
    regUserLabel: "Nickname (Username)",
    regPassLabel: "Password",
    regPassConfLabel: "Confirm Password",
    registerSubmit: "Register & Start",
    gotoLoginLink: "Login here",
    authErrorFields: "Please fill in all fields!",
    authErrorMismatch: "Passwords do not match!",
    authErrorExists: "This username is already taken!",
    authErrorInvalid: "Invalid username or password!",
    logoutTitle: "Logout",
    widgetBookTitle: "📚 Book Tracker",
    widgetWaterTitle: "💧 Water Intake",
    widgetRunTitle: "🏃 Walk & Run",
    widgetCustomTitle: "⚙️ Custom Focus Task",
    lblWidgetsTitle: "Daily Supporting Widgets",
    lblWaterSetupDesc: "Enter your body details to set your water target based on BMI:",
    btnCalculateWater: "Calculate",
    btnRecalculateWater: "Edit",
    btnSaveBook: "Save",
    btnSaveCustomFocus: "Ok",
    lblBmiVal: "BMI: ",
    lblBookProgress: "Progress: ",
    lblRunSteps: "Step Count",
    lblRunKm: "Distance",
    waterCups: "+250 ml",
    waterBottles: "+500 ml",
    runStepsPlaceholder: "+ Steps",
    runKmPlaceholder: "+ km",
    bookPlaceholder: "Book Title...",
    bookPageCurrent: "Current Page",
    bookPageTotal: "Total",
    focusTitlePlaceholder: "Task Name...",
    focusTargetPlaceholder: "Target",
    bmiUnderweight: "Underweight",
    bmiNormal: "Normal",
    bmiOverweight: "Overweight",
    bmiObese: "Obese",
    profileSettingsTitle: "Profile & Settings",
    lblThemeSelect: "Appearance Theme:",
    profileSettingsDesc: "Manage your account credentials and access privacy terms.",
    profileSettingsClose: "Close",
    settNameLabel: "Full Name:",
    settUsernameLabel: "Username:",
    settChangePass: "Change Password",
    settOldPassPlaceholder: "Current Password",
    settNewPassPlaceholder: "New Password",
    settNewPassConfPlaceholder: "Confirm New Password",
    btnSavePassword: "Update Password",
    settDangerTitle: "Danger Zone",
    settDangerDesc: "Deleting your account permanently cleans all your goals, progress history, and widget data from this device.",
    btnDeleteAccount: "Delete Account & All Data",
    privacyTitle: "Gizlilik Politikası (Privacy Policy)",
    privacyClose: "Close",
    deleteAccountConfirm1: "Are you sure you want to permanently delete your account and all progress history? This action cannot be undone!",
    deleteAccountConfirmPassword: "Enter your password to confirm account deletion:",
    deleteAccountErrorPassword: "Incorrect password! Account deletion cancelled.",
    deleteAccountSuccess: "Your account has been deleted successfully.",
    passwordUpdateSuccess: "Password updated successfully.",
    passwordUpdateErrorFields: "Please fill in all password fields!",
    passwordUpdateErrorMismatch: "New passwords do not match!",
    passwordUpdateErrorIncorrect: "Incorrect old password!",
    passwordUpdateErrorSame: "New password cannot be the same as the current password!"
  },
  tr: {
    langBtn: "EN",
    newGoal: "Yeni Hedef",
    resetBtn: "Sıfırla",
    welcomeTitle: "ACT Alışkanlık Takipçisi",
    welcomeDesc: "Geleneksel alışkanlık takipçileri yön eksikliği nedeniyle başarısız olur. ACT, büyük hedeflerinizi otomatik olarak çeyreklere, aylara, haftalara ve günlük adımlara böler.",
    startWizardBtn: "Yolculuğunu Tanımla",
    durText: "Süre",
    periodText: "Aktif Dönem",
    streakText: "Mevcut Seri",
    progressTitle: "Yol Haritası İlerlemesi",
    phasesHeader: "Yol Haritası Aşamaları",
    monthsHeader: "Aktif Aşamadaki Aylar",
    editMonthBtn: "Ay Hedefini Düzenle",
    editWeekBtn: "Hafta Hedefini Düzenle",
    renameBtn: "Yeniden Adlandır",
    deleteBtn: "Sil",
    statsHeader: "Alışkanlık İstatistikleri",
    statCompleted: "Tamamlanan Gün",
    statAvg: "Ortalama Oran",
    statLongest: "En Uzun Seri",
    statWeeks: "Tamamlanan Hafta",
    chartHeader: "Haftalık Tamamlama Oranları",
    chartDesc: "Haftalık olarak birleştirilmiş günlük tamamlamalar",
    guideHeader: "Algoritmik Takip Nasıl Çalışır?",
    guideList: [
      "Günlük Alışkanlıklar ilerlemeyi tetikler. Tüm alışkanlıkları tamamlamak günü tamamlar.",
      "Haftalık Hedefler kilometre taşlarını belirler. Günleri tamamlamak haftalık ilerlemeyi günceller.",
      "Aylık Hedefler haftalık tamamlamaları birleştirir. Her ay %80+ hedefleyin.",
      "Aşamalar 3 aylık dönemleri temsil eder. Yol haritasını bitirmek için istikrarlı kalın!"
    ],
    wizTitle: "Yolculuğunu Oluştur",
    wizDesc: "Hedefini belirle. Algoritmamız en uygun adımları haritalandıracaktır.",
    wizGoalLabel: "Uzun vadeli hedefin nedir?",
    wizGoalPlaceholder: "Örn. Akıcı Rusça konuşmak, Piyano öğrenmek, 10 bin dolar biriktirmek",
    wizDurationLabel: "Hedeflenen Süre",
    wizCustomCheck: "Özel süre belirle (ay olarak)",
    wizMonthsLabel: "Ay",
    wizPhaseLabel: "Aşama",
    wizPhasesLabel: "Aşama",
    wizCatLabel: "Şablon Kategorisi Seçin",
    wizCancel: "İptal",
    wizSubmit: "Yol Haritası Oluştur",
    editTitle: "Hedefi Düzenle",
    editDesc: "Programınıza uyacak şekilde kilometre taşı ayrıntılarını düzeltin.",
    editLabel: "Hedef Metni",
    editCancel: "İptal",
    editSave: "Değişiklikleri Kaydet",
    catCoding: "Kodlama",
    catFitness: "Spor/Sağlık",
    catLanguage: "Dil Öğrenimi",
    catWriting: "Yazarlık",
    catFinance: "Finans/Birikim",
    catCustom: "Özel Hedef",
    resetConfirm: "Bu hedefi silmek ve ilerlemenizi sıfırlamak istediğinizden emin misiniz? Bu işlem geri alınamaz.",
    goalTitleAlert: "Lütfen bir hedef başlığı girin!",
    durationAlert: "Lütfen 1 ile 36 ay arasında geçerli bir süre girin.",
    renameHabitTitle: "Günlük Alışkanlığı Yeniden Adlandır",
    renameHabitLabel: "Alışkanlık Adı",
    editMonthTitle: "Ay Hedefini Düzenle",
    editMonthLabel: "Ay Kilometre Taşı Hedefi",
    editWeekTitle: "Hafta Hedefini Düzenle",
    editWeekLabel: "Haftalık Kilometre Taşı Hedefi",
    noHabits: "Bu gün için alışkanlık oluşturulmadı.",
    footerDocs: "Dokümantasyon",
    addHabitTriggerBtn: "+ Alışkanlık Ekle",
    addHabitPlaceholder: "Alışkanlık adı...",
    addHabitAdd: "Ekle",
    addHabitCancel: "İptal",
    addHabitApplyAll: "Bu haftanın tüm günlerine uygula",
    addHabitEmptyAlert: "Lütfen alışkanlık adı girin!",
    myGoalsBtn: "Hedeflerim",
    myGoalsTitle: "Yolculuklarım",
    myGoalsDesc: "Tüm aktif algoritmik alışkanlık yol haritalarınızı görün, geçiş yapın veya yönetin.",
    myGoalsNewBtn: "+ Yeni Tanımla",
    myGoalsClose: "Kapat",
    welcomeGoalsTitle: "Aktif Yolculuklarım",
    resumeBtn: "Devam Et",
    goalDeleteConfirm: "Bu hedefi ve tüm ilerlemesini silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.",
    noGoalsText: "Henüz aktif bir hedef yok. Başlamak için ilk yolculuğunuzu tanımlayın!",
    loginTitle: "Giriş Yap",
    loginDesc: "Yol haritalarınıza erişmek için bilgilerinizi girin.",
    loginUserLabel: "Takma Ad (Kullanıcı Adı)",
    loginPassLabel: "Şifre",
    loginSubmit: "Giriş Yap",
    gotoRegisterLink: "Kayıt Olun",
    registerTitle: "Hesap Oluştur",
    registerDesc: "Verilerinizin güvenli saklanması için profil oluşturun.",
    regNameLabel: "Ad",
    regSurnameLabel: "Soyad",
    regUserLabel: "Takma Ad (Kullanıcı Adı)",
    regPassLabel: "Şifre",
    regPassConfLabel: "Şifre Doğrulama",
    registerSubmit: "Kayıt Ol ve Başla",
    gotoLoginLink: "Giriş Yapın",
    authErrorFields: "Lütfen tüm alanları doldurun!",
    authErrorMismatch: "Şifreler uyuşmuyor!",
    authErrorExists: "Bu kullanıcı adı zaten alınmış!",
    authErrorInvalid: "Geçersiz kullanıcı adı veya şifre!",
    logoutTitle: "Çıkış Yap",
    widgetBookTitle: "📚 Kitap Takipçisi",
    widgetWaterTitle: "💧 Su Takipçisi",
    widgetRunTitle: "🏃 Yürüyüş ve Koşu",
    widgetCustomTitle: "⚙️ Özel Odak Görevi",
    lblWidgetsTitle: "Günlük Yardımcı Widget'lar",
    lblWaterSetupDesc: "VKİ'ye göre su hedefinizi belirlemek için bilgilerinizi girin:",
    btnCalculateWater: "Hesapla",
    btnRecalculateWater: "Düzenle",
    btnSaveBook: "Kaydet",
    btnSaveCustomFocus: "Ok",
    lblBmiVal: "VKİ: ",
    lblBookProgress: "İlerleme: ",
    lblRunSteps: "Adım Sayısı",
    lblRunKm: "Mesafe",
    waterCups: "+250 ml",
    waterBottles: "+500 ml",
    runStepsPlaceholder: "+ Adım",
    runKmPlaceholder: "+ km",
    bookPlaceholder: "Kitap Adı...",
    bookPageCurrent: "Kaldığın Sayfa",
    bookPageTotal: "Toplam",
    focusTitlePlaceholder: "Görev Adı...",
    focusTargetPlaceholder: "Hedef",
    bmiUnderweight: "Zayıf",
    bmiNormal: "Normal",
    bmiOverweight: "Kilolu",
    bmiObese: "Obez",
    profileSettingsTitle: "Profil & Ayarlar",
    lblThemeSelect: "Görünüm Teması:",
    profileSettingsDesc: "Hesap bilgilerinizi yönetin ve gizlilik ayarlarına ulaşın.",
    profileSettingsClose: "Kapat",
    settNameLabel: "Ad Soyad:",
    settUsernameLabel: "Kullanıcı Adı:",
    settChangePass: "Şifre Değiştir",
    settOldPassPlaceholder: "Eski Şifre",
    settNewPassPlaceholder: "Yeni Şifre",
    settNewPassConfPlaceholder: "Yeni Şifre Doğrulama",
    btnSavePassword: "Şifreyi Güncelle",
    settDangerTitle: "Tehlikeli Bölge",
    settDangerDesc: "Hesabınızı silmek, bu cihazdaki hedeflerinizi, ilerleme geçmişinizi ve widget verilerinizi kalıcı olarak temizler.",
    btnDeleteAccount: "Hesabımı ve Tüm Verilerimi Sil",
    privacyTitle: "Gizlilik Politikası (Privacy Policy)",
    privacyClose: "Kapat",
    deleteAccountConfirm1: "Hesabınızı ve tüm ilerleme geçmişinizi kalıcı olarak silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!",
    deleteAccountConfirmPassword: "Hesabınızı kalıcı olarak silmek için şifrenizi girin:",
    deleteAccountErrorPassword: "Hatalı şifre! Hesap silme işlemi iptal edildi.",
    deleteAccountSuccess: "Hesabınız başarıyla silinmiştir.",
    passwordUpdateSuccess: "Şifreniz başarıyla güncellendi.",
    passwordUpdateErrorFields: "Lütfen tüm şifre alanlarını doldurun!",
    passwordUpdateErrorMismatch: "Yeni şifreler uyuşmuyor!",
    passwordUpdateErrorIncorrect: "Eski şifreniz hatalı!",
    passwordUpdateErrorSame: "Yeni şifre mevcut şifre ile aynı olamaz!"
  }
};

// Application State
let widgetState = null;
let goals = []; // Array of all goals
let currentGoal = null;
let currentLang = "tr"; // Default to Turkish
let activePhaseIdx = 0;
let activeMonthIdx = 0;
let activeWeekIdx = 0;
let activeDayIdx = 0;

// User Profile State
let currentUser = null;
let authView = null;

// Habit Addition State
let showAddHabitForm = false;

// Modal States
let editingTargetObj = null;

// DOM Elements
let welcomeView = null;
let dashboardView = null;
let wizardModal = null;
let editModal = null;

// Wizard Inputs
let inputGoalTitle = null;
let checkCustomMonths = null;
let inputCustomMonths = null;

// State Syncing
function loadState() {
  try {
    const savedLang = localStorage.getItem("act_habit_tracker_lang");
    if (savedLang) {
      currentLang = savedLang;
    }
    
    translateUI();

    // Reset goals to array safely
    goals = [];
    if (currentUser) {
      const savedGoals = localStorage.getItem("act_habit_tracker_goals_" + currentUser.username);
      if (savedGoals) {
        try {
          const parsed = JSON.parse(savedGoals);
          if (Array.isArray(parsed)) {
            goals = parsed.filter(g => g && typeof g === 'object' && typeof g.goalTitle === 'string' && Array.isArray(g.phases));
          }
        } catch (e) {
          console.error("Failed to parse goals list", e);
        }
      }
    }

    // Load active goal ID
    if (currentUser) {
      const activeGoalId = localStorage.getItem("act_habit_tracker_active_goal_id_" + currentUser.username);
      if (activeGoalId) {
        currentGoal = goals.find(g => g.id === activeGoalId) || goals[0] || null;
      } else {
        currentGoal = goals[0] || null;
      }
    } else {
      currentGoal = null;
    }

    if (currentGoal) {
      localStorage.setItem("act_habit_tracker_active_goal_id_" + currentUser.username, currentGoal.id);
      sanitizeIndexes();
      showDashboard();
    } else {
      showWelcome();
    }
  } catch (err) {
    alert("Startup Error: " + err.message + "\nStack: " + err.stack);
    console.error(err);
  }
}

function saveState() {
  if (!Array.isArray(goals)) {
    goals = [];
  }
  if (currentUser) {
    // Stamp updatedAt timestamps on each goal
    const nowISO = new Date().toISOString();
    goals.forEach(goal => {
      if (goal) goal.updatedAt = nowISO;
    });

    if (currentGoal) {
      calculateProgressRollup();
      currentGoal.updatedAt = nowISO;
      const idx = goals.findIndex(g => g.id === currentGoal.id);
      if (idx !== -1) {
        goals[idx] = currentGoal;
      } else {
        goals.push(currentGoal);
      }
      localStorage.setItem("act_habit_tracker_goals_" + currentUser.username, JSON.stringify(goals));
      localStorage.setItem("act_habit_tracker_active_goal_id_" + currentUser.username, currentGoal.id);
      renderAll();
    } else {
      localStorage.setItem("act_habit_tracker_goals_" + currentUser.username, JSON.stringify(goals));
      localStorage.removeItem("act_habit_tracker_active_goal_id_" + currentUser.username);
      showWelcome();
    }

    // Upload to Supabase in background
    if (!localMode) {
      goals.forEach(goal => {
        uploadGoalToCloud(goal);
      });
    }
  } else {
    showLoginCard();
  }
}

function sanitizeIndexes() {
  if (!currentGoal) return;
  if (activePhaseIdx >= currentGoal.phases.length) activePhaseIdx = 0;
  
  const phase = currentGoal.phases[activePhaseIdx];
  if (phase) {
    if (activeMonthIdx >= phase.months.length) activeMonthIdx = 0;
    const month = phase.months[activeMonthIdx];
    if (month) {
      if (activeWeekIdx >= month.weeks.length) activeWeekIdx = 0;
      const week = month.weeks[activeWeekIdx];
      if (week) {
        if (activeDayIdx >= week.days.length) activeDayIdx = 0;
      }
    }
  }
}

function selectGoal(id) {
  const goal = goals.find(g => g.id === id);
  if (goal) {
    currentGoal = goal;
    if (currentUser) {
      localStorage.setItem("act_habit_tracker_active_goal_id_" + currentUser.username, currentGoal.id);
    }
    activePhaseIdx = 0;
    activeMonthIdx = 0;
    activeWeekIdx = 0;
    activeDayIdx = 0;
    showAddHabitForm = false;
    sanitizeIndexes();
    showDashboard();
  }
}

function deleteGoal(id) {
  if (!Array.isArray(goals)) {
    goals = [];
  }
  const t = TRANSLATIONS[currentLang];
  if (confirm(t.goalDeleteConfirm)) {
    const idx = goals.findIndex(g => g.id === id);
    if (idx !== -1) {
      goals.splice(idx, 1);
      
      if (currentGoal && currentGoal.id === id) {
        currentGoal = goals[0] || null;
        if (currentGoal) {
          if (currentUser) {
            localStorage.setItem("act_habit_tracker_active_goal_id_" + currentUser.username, currentGoal.id);
          }
          activePhaseIdx = 0;
          activeMonthIdx = 0;
          activeWeekIdx = 0;
          activeDayIdx = 0;
        } else {
          if (currentUser) {
            localStorage.removeItem("act_habit_tracker_active_goal_id_" + currentUser.username);
          }
        }
      }
      
      saveState();
      if (!localMode) {
        deleteGoalFromCloud(id);
      }
      
      if (currentGoal) {
        showDashboard();
        if (document.getElementById("my-goals-modal").classList.contains("active")) {
          renderMyGoalsModalList();
        }
      } else {
        showWelcome();
      }
    }
  }
}

function renderWelcomeGoals() {
  const container = document.getElementById("welcome-goals-panel");
  const listElement = document.getElementById("welcome-goals-list");
  
  if (!Array.isArray(goals) || goals.length === 0) {
    container.style.display = "none";
    const welcomeContainer = document.querySelector(".welcome-container");
    if (welcomeContainer) welcomeContainer.style.justifyContent = "center";
    return;
  }
  
  container.style.display = "flex";
  const welcomeContainer = document.querySelector(".welcome-container");
  if (welcomeContainer) welcomeContainer.style.justifyContent = "center";
  
  listElement.innerHTML = "";
  
  const t = TRANSLATIONS[currentLang];
  
  goals.forEach(goal => {
    if (!goal || typeof goal !== 'object' || !Array.isArray(goal.phases)) return;
    
    const card = document.createElement("div");
    card.className = "goal-item-card";
    
    let totalAvg = 0;
    const allDays = [];
    goal.phases.forEach(phase => {
      if (phase && Array.isArray(phase.months)) {
        phase.months.forEach(month => {
          if (month && Array.isArray(month.weeks)) {
            month.weeks.forEach(week => {
              if (week && Array.isArray(week.days)) {
                week.days.forEach(day => {
                  allDays.push(day);
                });
              }
            });
          }
        });
      }
    });
    totalAvg = allDays.length > 0 ? (allDays.reduce((acc, d) => acc + d.progress, 0) / allDays.length) : 0;
    
    const durLabel = currentLang === "tr" ? "Süre" : "Duration";
    const streakLabel = currentLang === "tr" ? "Seri" : "Streak";
    const categoryName = goal.categoryName || (goal.category === "custom" ? (currentLang === "tr" ? "Özel Hedef" : "Custom Goal") : goal.category);
    
    card.innerHTML = `
      <div class="goal-item-header">
        <div>
          <span class="badge badge-teal" style="font-size: 0.7rem; padding: 0.15rem 0.5rem; margin-bottom: 0.25rem; display: inline-block;">${categoryName}</span>
          <h3 class="goal-item-title">${goal.goalTitle}</h3>
        </div>
      </div>
      <div class="goal-item-meta">
        <span>${durLabel}: <strong>${goal.durationMonths} ${currentLang === 'tr' ? 'Ay' : 'Months'}</strong></span>
        <span>${streakLabel}: <strong>${goal.streak || 0}d</strong></span>
      </div>
      <div class="goal-item-progress-row">
        <div class="goal-item-progress-header">
          <span>${currentLang === 'tr' ? 'Yol Haritası İlerlemesi' : 'Roadmap Progress'}</span>
          <span class="goal-item-progress-pct">${Math.round(totalAvg)}%</span>
        </div>
        <div class="goal-item-progress-bar-bg">
          <div class="goal-item-progress-bar-fill" style="width: ${totalAvg}%"></div>
        </div>
      </div>
      <div class="goal-item-actions">
        <button type="button" class="btn btn-secondary btn-delete-goal">${t.deleteBtn}</button>
        <button type="button" class="btn btn-primary btn-resume-goal">${t.resumeBtn}</button>
      </div>
    `;
    
    card.querySelector(".btn-resume-goal").onclick = () => {
      selectGoal(goal.id);
    };
    
    card.querySelector(".btn-delete-goal").onclick = () => {
      deleteGoal(goal.id);
    };
    
    listElement.appendChild(card);
  });
}

function renderMyGoalsModalList() {
  const listElement = document.getElementById("my-goals-list");
  listElement.innerHTML = "";
  
  const t = TRANSLATIONS[currentLang];
  
  if (!Array.isArray(goals) || goals.length === 0) {
    listElement.innerHTML = `<p style="text-align: center; color: var(--text-dim); padding: 2rem 0;">${t.noGoalsText}</p>`;
    return;
  }
  
  goals.forEach(goal => {
    if (!goal || typeof goal !== 'object' || !Array.isArray(goal.phases)) return;
    
    const card = document.createElement("div");
    card.className = "goal-item-card";
    if (currentGoal && goal.id === currentGoal.id) {
      card.style.borderColor = "var(--accent-teal)";
      card.style.background = "rgba(0, 242, 254, 0.04)";
    }
    
    let totalAvg = 0;
    const allDays = [];
    goal.phases.forEach(phase => {
      if (phase && Array.isArray(phase.months)) {
        phase.months.forEach(month => {
          if (month && Array.isArray(month.weeks)) {
            month.weeks.forEach(week => {
              if (week && Array.isArray(week.days)) {
                week.days.forEach(day => {
                  allDays.push(day);
                });
              }
            });
          }
        });
      }
    });
    totalAvg = allDays.length > 0 ? (allDays.reduce((acc, d) => acc + d.progress, 0) / allDays.length) : 0;
    
    const durLabel = currentLang === "tr" ? "Süre" : "Duration";
    const streakLabel = currentLang === "tr" ? "Seri" : "Streak";
    const categoryName = goal.categoryName || (goal.category === "custom" ? (currentLang === "tr" ? "Özel Hedef" : "Custom Goal") : goal.category);
    
    const activeLabel = currentGoal && goal.id === currentGoal.id ? ` <span class="badge badge-purple" style="font-size: 0.65rem; padding: 0.1rem 0.4rem; margin-left: 0.5rem;">${currentLang === 'tr' ? 'Aktif' : 'Active'}</span>` : "";
    
    card.innerHTML = `
      <div class="goal-item-header">
        <div>
          <span class="badge badge-teal" style="font-size: 0.7rem; padding: 0.15rem 0.5rem; margin-bottom: 0.25rem; display: inline-block;">${categoryName}</span>
          <h3 class="goal-item-title">${goal.goalTitle}${activeLabel}</h3>
        </div>
      </div>
      <div class="goal-item-meta">
        <span>${durLabel}: <strong>${goal.durationMonths} ${currentLang === 'tr' ? 'Ay' : 'Months'}</strong></span>
        <span>${streakLabel}: <strong>${goal.streak || 0}d</strong></span>
      </div>
      <div class="goal-item-progress-row">
        <div class="goal-item-progress-header">
          <span>${currentLang === 'tr' ? 'Yol Haritası İlerlemesi' : 'Roadmap Progress'}</span>
          <span class="goal-item-progress-pct">${Math.round(totalAvg)}%</span>
        </div>
        <div class="goal-item-progress-bar-bg">
          <div class="goal-item-progress-bar-fill" style="width: ${totalAvg}%"></div>
        </div>
      </div>
      <div class="goal-item-actions">
        <button type="button" class="btn btn-secondary btn-delete-goal">${t.deleteBtn}</button>
        <button type="button" class="btn btn-primary btn-resume-goal" ${currentGoal && goal.id === currentGoal.id ? 'disabled' : ''}>${t.resumeBtn}</button>
      </div>
    `;
    
    card.querySelector(".btn-resume-goal").onclick = () => {
      selectGoal(goal.id);
      closeMyGoalsModal();
    };
    
    card.querySelector(".btn-delete-goal").onclick = () => {
      deleteGoal(goal.id);
    };
    
    listElement.appendChild(card);
  });
}

function showWelcome() {
  welcomeView.style.display = "flex";
  dashboardView.style.display = "none";
  document.getElementById("btn-reset").style.display = "none";
  
  if (goals.length > 0) {
    document.getElementById("btn-my-goals").style.display = "inline-flex";
  } else {
    document.getElementById("btn-my-goals").style.display = "none";
  }
  
  renderWelcomeGoals();
}

function showDashboard() {
  welcomeView.style.display = "none";
  dashboardView.style.display = "grid";
  document.getElementById("btn-reset").style.display = "inline-flex";
  document.getElementById("btn-my-goals").style.display = "inline-flex";
  renderAll();
}

/**
 * Text Translation Engine
 */
function translateUI() {
  const lang = currentLang;
  const t = TRANSLATIONS[lang];

  // Header
  document.getElementById("lbl-lang-btn").innerText = t.langBtn;
  document.getElementById("lbl-new-goal").innerText = t.newGoal;
  document.getElementById("lbl-reset-btn").innerText = t.resetBtn;

  // Welcome Screen
  document.getElementById("lbl-welcome-title").innerText = t.welcomeTitle;
  document.getElementById("lbl-welcome-desc").innerText = t.welcomeDesc;
  document.getElementById("lbl-start-wizard-btn").innerText = t.startWizardBtn;

  // Dashboard Headers
  document.getElementById("lbl-dur-text").innerText = t.durText;
  document.getElementById("lbl-period-text").innerText = t.periodText;
  document.getElementById("lbl-streak-text").innerText = t.streakText;
  document.getElementById("lbl-progress-title").innerText = t.progressTitle;
  document.getElementById("lbl-phases-header").innerText = t.phasesHeader;
  document.getElementById("lbl-months-header").innerText = t.monthsHeader;

  // Inline edit buttons
  document.getElementById("btn-edit-month-title").innerText = t.editMonthBtn;
  document.getElementById("btn-edit-week-target").innerText = t.editWeekBtn;
  document.getElementById("btn-add-habit-trigger").innerText = t.addHabitTriggerBtn;

  // Sidebar Analytics
  document.getElementById("lbl-stats-header").innerText = t.statsHeader;
  document.getElementById("lbl-stat-completed").innerText = t.statCompleted;
  document.getElementById("lbl-stat-avg").innerText = t.statAvg;
  document.getElementById("lbl-stat-longest").innerText = t.statLongest;
  document.getElementById("lbl-stat-weeks").innerText = t.statWeeks;
  document.getElementById("lbl-chart-header").innerText = t.chartHeader;
  document.getElementById("lbl-chart-desc").innerText = t.chartDesc;
  document.getElementById("lbl-guide-header").innerText = t.guideHeader;
  
  // Info Guide List
  const guideUl = document.getElementById("lbl-guide-list");
  guideUl.innerHTML = t.guideList.map(item => `<li>${item}</li>`).join("");

  // Wizard
  document.getElementById("lbl-wiz-title").innerText = t.wizTitle;
  document.getElementById("lbl-wiz-desc").innerText = t.wizDesc;
  document.getElementById("lbl-wiz-goal-label").innerText = t.wizGoalLabel;
  inputGoalTitle.placeholder = t.wizGoalPlaceholder;
  document.getElementById("lbl-wiz-duration-label").innerText = t.wizDurationLabel;
  document.getElementById("lbl-wiz-custom-check").innerText = t.wizCustomCheck;
  document.getElementById("lbl-wiz-cat-label").innerText = t.wizCatLabel;
  document.getElementById("lbl-wiz-cancel").innerText = t.wizCancel;
  document.getElementById("lbl-wiz-submit").innerText = t.wizSubmit;

  document.querySelectorAll(".lbl-wiz-months").forEach(el => el.innerText = t.wizMonthsLabel);
  document.querySelectorAll(".lbl-wiz-phases").forEach(el => {
    const card = el.closest(".radio-card");
    const count = card && card.querySelector(".radio-card-subtitle span") ? parseInt(card.querySelector(".radio-card-subtitle span").innerText) : 4;
    el.innerText = count === 1 ? t.wizPhaseLabel : t.wizPhasesLabel;
  });

  document.getElementById("lbl-cat-coding").innerText = t.catCoding;
  document.getElementById("lbl-cat-fitness").innerText = t.catFitness;
  document.getElementById("lbl-cat-language").innerText = t.catLanguage;
  document.getElementById("lbl-cat-writing").innerText = t.catWriting;
  document.getElementById("lbl-cat-finance").innerText = t.catFinance;
  document.getElementById("lbl-cat-custom").innerText = t.catCustom;

  // Edit Milestone Modal
  document.getElementById("lbl-edit-desc").innerText = t.editDesc;
  document.getElementById("lbl-edit-cancel").innerText = t.editCancel;
  document.getElementById("lbl-edit-save").innerText = t.editSave;

  // Translate My Goals Modal and welcome goals list
  const myGoalsBtn = document.getElementById("lbl-my-goals-btn");
  if (myGoalsBtn) myGoalsBtn.innerText = t.myGoalsBtn;

  const myGoalsTitle = document.getElementById("lbl-my-goals-title");
  if (myGoalsTitle) myGoalsTitle.innerText = t.myGoalsTitle;

  const myGoalsDesc = document.getElementById("lbl-my-goals-desc");
  if (myGoalsDesc) myGoalsDesc.innerText = t.myGoalsDesc;

  const myGoalsNewBtn = document.getElementById("lbl-my-goals-new-btn");
  if (myGoalsNewBtn) myGoalsNewBtn.innerText = t.myGoalsNewBtn;

  const myGoalsClose = document.getElementById("lbl-my-goals-close");
  if (myGoalsClose) myGoalsClose.innerText = t.myGoalsClose;

  const welcomeGoalsTitle = document.getElementById("lbl-welcome-goals-title");
  if (welcomeGoalsTitle) welcomeGoalsTitle.innerText = t.welcomeGoalsTitle;

  // Auth page translations
  const loginTitle = document.getElementById("lbl-login-title");
  if (loginTitle) loginTitle.innerText = t.loginTitle;
  
  const loginDesc = document.getElementById("lbl-login-desc");
  if (loginDesc) loginDesc.innerText = t.loginDesc;
  
  const loginUserLbl = document.getElementById("lbl-login-user-lbl");
  if (loginUserLbl) loginUserLbl.innerText = t.loginUserLabel;
  
  const loginPassLbl = document.getElementById("lbl-login-pass-lbl");
  if (loginPassLbl) loginPassLbl.innerText = t.loginPassLabel;
  
  const loginSubmitBtn = document.getElementById("btn-login-submit");
  if (loginSubmitBtn) loginSubmitBtn.innerText = t.loginSubmit;
  
  const linkGotoRegister = document.getElementById("link-goto-register");
  if (linkGotoRegister) linkGotoRegister.innerText = t.gotoRegisterLink;
  
  const regTitle = document.getElementById("lbl-register-title");
  if (regTitle) regTitle.innerText = t.registerTitle;
  
  const regDesc = document.getElementById("lbl-register-desc");
  if (regDesc) regDesc.innerText = t.registerDesc;
  
  const regNameLbl = document.getElementById("lbl-reg-name-lbl");
  if (regNameLbl) regNameLbl.innerText = t.regNameLabel;
  
  const regSurnameLbl = document.getElementById("lbl-reg-surname-lbl");
  if (regSurnameLbl) regSurnameLbl.innerText = t.regSurnameLabel;
  
  const regUserLbl = document.getElementById("lbl-reg-user-lbl");
  if (regUserLbl) regUserLbl.innerText = t.regUserLabel;
  
  const regPassLbl = document.getElementById("lbl-reg-pass-lbl");
  if (regPassLbl) regPassLbl.innerText = t.regPassLabel;
  
  const regPassConfLbl = document.getElementById("lbl-reg-pass-conf-lbl");
  if (regPassConfLbl) regPassConfLbl.innerText = t.regPassConfLabel;
  
  const registerSubmitBtn = document.getElementById("btn-register-submit");
  if (registerSubmitBtn) registerSubmitBtn.innerText = t.registerSubmit;
  
  const linkGotoLogin = document.getElementById("link-goto-login");
  if (linkGotoLogin) linkGotoLogin.innerText = t.gotoLoginLink;
  
  const logoutBtn = document.getElementById("btn-logout");
  if (logoutBtn) logoutBtn.title = t.logoutTitle;

  translateWidgets();

  // Profile Settings Modal Translations
  const profSetTitle = document.getElementById("lbl-profile-settings-title");
  if (profSetTitle) profSetTitle.innerText = t.profileSettingsTitle;

  const profSetDesc = document.getElementById("lbl-profile-settings-desc");
  if (profSetDesc) profSetDesc.innerText = t.profileSettingsDesc;

  const themeSelectLbl = document.getElementById("lbl-sett-theme-select");
  if (themeSelectLbl) themeSelectLbl.innerText = t.lblThemeSelect;

  const profSetClose = document.getElementById("lbl-profile-settings-close");
  if (profSetClose) profSetClose.innerText = t.profileSettingsClose;

  const settNameLbl = document.getElementById("lbl-sett-name");
  if (settNameLbl) settNameLbl.innerText = t.settNameLabel;

  const settUserLbl = document.getElementById("lbl-sett-username");
  if (settUserLbl) settUserLbl.innerText = t.settUsernameLabel;

  const settChangePassSummary = document.getElementById("lbl-sett-change-pass");
  if (settChangePassSummary) settChangePassSummary.innerText = t.settChangePass;

  const oldPassIn = document.getElementById("sett-old-password");
  if (oldPassIn) oldPassIn.placeholder = t.settOldPassPlaceholder;

  const newPassIn = document.getElementById("sett-new-password");
  if (newPassIn) newPassIn.placeholder = t.settNewPassPlaceholder;

  const newPassConfIn = document.getElementById("sett-new-password-confirm");
  if (newPassConfIn) newPassConfIn.placeholder = t.settNewPassConfPlaceholder;

  const btnSavePass = document.getElementById("btn-save-password");
  if (btnSavePass) btnSavePass.innerText = t.btnSavePassword;

  const dangerTitle = document.getElementById("lbl-sett-danger-title");
  if (dangerTitle) dangerTitle.innerText = t.settDangerTitle;

  const dangerDesc = document.getElementById("lbl-sett-danger-desc");
  if (dangerDesc) dangerDesc.innerText = t.settDangerDesc;

  const btnDeleteAcc = document.getElementById("btn-delete-account");
  if (btnDeleteAcc) btnDeleteAcc.innerText = t.btnDeleteAccount;

  // Privacy Modal Translations
  const privTitle = document.getElementById("lbl-privacy-title");
  if (privTitle) privTitle.innerText = t.privacyTitle;

  const privClose = document.getElementById("lbl-privacy-close");
  if (privClose) privClose.innerText = t.privacyClose;

  const lnkFooterPrivacy = document.getElementById("lnk-footer-privacy");
  if (lnkFooterPrivacy) lnkFooterPrivacy.innerText = currentLang === "tr" ? "Gizlilik Politikası (Privacy Policy)" : "Privacy Policy";
}

// Toggle Language Button Handler
document.getElementById("btn-lang-toggle").onclick = () => {
  currentLang = currentLang === "en" ? "tr" : "en";
  localStorage.setItem("act_habit_tracker_lang", currentLang);
  
  translateUI();
  
  const dayNamesEN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const dayNamesTR = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  
  goals.forEach(goal => {
    goal.phases.forEach(phase => {
      phase.months.forEach(month => {
        month.weeks.forEach(week => {
          week.days.forEach((day, dIdx) => {
            day.name = currentLang === "tr" ? dayNamesTR[dIdx] : dayNamesEN[dIdx];
          });
        });
      });
    });
  });
  
  localStorage.setItem("act_habit_tracker_goals", JSON.stringify(goals));

  if (currentGoal) {
    renderAll();
  } else {
    showWelcome();
  }
};

/**
 * Dynamic Hierarchical Progress Rollup Calculation
 */
function calculateProgressRollup() {
  if (!currentGoal) return;

  let totalPhasesProgress = 0;

  currentGoal.phases.forEach(phase => {
    let totalMonthsProgress = 0;

    phase.months.forEach(month => {
      let totalWeeksProgress = 0;

      month.weeks.forEach(week => {
        let completedDaysInWeek = 0;

        week.days.forEach(day => {
          const totalHabits = day.habits.length;
          const completedHabits = day.habits.filter(h => h.completed).length;
          
          day.progress = totalHabits > 0 ? (completedHabits / totalHabits) * 100 : 0;
          day.completed = day.progress === 100;
          
          if (day.completed) {
            completedDaysInWeek++;
          }
        });

        week.progress = (completedDaysInWeek / 7) * 100;
        week.completed = week.progress === 100;
        totalWeeksProgress += week.progress;
      });

      month.progress = month.weeks.length > 0 ? (totalWeeksProgress / month.weeks.length) : 0;
      month.completed = month.progress === 100;
      totalMonthsProgress += month.progress;
    });

    phase.progress = phase.months.length > 0 ? (totalMonthsProgress / phase.months.length) : 0;
    phase.completed = phase.progress === 100;
    totalPhasesProgress += phase.progress;
  });

  currentGoal.progress = currentGoal.phases.length > 0 ? (totalPhasesProgress / currentGoal.phases.length) : 0;

  const streaks = calculateStreaks();
  currentGoal.streak = streaks.current;
  currentGoal.longestStreak = streaks.longest;
  currentGoal.totalCompletedDays = streaks.totalCompleted;
}

/**
 * Streak Calculation Algorithm
 */
function calculateStreaks() {
  const allDays = [];
  currentGoal.phases.forEach(phase => {
    phase.months.forEach(month => {
      month.weeks.forEach(week => {
        week.days.forEach(day => {
          allDays.push(day);
        });
      });
    });
  });

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let totalCompleted = 0;

  for (let i = 0; i < allDays.length; i++) {
    if (allDays[i].completed) {
      totalCompleted++;
      tempStreak++;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    } else {
      tempStreak = 0;
    }
  }

  let lastLoggedIdx = -1;
  for (let i = allDays.length - 1; i >= 0; i--) {
    const dayHasActivity = allDays[i].habits.some(h => h.completed) || allDays[i].completed;
    if (dayHasActivity) {
      lastLoggedIdx = i;
      break;
    }
  }

  if (lastLoggedIdx !== -1) {
    for (let i = lastLoggedIdx; i >= 0; i--) {
      if (allDays[i].completed) {
        currentStreak++;
      } else {
        break;
      }
    }
  }

  return {
    current: currentStreak,
    longest: longestStreak,
    totalCompleted: totalCompleted
  };
}

/**
 * Render Engine
 */
function renderAll() {
  if (!currentGoal) return;
  const t = TRANSLATIONS[currentLang];

  // 1. Render Hero Section
  document.getElementById("display-goal-title").innerText = currentGoal.goalTitle;
  document.getElementById("display-category-badge").innerText = currentGoal.categoryName;
  document.getElementById("display-duration").innerText = `${currentGoal.durationMonths} ${t.wizMonthsLabel}`;
  document.getElementById("display-streak-val").innerText = `${currentGoal.streak} ${currentLang === 'tr' ? 'Gün' : 'Days'}`;
  document.getElementById("display-progress-pct").innerText = `${Math.round(currentGoal.progress)}%`;
  document.getElementById("display-progress-fill").style.width = `${currentGoal.progress}%`;

  const activePhase = currentGoal.phases[activePhaseIdx];
  const activeMonth = activePhase.months[activeMonthIdx];
  const activeWeek = activeMonth.weeks[activeWeekIdx];
  const activeDay = activeWeek.days[activeDayIdx];

  const phaseWord = currentLang === "tr" ? "Aşama" : "Phase";
  const monthWord = currentLang === "tr" ? "Ay" : "Month";
  const weekWord = currentLang === "tr" ? "Hafta" : "Week";

  document.getElementById("display-current-week-label").innerText = `${phaseWord} ${activePhase.index}, ${monthWord} ${activeMonth.index}, ${weekWord} ${activeWeek.index}`;

  // 2. Render Phases Navigation
  const phasesNav = document.getElementById("phases-nav-list");
  phasesNav.innerHTML = "";
  currentGoal.phases.forEach((phase, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `phase-nav-btn ${idx === activePhaseIdx ? 'active' : ''}`;
    btn.onclick = () => {
      activePhaseIdx = idx;
      activeMonthIdx = 0;
      activeWeekIdx = 0;
      activeDayIdx = 0;
      showAddHabitForm = false;
      renderAll();
    };
    btn.innerHTML = `
      <div class="phase-nav-title">${phaseWord} ${phase.index}</div>
      <div class="phase-nav-desc">${phase.title.replace(/^Aşama \d+:\s*/i, "").replace(/^Phase \d+:\s*/i, "")}</div>
      <div class="phase-nav-progress">
        <div class="phase-nav-progress-fill" style="width: ${phase.progress}%"></div>
      </div>
    `;
    phasesNav.appendChild(btn);
  });

  // 3. Render Months Cards in Active Phase
  const monthsGrid = document.getElementById("months-list-grid");
  monthsGrid.innerHTML = "";
  activePhase.months.forEach((month, idx) => {
    const card = document.createElement("div");
    card.className = `glass-card month-card ${idx === activeMonthIdx ? 'active' : ''}`;
    card.onclick = () => {
      activeMonthIdx = idx;
      activeWeekIdx = 0;
      activeDayIdx = 0;
      showAddHabitForm = false;
      renderAll();
    };

    const targetItems = month.weeks.map(w => `
      <div class="month-target-item">
        <span class="month-target-dot" style="background: ${w.completed ? 'var(--accent-green)' : 'var(--accent-violet)'}"></span>
        <span style="${w.completed ? 'text-decoration: line-through; color: var(--text-dim);' : ''}">${w.title}</span>
      </div>
    `).join("");

    card.innerHTML = `
      <div class="month-card-header">
        <span class="month-card-title">${month.title}</span>
        <span class="month-card-progress">${Math.round(month.progress)}%</span>
      </div>
      <div class="month-target-list">
        ${targetItems}
      </div>
    `;
    monthsGrid.appendChild(card);
  });

  // 4. Render Weeks Tabs inside Selected Month
  document.getElementById("active-month-title-display").innerText = activeMonth.title;
  const weeksTabsRow = document.getElementById("weeks-tabs-row");
  weeksTabsRow.innerHTML = "";
  activeMonth.weeks.forEach((week, idx) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = `week-tab ${idx === activeWeekIdx ? 'active' : ''}`;
    tab.onclick = () => {
      activeWeekIdx = idx;
      activeDayIdx = 0;
      showAddHabitForm = false;
      renderAll();
    };
    tab.innerText = `${weekWord} ${week.index} (${Math.round(week.progress)}%)`;
    weeksTabsRow.appendChild(tab);
  });

  // 5. Render Day Selection Cards
  document.getElementById("active-week-indicator").innerText = `${weekWord} ${activeWeek.index} ${currentLang === 'tr' ? 'Hedefi' : 'Milestone'}: ${activeWeek.title}`;
  const daysCardsRow = document.getElementById("days-cards-row");
  daysCardsRow.innerHTML = "";
  activeWeek.days.forEach((day, idx) => {
    const dayCard = document.createElement("div");
    dayCard.className = `day-card ${idx === activeDayIdx ? 'active' : ''} ${day.completed ? 'completed' : ''}`;
    dayCard.onclick = () => {
      activeDayIdx = idx;
      showAddHabitForm = false;
      renderAll();
    };

    const progressDeg = (day.progress / 100) * 360;
    const progressColor = day.completed ? 'var(--accent-green)' : 'var(--accent-teal)';
    const radialBg = `conic-gradient(${progressColor} ${progressDeg}deg, rgba(255, 255, 255, 0.05) ${progressDeg}deg)`;

    dayCard.innerHTML = `
      <div class="day-name">${day.name.substring(0, 3)}</div>
      <div class="day-radial" style="background: ${radialBg}">
        <div class="day-radial-inner">${Math.round(day.progress)}%</div>
      </div>
    `;
    daysCardsRow.appendChild(dayCard);
  });

  // 6. Render Active Day's Habits Checklist
  document.getElementById("active-day-heading").innerText = `${activeDay.name} ${currentLang === 'tr' ? 'Alışkanlıkları' : "Daily Habits"}`;
  const habitsList = document.getElementById("habits-checklist-list");
  habitsList.innerHTML = "";
  
  if (activeDay.habits.length === 0 && !showAddHabitForm) {
    habitsList.innerHTML = `<p style="color: var(--text-dim); text-align: center; font-size: 0.9rem;">${t.noHabits}</p>`;
  } else {
    activeDay.habits.forEach((habit, idx) => {
      const row = document.createElement("div");
      row.className = "habit-row";
      
      const label = document.createElement("label");
      label.className = "habit-checkbox-label";
      
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "habit-checkbox";
      checkbox.checked = habit.completed;
      checkbox.onchange = (e) => {
        habit.completed = e.target.checked;
        if (e.target.checked) {
          checkbox.classList.add("checkbox-animate");
          setTimeout(() => checkbox.classList.remove("checkbox-animate"), 200);
        }
        saveState();
      };
      
      const text = document.createElement("span");
      text.className = "habit-text";
      text.innerText = habit.name;
      
      label.appendChild(checkbox);
      label.appendChild(text);
      
      const actionsDiv = document.createElement("div");
      actionsDiv.style.display = "flex";
      actionsDiv.style.gap = "0.5rem";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "edit-milestone-btn";
      editBtn.innerText = t.renameBtn;
      editBtn.onclick = () => {
        openEditModal(t.renameHabitTitle, t.renameHabitLabel, habit, "name");
      };

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "edit-milestone-btn";
      deleteBtn.style.color = "var(--accent-red)";
      deleteBtn.innerText = t.deleteBtn;
      deleteBtn.onclick = () => {
        const deleteFromAll = confirm(currentLang === 'tr' ?
          `"${habit.name}" alışkanlığı silinsin mi?\n\nTüm haftadan silmek için 'Tamam'ı, sadece bugünden silmek için 'İptal'i seçin.` :
          `Delete habit: "${habit.name}"?\n\nClick 'OK' to delete from ALL days this week, click 'Cancel' to delete from today only.`
        );
        
        if (deleteFromAll) {
          const nameToDelete = habit.name;
          activeWeek.days.forEach(d => {
            d.habits = d.habits.filter(h => h.name !== nameToDelete);
          });
        } else {
          activeDay.habits.splice(idx, 1);
        }
        saveState();
      };

      actionsDiv.appendChild(editBtn);
      actionsDiv.appendChild(deleteBtn);

      row.appendChild(label);
      row.appendChild(actionsDiv);
      habitsList.appendChild(row);
    });
  }

  // Render Inline Add Habit Form Row at the bottom of the checklist
  if (showAddHabitForm) {
    const formRow = document.createElement("div");
    formRow.className = "habit-row";
    formRow.style.flexDirection = "column";
    formRow.style.alignItems = "stretch";
    formRow.style.gap = "0.75rem";
    formRow.style.border = "1px dashed var(--accent-teal)";
    formRow.style.background = "rgba(0, 242, 254, 0.02)";
    
    formRow.innerHTML = `
      <div style="display: flex; gap: 0.5rem; width: 100%;">
        <input type="text" id="input-new-habit-name" class="form-control" placeholder="${t.addHabitPlaceholder}" style="flex: 1; padding: 0.4rem 0.75rem; font-size: 0.9rem;" required>
        <button type="button" id="btn-add-habit-save" class="btn btn-primary" style="font-size: 0.8rem; padding: 0.4rem 0.75rem;">${t.addHabitAdd}</button>
        <button type="button" id="btn-add-habit-cancel" class="btn btn-secondary" style="font-size: 0.8rem; padding: 0.4rem 0.75rem;">${t.addHabitCancel}</button>
      </div>
      <div style="display: flex; gap: 0.5rem; align-items: center; padding-left: 0.25rem;">
        <input type="checkbox" id="check-new-habit-all-week" checked style="cursor: pointer; width: 14px; height: 14px; accent-color: var(--accent-teal);">
        <label for="check-new-habit-all-week" style="font-size: 0.8rem; color: var(--text-muted); cursor: pointer; user-select: none;">${t.addHabitApplyAll}</label>
      </div>
    `;
    habitsList.appendChild(formRow);

    setTimeout(() => {
      const input = document.getElementById("input-new-habit-name");
      if (input) {
        input.focus();
        input.onkeydown = (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            const btnSave = document.getElementById("btn-add-habit-save");
            if (btnSave) btnSave.click();
          }
        };
      }
    }, 50);

    document.getElementById("btn-add-habit-cancel").onclick = () => {
      showAddHabitForm = false;
      renderAll();
    };

    document.getElementById("btn-add-habit-save").onclick = () => {
      const newName = document.getElementById("input-new-habit-name").value.trim();
      if (!newName) {
        alert(t.addHabitEmptyAlert);
        return;
      }
      
      const applyAll = document.getElementById("check-new-habit-all-week").checked;

      if (applyAll) {
        activeWeek.days.forEach(d => {
          if (!d.habits.some(h => h.name.toLowerCase() === newName.toLowerCase())) {
            d.habits.push({ name: newName, completed: false });
          }
        });
      } else {
        if (!activeDay.habits.some(h => h.name.toLowerCase() === newName.toLowerCase())) {
          activeDay.habits.push({ name: newName, completed: false });
        }
      }

      showAddHabitForm = false;
      saveState();
    };
  }

  // Gather all days and weeks for analytics
  const allDays = [];
  const allWeeks = [];
  currentGoal.phases.forEach(phase => {
    phase.months.forEach(month => {
      month.weeks.forEach(week => {
        allWeeks.push(week);
        week.days.forEach(day => {
          allDays.push(day);
        });
      });
    });
  });

  // Render Sidebar Analytics
  document.getElementById("stat-total-completions").innerText = currentGoal.totalCompletedDays || 0;
  
  const totalAvg = allDays.length > 0 ? (allDays.reduce((acc, d) => acc + d.progress, 0) / allDays.length) : 0;
  document.getElementById("stat-avg-completion").innerText = `${Math.round(totalAvg)}%`;
  document.getElementById("stat-longest-streak").innerText = `${currentGoal.longestStreak || 0}d`;
  
  const completedWeeks = allWeeks.filter(w => w.completed).length;
  document.getElementById("stat-active-weeks").innerText = `${completedWeeks} / ${allWeeks.length}`;

  // Render Completion Chart
  const chartContainer = document.getElementById("completion-chart");
  chartContainer.innerHTML = "";
  
  activePhase.months.forEach((month, mIdx) => {
    month.weeks.forEach((week, wIdx) => {
      const bar = document.createElement("div");
      bar.className = "chart-bar";
      
      const heightVal = Math.max(4, week.progress);
      bar.style.height = "100%";
      
      const tooltipWord = currentLang === 'tr' ? 'A' : 'M';
      const tooltipWeekWord = currentLang === 'tr' ? 'H' : 'W';
      bar.innerHTML = `
        <div class="chart-bar-fill" style="height: ${heightVal}%"></div>
        <div class="chart-tooltip">${tooltipWord}${month.index} ${tooltipWeekWord}${week.index}: ${Math.round(week.progress)}%</div>
      `;
      chartContainer.appendChild(bar);
    });
  });
}

/**
 * Edit Modals & Customization
 */
function openEditModal(title, label, targetObj, fieldKey) {
  editingTargetObj = { targetObj, fieldKey };
  document.getElementById("edit-modal-title").innerText = title;
  document.getElementById("edit-modal-label").innerText = label;
  
  const input = document.getElementById("edit-modal-input");
  input.value = targetObj[fieldKey];
  
  editModal.classList.add("active");
  input.focus();
}

function bindEvents() {
  // Bind Language Toggle
  const btnLangToggle = document.getElementById("btn-lang-toggle");
  if (btnLangToggle) {
    btnLangToggle.onclick = () => {
      currentLang = currentLang === "en" ? "tr" : "en";
      localStorage.setItem("act_habit_tracker_lang", currentLang);
      translateUI();
      
      const dayNamesEN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
      const dayNamesTR = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
      
      goals.forEach(goal => {
        if (goal && Array.isArray(goal.phases)) {
          goal.phases.forEach(phase => {
            if (phase && Array.isArray(phase.months)) {
              phase.months.forEach(month => {
                if (month && Array.isArray(month.weeks)) {
                  month.weeks.forEach(week => {
                    if (week && Array.isArray(week.days)) {
                      week.days.forEach((day, dIdx) => {
                        day.name = currentLang === "tr" ? dayNamesTR[dIdx] : dayNamesEN[dIdx];
                      });
                    }
                  });
                }
              });
            }
          });
        }
      });
      
      localStorage.setItem("act_habit_tracker_goals", JSON.stringify(goals));
      if (currentGoal) {
        renderAll();
      } else {
        showWelcome();
      }
    };
  }

  // Bind edit milestone modals
  const btnCloseEdit = document.getElementById("btn-close-edit");
  if (btnCloseEdit) {
    btnCloseEdit.onclick = () => {
      if (editModal) editModal.classList.remove("active");
      editingTargetObj = null;
    };
  }

  const btnSubmitEdit = document.getElementById("btn-submit-edit");
  if (btnSubmitEdit) {
    btnSubmitEdit.onclick = () => {
      const editInput = document.getElementById("edit-modal-input");
      const inputVal = editInput ? editInput.value.trim() : "";
      if (inputVal && editingTargetObj) {
        editingTargetObj.targetObj[editingTargetObj.fieldKey] = inputVal;
        if (editModal) editModal.classList.remove("active");
        editingTargetObj = null;
        saveState();
      }
    };
  }

  const btnEditMonthTitle = document.getElementById("btn-edit-month-title");
  if (btnEditMonthTitle) {
    btnEditMonthTitle.onclick = () => {
      if (!currentGoal) return;
      const t = TRANSLATIONS[currentLang];
      const month = currentGoal.phases[activePhaseIdx].months[activeMonthIdx];
      openEditModal(t.editMonthTitle, t.editMonthLabel, month, "title");
    };
  }

  const btnEditWeekTarget = document.getElementById("btn-edit-week-target");
  if (btnEditWeekTarget) {
    btnEditWeekTarget.onclick = () => {
      if (!currentGoal) return;
      const t = TRANSLATIONS[currentLang];
      const week = currentGoal.phases[activePhaseIdx].months[activeMonthIdx].weeks[activeWeekIdx];
      openEditModal(t.editWeekTitle, t.editWeekLabel, week, "title");
    };
  }

  const btnAddHabitTrigger = document.getElementById("btn-add-habit-trigger");
  if (btnAddHabitTrigger) {
    btnAddHabitTrigger.onclick = () => {
      if (!currentGoal) return;
      showAddHabitForm = true;
      renderAll();
    };
  }

  // Prevent page reload on Enter in input fields
  const goalTitleInput = document.getElementById("input-goal-title");
  if (goalTitleInput) {
    goalTitleInput.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const btnSubmitWizard = document.getElementById("btn-submit-wizard");
        if (btnSubmitWizard) btnSubmitWizard.click();
      }
    };
  }

  const customMonthsInput = document.getElementById("input-custom-months");
  if (customMonthsInput) {
    customMonthsInput.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const btnSubmitWizard = document.getElementById("btn-submit-wizard");
        if (btnSubmitWizard) btnSubmitWizard.click();
      }
    };
  }

  const editModalInput = document.getElementById("edit-modal-input");
  if (editModalInput) {
    editModalInput.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const btnSubmitEdit = document.getElementById("btn-submit-edit");
        if (btnSubmitEdit) btnSubmitEdit.click();
      }
    };
  }

  // Wizard Bindings
  const btnNewGoal = document.getElementById("btn-new-goal");
  if (btnNewGoal) btnNewGoal.onclick = openWizard;

  const btnStartWizard = document.getElementById("btn-start-wizard");
  if (btnStartWizard) btnStartWizard.onclick = openWizard;

  const btnCloseWizard = document.getElementById("btn-close-wizard");
  if (btnCloseWizard) {
    btnCloseWizard.onclick = () => {
      if (wizardModal) wizardModal.classList.remove("active");
    };
  }

  if (checkCustomMonths) {
    checkCustomMonths.onchange = (e) => {
      const el3 = document.getElementById("label-dur-3");
      const el6 = document.getElementById("label-dur-6");
      const el12 = document.getElementById("label-dur-12");
      if (e.target.checked) {
        if (inputCustomMonths) inputCustomMonths.style.display = "block";
        if (el3) el3.style.opacity = "0.5";
        if (el6) el6.style.opacity = "0.5";
        if (el12) el12.style.opacity = "0.5";
      } else {
        if (inputCustomMonths) inputCustomMonths.style.display = "none";
        if (el3) el3.style.opacity = "1";
        if (el6) el6.style.opacity = "1";
        if (el12) el12.style.opacity = "1";
      }
    };
  }

  const durationCards = document.querySelectorAll(".radio-group .radio-card");
  durationCards.forEach(card => {
    card.onclick = () => {
      durationCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      const rInput = card.querySelector("input");
      if (rInput) rInput.checked = true;
      
      if (checkCustomMonths) checkCustomMonths.checked = false;
      if (inputCustomMonths) inputCustomMonths.style.display = "none";
      const el3 = document.getElementById("label-dur-3");
      const el6 = document.getElementById("label-dur-6");
      const el12 = document.getElementById("label-dur-12");
      if (el3) el3.style.opacity = "1";
      if (el6) el6.style.opacity = "1";
      if (el12) el12.style.opacity = "1";
    };
  });

  const categoryCards = document.querySelectorAll(".category-grid .category-card");
  categoryCards.forEach(card => {
    card.onclick = () => {
      categoryCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      const rInput = card.querySelector("input");
      if (rInput) rInput.checked = true;
    };
  });

  const btnSubmitWizard = document.getElementById("btn-submit-wizard");
  if (btnSubmitWizard) {
    btnSubmitWizard.onclick = () => {
      const t = TRANSLATIONS[currentLang];
      const goalTitle = inputGoalTitle ? inputGoalTitle.value.trim() : "";
      if (!goalTitle) {
        alert(t.goalTitleAlert);
        return;
      }

      const activeCatCard = document.querySelector(".category-grid .category-card.active input");
      const category = activeCatCard ? activeCatCard.value : "custom";

      let duration = 12;
      if (checkCustomMonths && checkCustomMonths.checked) {
        duration = inputCustomMonths ? (parseInt(inputCustomMonths.value) || 9) : 9;
      } else {
        const activeDurCard = document.querySelector(".radio-group .radio-card.active input");
        duration = activeDurCard ? parseInt(activeDurCard.value) : 12;
      }

      if (duration < 1 || duration > 36) {
        alert(t.durationAlert);
        return;
      }

      try {
        if (typeof generateBreakdown === 'function') {
          currentGoal = generateBreakdown(goalTitle, category, duration, currentLang);
          currentGoal.id = "goal_" + Date.now();
          if (!Array.isArray(goals)) {
            goals = [];
          }
          goals.push(currentGoal);

          activePhaseIdx = 0;
          activeMonthIdx = 0;
          activeWeekIdx = 0;
          activeDayIdx = 0;
          showAddHabitForm = false;
          
          if (wizardModal) wizardModal.classList.remove("active");
          saveState();
          showDashboard();
        } else {
          console.error("generateBreakdown engine not loaded!");
          alert("Goal generator failed to load. Please refresh.");
        }
      } catch (err) {
        alert("Generation Error: " + err.message + "\nStack: " + err.stack);
        console.error(err);
      }
    };
  }

  // Reset Active Goal
  const btnReset = document.getElementById("btn-reset");
  if (btnReset) {
    btnReset.onclick = () => {
      if (currentGoal) {
        deleteGoal(currentGoal.id);
      }
    };
  }

  // My Goals menu triggers
  const btnMyGoals = document.getElementById("btn-my-goals");
  if (btnMyGoals) {
    btnMyGoals.onclick = () => {
      const modal = document.getElementById("my-goals-modal");
      if (modal) modal.classList.add("active");
      renderMyGoalsModalList();
    };
  }

  const btnCloseMyGoals = document.getElementById("btn-close-my-goals");
  if (btnCloseMyGoals) {
    btnCloseMyGoals.onclick = closeMyGoalsModal;
  }

  const btnMyGoalsNew = document.getElementById("btn-my-goals-new");
  if (btnMyGoalsNew) {
    btnMyGoalsNew.onclick = () => {
      closeMyGoalsModal();
      openWizard();
    };
  }

  // Auth page links
  const linkGotoRegister = document.getElementById("link-goto-register");
  if (linkGotoRegister) linkGotoRegister.onclick = (e) => { e.preventDefault(); showRegisterCard(); };
  
  const linkGotoLogin = document.getElementById("link-goto-login");
  if (linkGotoLogin) linkGotoLogin.onclick = (e) => { e.preventDefault(); showLoginCard(); };
  
  const btnRegisterSubmit = document.getElementById("btn-register-submit");
  if (btnRegisterSubmit) btnRegisterSubmit.onclick = handleRegister;
  
  const btnLoginSubmit = document.getElementById("btn-login-submit");
  if (btnLoginSubmit) btnLoginSubmit.onclick = handleLogin;
  
  const btnLogout = document.getElementById("btn-logout");
  if (btnLogout) btnLogout.onclick = handleLogout;
  
  // Home Navigation via Logo Group
  const btnLogoHome = document.getElementById("btn-logo-home");
  if (btnLogoHome) {
    btnLogoHome.onclick = () => {
      if (currentUser) {
        showWelcome();
      }
    };
  }

  const regInputs = ["reg-name", "reg-surname", "reg-username", "reg-password", "reg-password-confirm"];
  regInputs.forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleRegister();
        }
      };
    }
  });

  const loginInputs = ["login-username", "login-password"];
  loginInputs.forEach(id => {
    const input = document.getElementById(id);
    if (input) {
      input.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleLogin();
        }
      };
    }
  });
}

function closeMyGoalsModal() {
  const modal = document.getElementById("my-goals-modal");
  if (modal) modal.classList.remove("active");
}

function openWizard() {
  if (inputGoalTitle) inputGoalTitle.value = "";
  if (checkCustomMonths) checkCustomMonths.checked = false;
  if (inputCustomMonths) {
    inputCustomMonths.style.display = "none";
    inputCustomMonths.value = "9";
  }
  if (wizardModal) wizardModal.classList.add("active");
}

function hashPassword(pwd) {
  let hash = 0;
  for (let i = 0; i < pwd.length; i++) {
    hash = (hash << 5) - hash + pwd.charCodeAt(i);
    hash |= 0;
  }
  return String(hash);
}

// ==========================================
// SUPPORTING WIDGETS LOGIC
// ==========================================

function translateWidgets() {
  const t = TRANSLATIONS[currentLang];

  const widgetsTitle = document.getElementById("lbl-widgets-title");
  if (widgetsTitle) widgetsTitle.innerText = t.lblWidgetsTitle;

  const wBookTitle = document.getElementById("lbl-widget-book-title");
  if (wBookTitle) wBookTitle.innerText = t.widgetBookTitle;

  const wWaterTitle = document.getElementById("lbl-widget-water-title");
  if (wWaterTitle) wWaterTitle.innerText = t.widgetWaterTitle;

  const wRunTitle = document.getElementById("lbl-widget-run-title");
  if (wRunTitle) wRunTitle.innerText = t.widgetRunTitle;

  const wCustomTitle = document.getElementById("lbl-widget-custom-title");
  if (wCustomTitle) wCustomTitle.innerText = t.widgetCustomTitle;

  const wWaterSetupDesc = document.getElementById("lbl-water-setup-desc");
  if (wWaterSetupDesc) wWaterSetupDesc.innerText = t.lblWaterSetupDesc;

  const btnCalcWater = document.getElementById("btn-calculate-water");
  if (btnCalcWater) btnCalcWater.innerText = t.btnCalculateWater;

  const btnRecalcWater = document.getElementById("btn-recalculate-water");
  if (btnRecalcWater) btnRecalcWater.innerText = t.btnRecalculateWater;

  const btnSaveBk = document.getElementById("btn-save-book");
  if (btnSaveBk) btnSaveBk.innerText = t.btnSaveBook;

  const btnSaveCustomFoc = document.getElementById("btn-save-custom-focus");
  if (btnSaveCustomFoc) btnSaveCustomFoc.innerText = t.btnSaveCustomFocus;

  const bookTitleIn = document.getElementById("book-title-input");
  if (bookTitleIn) bookTitleIn.placeholder = t.bookPlaceholder;

  const bookPageCur = document.getElementById("book-page-current");
  if (bookPageCur) bookPageCur.placeholder = t.bookPageCurrent;

  const bookPageTot = document.getElementById("book-page-total");
  if (bookPageTot) bookPageTot.placeholder = t.bookPageTotal;

  const waterHeightIn = document.getElementById("water-height");
  if (waterHeightIn) waterHeightIn.placeholder = currentLang === "tr" ? "Boy (cm)" : "Height (cm)";

  const waterWeightIn = document.getElementById("water-weight");
  if (waterWeightIn) waterWeightIn.placeholder = currentLang === "tr" ? "Kilo (kg)" : "Weight (kg)";

  const runStepsIn = document.getElementById("run-steps-input");
  if (runStepsIn) runStepsIn.placeholder = t.runStepsPlaceholder;

  const runKmIn = document.getElementById("run-km-input");
  if (runKmIn) runKmIn.placeholder = t.runKmPlaceholder;

  const customFocusTitleIn = document.getElementById("custom-focus-title");
  if (customFocusTitleIn) customFocusTitleIn.placeholder = t.focusTitlePlaceholder;

  const customFocusTargetIn = document.getElementById("custom-focus-target");
  if (customFocusTargetIn) customFocusTargetIn.placeholder = t.focusTargetPlaceholder;

  const btnAddWater250 = document.getElementById("btn-add-water-250");
  if (btnAddWater250) btnAddWater250.innerText = t.waterCups;

  const btnAddWater500 = document.getElementById("btn-add-water-500");
  if (btnAddWater500) btnAddWater500.innerText = t.waterBottles;

  const btnAddRun = document.getElementById("btn-add-run-data");
  if (btnAddRun) btnAddRun.innerText = currentLang === "tr" ? "Ekle" : "Add";
}

function loadWidgetState() {
  if (!currentUser) return;
  
  const key = "act_habit_tracker_widgets_" + currentUser.username;
  const saved = localStorage.getItem(key);
  
  let state = null;
  if (saved) {
    try {
      state = JSON.parse(saved);
    } catch (e) {
      console.error("Failed to parse widget state", e);
    }
  }
  
  const defaultState = {
    lastResetDate: "",
    book: { title: "", current: 0, total: 100, coverBase64: "" },
    water: { height: 0, weight: 0, target: 2000, logged: 0, bmi: 0, bmiStatus: "bmiNormal" },
    run: { steps: 0, km: 0 },
    customFocus: { title: "", target: 10, count: 0, active: false }
  };
  
  widgetState = Object.assign({}, defaultState, state);
  
  // Date based daily resets
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const today = `${year}-${month}-${day}`;
  if (widgetState.lastResetDate !== today) {
    console.log("Daily reset triggered for widgets. Today is:", today);
    widgetState.water.logged = 0;
    widgetState.run.steps = 0;
    widgetState.run.km = 0;
    widgetState.customFocus.count = 0;
    widgetState.lastResetDate = today;
    saveWidgetState();
  } else {
    renderWidgets();
  }
}

function saveWidgetState() {
  if (currentUser && widgetState) {
    const key = "act_habit_tracker_widgets_" + currentUser.username;
    localStorage.setItem(key, JSON.stringify(widgetState));
    renderWidgets();
  }
}

function renderWidgets() {
  if (!widgetState) return;
  const t = TRANSLATIONS[currentLang];

  // 1. Render Book Tracker Widget
  const book = widgetState.book;
  document.getElementById("book-title-input").value = book.title;
  document.getElementById("book-page-current").value = book.current > 0 ? book.current : "";
  document.getElementById("book-page-total").value = book.total;
  
  const bookProgress = book.total > 0 ? Math.min(100, Math.round((book.current / book.total) * 100)) : 0;
  document.getElementById("book-progress-fill").style.width = bookProgress + "%";
  document.getElementById("lbl-book-progress-text").innerText = t.lblBookProgress + bookProgress + "%";
  
  const preview = document.getElementById("book-cover-preview");
  if (book.coverBase64) {
    preview.style.backgroundImage = `url(${book.coverBase64})`;
    preview.querySelector("span").style.display = "none";
  } else {
    preview.style.backgroundImage = "none";
    preview.querySelector("span").style.display = "block";
    preview.querySelector("span").innerText = currentLang === 'tr' ? "+ Görsel Ekle" : "+ Add Cover";
  }

  // 2. Render Water Tracker Widget
  const water = widgetState.water;
  const setupContainer = document.getElementById("water-setup-container");
  const activeContainer = document.getElementById("water-active-container");
  
  if (water.height > 0 && water.weight > 0) {
    setupContainer.style.display = "none";
    activeContainer.style.display = "flex";
    
    const bmiVal = Math.round(water.bmi * 100) / 100;
    const statusText = t[water.bmiStatus] || water.bmiStatus;
    
    document.getElementById("lbl-bmi-val").innerText = `${t.lblBmiVal}${bmiVal}`;
    const badge = document.getElementById("lbl-bmi-status");
    badge.innerText = statusText;
    
    badge.className = "badge";
    if (water.bmiStatus === "bmiNormal") {
      badge.classList.add("badge-teal");
    } else if (water.bmiStatus === "bmiUnderweight") {
      badge.classList.add("badge-purple");
    } else {
      badge.style.background = "rgba(245, 158, 11, 0.08)";
      badge.style.borderColor = "rgba(245, 158, 11, 0.2)";
      badge.style.color = "var(--accent-orange)";
    }
    
    document.getElementById("water-logged-val").innerText = water.logged;
    document.getElementById("water-target-val").innerText = `/ ${water.target} ml`;
    
    const waterProgress = Math.min(100, Math.round((water.logged / water.target) * 100));
    document.getElementById("water-progress-fill").style.width = waterProgress + "%";
  } else {
    setupContainer.style.display = "flex";
    activeContainer.style.display = "none";
    document.getElementById("water-height").value = "";
    document.getElementById("water-weight").value = "";
  }

  // 3. Render Walk/Run Tracker Widget
  const run = widgetState.run;
  document.getElementById("run-steps-val").innerText = run.steps.toLocaleString();
  document.getElementById("run-km-val").innerText = run.km.toFixed(2);

  // 4. Render Custom Focus Task Widget
  const focus = widgetState.customFocus;
  const activeFocusContainer = document.getElementById("custom-focus-active-container");
  
  if (focus.active) {
    activeFocusContainer.style.display = "flex";
    document.getElementById("display-custom-focus-title").innerText = focus.title;
    document.getElementById("custom-focus-count-val").innerText = focus.count;
    document.getElementById("custom-focus-target-val-label").innerText = focus.target;
    
    const focusProgress = Math.min(100, Math.round((focus.count / focus.target) * 100));
    document.getElementById("custom-focus-progress-fill").style.width = focusProgress + "%";
  } else {
    activeFocusContainer.style.display = "none";
    document.getElementById("custom-focus-title").value = "";
    document.getElementById("custom-focus-target").value = "";
  }
}

function bindWidgetEvents() {
  // 1. Book Cover Click file selection
  const bookCoverTrigger = document.getElementById("book-cover-trigger");
  const bookCoverInput = document.getElementById("book-cover-input");
  if (bookCoverTrigger && bookCoverInput) {
    bookCoverTrigger.onclick = () => bookCoverInput.click();
    bookCoverInput.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          widgetState.book.coverBase64 = event.target.result;
          saveWidgetState();
        };
        reader.readAsDataURL(file);
      }
    };
  }

  // 2. Save Book Info
  const btnSaveBook = document.getElementById("btn-save-book");
  if (btnSaveBook) {
    btnSaveBook.onclick = () => {
      const title = document.getElementById("book-title-input").value.trim();
      const current = parseInt(document.getElementById("book-page-current").value) || 0;
      const total = parseInt(document.getElementById("book-page-total").value) || 100;
      
      widgetState.book.title = title;
      widgetState.book.current = Math.max(0, current);
      widgetState.book.total = Math.max(1, total);
      saveWidgetState();
    };
  }

  // 3. Water calculation (Height/Weight -> BMI -> Target)
  const btnCalculateWater = document.getElementById("btn-calculate-water");
  if (btnCalculateWater) {
    btnCalculateWater.onclick = () => {
      const height = parseFloat(document.getElementById("water-height").value) || 0;
      const weight = parseFloat(document.getElementById("water-weight").value) || 0;
      
      if (height < 50 || weight < 10) {
        alert(currentLang === 'tr' ? 'Lütfen geçerli boy ve kilo değerleri girin!' : 'Please enter valid height and weight values!');
        return;
      }
      
      const heightM = height / 100;
      const bmi = weight / (heightM * heightM);
      let target = Math.round(weight * 35);
      let status = "bmiNormal";
      
      if (bmi < 18.5) {
        status = "bmiUnderweight";
        target = Math.round(weight * 30);
      } else if (bmi >= 18.5 && bmi < 25) {
        status = "bmiNormal";
        target = Math.round(weight * 35);
      } else if (bmi >= 25 && bmi < 30) {
        status = "bmiOverweight";
        target = Math.round(weight * 38);
      } else {
        status = "bmiObese";
        target = Math.round(weight * 40);
      }
      
      target = Math.max(1500, target);
      
      widgetState.water.height = height;
      widgetState.water.weight = weight;
      widgetState.water.bmi = bmi;
      widgetState.water.bmiStatus = status;
      widgetState.water.target = target;
      
      saveWidgetState();
    };
  }

  // 4. Recalculate Water
  const btnRecalculateWater = document.getElementById("btn-recalculate-water");
  if (btnRecalculateWater) {
    btnRecalculateWater.onclick = () => {
      widgetState.water.height = 0;
      widgetState.water.weight = 0;
      saveWidgetState();
    };
  }

  // 5. Add Water Buttons
  const btnAddWater250 = document.getElementById("btn-add-water-250");
  if (btnAddWater250) {
    btnAddWater250.onclick = () => {
      widgetState.water.logged = Math.min(widgetState.water.target * 2, widgetState.water.logged + 250);
      saveWidgetState();
    };
  }

  const btnAddWater500 = document.getElementById("btn-add-water-500");
  if (btnAddWater500) {
    btnAddWater500.onclick = () => {
      widgetState.water.logged = Math.min(widgetState.water.target * 2, widgetState.water.logged + 500);
      saveWidgetState();
    };
  }

  const btnResetWater = document.getElementById("btn-reset-water");
  if (btnResetWater) {
    btnResetWater.onclick = () => {
      widgetState.water.logged = 0;
      saveWidgetState();
    };
  }

  // 6. Step/KM Tracker Buttons
  const btnAddRunData = document.getElementById("btn-add-run-data");
  if (btnAddRunData) {
    btnAddRunData.onclick = () => {
      const stepsIn = document.getElementById("run-steps-input");
      const kmIn = document.getElementById("run-km-input");
      const steps = parseInt(stepsIn.value) || 0;
      const km = parseFloat(kmIn.value) || 0;
      
      widgetState.run.steps = Math.max(0, widgetState.run.steps + steps);
      widgetState.run.km = Math.max(0, widgetState.run.km + km);
      
      stepsIn.value = "";
      kmIn.value = "";
      saveWidgetState();
    };
  }

  const btnResetRun = document.getElementById("btn-reset-run");
  if (btnResetRun) {
    btnResetRun.onclick = () => {
      widgetState.run.steps = 0;
      widgetState.run.km = 0;
      saveWidgetState();
    };
  }

  // 7. Save Custom Focus
  const btnSaveCustomFocus = document.getElementById("btn-save-custom-focus");
  if (btnSaveCustomFocus) {
    btnSaveCustomFocus.onclick = () => {
      const title = document.getElementById("custom-focus-title").value.trim();
      const target = parseInt(document.getElementById("custom-focus-target").value) || 10;
      
      if (!title) {
        alert(currentLang === 'tr' ? 'Lütfen bir görev adı girin!' : 'Please enter a task name!');
        return;
      }
      
      widgetState.customFocus.title = title;
      widgetState.customFocus.target = Math.max(1, target);
      widgetState.customFocus.count = 0;
      widgetState.customFocus.active = true;
      saveWidgetState();
    };
  }

  // 8. Custom Focus Counters
  const btnCustomFocusDec = document.getElementById("btn-custom-focus-dec");
  if (btnCustomFocusDec) {
    btnCustomFocusDec.onclick = () => {
      widgetState.customFocus.count = Math.max(0, widgetState.customFocus.count - 1);
      saveWidgetState();
    };
  }

  const btnCustomFocusInc = document.getElementById("btn-custom-focus-inc");
  if (btnCustomFocusInc) {
    btnCustomFocusInc.onclick = () => {
      widgetState.customFocus.count = Math.min(widgetState.customFocus.target * 2, widgetState.customFocus.count + 1);
      saveWidgetState();
    };
  }

  // Prevent enter key page reloads on all widget inputs
  const widgetInputs = [
    "book-title-input", "book-page-current", "book-page-total",
    "water-height", "water-weight",
    "run-steps-input", "run-km-input",
    "custom-focus-title", "custom-focus-target"
  ];
  widgetInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          if (id.startsWith("book-")) {
            const btn = document.getElementById("btn-save-book");
            if (btn) btn.click();
          } else if (id.startsWith("water-")) {
            const btn = document.getElementById("btn-calculate-water");
            if (btn) btn.click();
          } else if (id.startsWith("run-")) {
            const btn = document.getElementById("btn-add-run-data");
            if (btn) btn.click();
          } else if (id.startsWith("custom-focus-")) {
            const btn = document.getElementById("btn-save-custom-focus");
            if (btn) btn.click();
          }
        }
      });
    }
  });
}

// ==========================================
// PROFILE & SETTINGS / PRIVACY LOGIC
// ==========================================

function openProfileSettingsModal() {
  if (!currentUser) return;
  
  // Populate user data
  const fullName = `${currentUser.name} ${currentUser.surname}`;
  document.getElementById("sett-display-fullname").innerText = fullName;
  document.getElementById("sett-display-username").innerText = currentUser.username;
  
  // Clear password inputs and collapse details
  document.getElementById("sett-old-password").value = "";
  document.getElementById("sett-new-password").value = "";
  document.getElementById("sett-new-password-confirm").value = "";
  
  const details = document.querySelector("#profile-settings-modal details");
  if (details) details.removeAttribute("open");
  
  const modal = document.getElementById("profile-settings-modal");
  if (modal) modal.classList.add("active");
}

function closeProfileSettingsModal() {
  const modal = document.getElementById("profile-settings-modal");
  if (modal) modal.classList.remove("active");
}

function openPrivacyModal() {
  const modal = document.getElementById("privacy-modal");
  if (modal) modal.classList.add("active");
}

function closePrivacyModal() {
  const modal = document.getElementById("privacy-modal");
  if (modal) modal.classList.remove("active");
}

async function handleSavePassword() {
  const t = TRANSLATIONS[currentLang];
  const oldPass = document.getElementById("sett-old-password").value;
  const newPass = document.getElementById("sett-new-password").value;
  const newPassConf = document.getElementById("sett-new-password-confirm").value;

  if (!oldPass || !newPass || !newPassConf) {
    alert(t.passwordUpdateErrorFields);
    return;
  }

  if (newPass !== newPassConf) {
    alert(t.passwordUpdateErrorMismatch);
    return;
  }

  // Validate old password
  if (hashPassword(oldPass) !== currentUser.passwordHash) {
    alert(t.passwordUpdateErrorIncorrect);
    return;
  }

  // Ensure new password is not the same as the current password
  if (hashPassword(newPass) === currentUser.passwordHash) {
    alert(t.passwordUpdateErrorSame);
    return;
  }

  // Update profile
  const profiles = getProfiles();
  const index = profiles.findIndex(p => p.username.toLowerCase() === currentUser.username.toLowerCase());
  if (index !== -1) {
    const newHash = hashPassword(newPass);
    profiles[index].passwordHash = newHash;
    localStorage.setItem("act_habit_tracker_profiles", JSON.stringify(profiles));
    currentUser.passwordHash = newHash;

    // Update on Supabase in background
    if (!localMode) {
      try {
        await supabaseClient.from('profiles')
          .update({ password_hash: newHash })
          .eq('username', currentUser.username.toLowerCase());
      } catch (e) {
        console.error("Failed to update password on Supabase:", e);
      }
    }

    alert(t.passwordUpdateSuccess);
    
    // Collapse details
    const details = document.querySelector("#profile-settings-modal details");
    if (details) details.removeAttribute("open");
  }
}

async function handleDeleteAccount() {
  const t = TRANSLATIONS[currentLang];
  
  // Double confirmation
  const confirm1 = confirm(t.deleteAccountConfirm1);
  if (!confirm1) return;

  const promptPassword = prompt(t.deleteAccountConfirmPassword);
  if (!promptPassword) return; // Cancelled

  if (hashPassword(promptPassword) !== currentUser.passwordHash) {
    alert(t.deleteAccountErrorPassword);
    return;
  }

  // Perform data deletion!
  const username = currentUser.username;
  
  // 1. Remove from profiles
  const profiles = getProfiles();
  const filteredProfiles = profiles.filter(p => p.username.toLowerCase() !== username.toLowerCase());
  localStorage.setItem("act_habit_tracker_profiles", JSON.stringify(filteredProfiles));

  // 2. Clear goals data
  localStorage.removeItem(`act_habit_tracker_goals_${username}`);
  localStorage.removeItem(`act_habit_tracker_active_goal_id_${username}`);

  // 3. Clear widgets data
  localStorage.removeItem(`act_habit_tracker_widgets_${username}`);

  // 4. Remove from Supabase in background
  if (!localMode) {
    try {
      await supabaseClient.from('profiles')
        .delete()
        .eq('username', username.toLowerCase());
    } catch (e) {
      console.error("Failed to delete profile from Supabase:", e);
    }
  }

  alert(t.deleteAccountSuccess);

  // Close modals
  closeProfileSettingsModal();
  closePrivacyModal();

  // Perform logout
  handleLogout();
}

function bindProfileSettingsEvents() {
  // 1. Click Profile Pill to open settings (excluding logout click)
  const pill = document.getElementById("profile-pill");
  if (pill) {
    pill.addEventListener("click", (e) => {
      if (e.target.id === "btn-logout" || e.target.classList.contains("btn-logout")) {
        return;
      }
      openProfileSettingsModal();
    });
  }

  // 2. Modal Close Buttons
  const btnCloseSettings = document.getElementById("btn-close-profile-settings");
  if (btnCloseSettings) {
    btnCloseSettings.onclick = () => closeProfileSettingsModal();
  }

  const btnClosePrivacy = document.getElementById("btn-close-privacy");
  if (btnClosePrivacy) {
    btnClosePrivacy.onclick = () => closePrivacyModal();
  }

  // 3. Save password
  const btnSavePass = document.getElementById("btn-save-password");
  if (btnSavePass) {
    btnSavePass.onclick = () => handleSavePassword();
  }

  // 4. Delete account
  const btnDeleteAcc = document.getElementById("btn-delete-account");
  if (btnDeleteAcc) {
    btnDeleteAcc.onclick = () => handleDeleteAccount();
  }

  // 5. Open Privacy Modal from settings link
  const btnShowPrivacy = document.getElementById("btn-show-privacy");
  if (btnShowPrivacy) {
    btnShowPrivacy.onclick = () => openPrivacyModal();
  }

  // 6. Open Privacy Modal from footer link
  const lnkFooterPrivacy = document.getElementById("lnk-footer-privacy");
  if (lnkFooterPrivacy) {
    lnkFooterPrivacy.onclick = (e) => {
      e.preventDefault();
      openPrivacyModal();
    };
  }

  // 7. Prevent enter key reload on password input fields
  const passInputs = ["sett-old-password", "sett-new-password", "sett-new-password-confirm"];
  passInputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleSavePassword();
        }
      });
    }
  });

  // 8. Theme selection clicks
  const themes = ["default", "neon", "forest", "sunset"];
  themes.forEach(t => {
    const btn = document.getElementById(`btn-theme-${t}`);
    if (btn) {
      btn.onclick = () => setTheme(t);
    }
  });
}

// ==========================================
// APPEARANCE & THEMES LOGIC
// ==========================================

function setTheme(themeName) {
  const allowedThemes = ["default", "neon", "forest", "sunset"];
  if (!allowedThemes.includes(themeName)) themeName = "default";

  // Remove other theme classes
  allowedThemes.forEach(t => {
    document.body.classList.remove(`theme-${t}`);
    
    // Toggle active styles on buttons
    const btn = document.getElementById(`btn-theme-${t}`);
    if (btn) {
      if (t === themeName) {
        btn.style.borderColor = "var(--accent-teal)";
        btn.style.boxShadow = "var(--shadow-glow)";
        btn.style.background = "rgba(255, 255, 255, 0.08)";
      } else {
        btn.style.borderColor = "";
        btn.style.boxShadow = "";
        btn.style.background = "";
      }
    }
  });

  // Apply new theme class
  document.body.classList.add(`theme-${themeName}`);

  // Save state
  if (currentUser) {
    localStorage.setItem("act_habit_tracker_theme_" + currentUser.username, themeName);
  }
}

function loadTheme() {
  let themeName = "default";
  if (currentUser) {
    const saved = localStorage.getItem("act_habit_tracker_theme_" + currentUser.username);
    if (saved) themeName = saved;
  }
  setTheme(themeName);
}

// ==========================================
// SUPABASE SYNC LOGIC
// ==========================================

async function uploadGoalToCloud(goal) {
  if (localMode || !currentUser) return;
  try {
    if (!goal.updatedAt) {
      goal.updatedAt = new Date().toISOString();
    }
    const { error } = await supabaseClient.from('goals').upsert({
      id: goal.id,
      username: currentUser.username.toLowerCase(),
      data: goal,
      updated_at: goal.updatedAt
    });
    if (error) throw error;
  } catch (e) {
    console.error("uploadGoalToCloud failed for ID " + goal.id, e);
  }
}

async function deleteGoalFromCloud(goalId) {
  if (localMode || !currentUser) return;
  try {
    const { error } = await supabaseClient.from('goals')
      .delete()
      .eq('id', goalId)
      .eq('username', currentUser.username.toLowerCase());
    if (error) throw error;
  } catch (e) {
    console.error("Failed to delete goal from cloud:", e);
  }
}

async function syncGoalsFromCloud() {
  if (localMode || !currentUser) return;
  try {
    const { data, error } = await supabaseClient.from('goals')
      .select('*')
      .eq('username', currentUser.username.toLowerCase());
    if (error) throw error;
    
    if (data && data.length > 0) {
      const localData = localStorage.getItem(`act_habit_tracker_goals_${currentUser.username}`);
      let localGoals = [];
      if (localData) {
        try {
          localGoals = JSON.parse(localData) || [];
        } catch(e) {}
      }
      
      let mergedGoals = [...localGoals];
      let hasChanges = false;
      
      data.forEach(cloudGoal => {
        const cloudGoalObj = cloudGoal.data;
        const cloudUpdatedAt = new Date(cloudGoal.updated_at).getTime();
        
        const localIndex = mergedGoals.findIndex(g => g.id === cloudGoal.id);
        if (localIndex === -1) {
          mergedGoals.push(cloudGoalObj);
          hasChanges = true;
        } else {
          const localGoalObj = mergedGoals[localIndex];
          const localUpdatedAt = localGoalObj.updatedAt ? new Date(localGoalObj.updatedAt).getTime() : 0;
          
          if (cloudUpdatedAt > localUpdatedAt) {
            mergedGoals[localIndex] = cloudGoalObj;
            hasChanges = true;
          } else if (localUpdatedAt > cloudUpdatedAt) {
            uploadGoalToCloud(localGoalObj);
          }
        }
      });
      
      localGoals.forEach(localGoal => {
        if (!data.some(cg => cg.id === localGoal.id)) {
          uploadGoalToCloud(localGoal);
        }
      });
      
      if (hasChanges || mergedGoals.length !== localGoals.length) {
        localStorage.setItem(`act_habit_tracker_goals_${currentUser.username}`, JSON.stringify(mergedGoals));
      }
    } else {
      const localData = localStorage.getItem(`act_habit_tracker_goals_${currentUser.username}`);
      if (localData) {
        try {
          const localGoals = JSON.parse(localData) || [];
          localGoals.forEach(g => uploadGoalToCloud(g));
        } catch (e) {}
      }
    }
  } catch (e) {
    console.error("syncGoalsFromCloud failed:", e);
  }
}

async function uploadWidgetsToCloud(state) {
  if (localMode || !currentUser) return;
  try {
    if (!state.updatedAt) {
      state.updatedAt = new Date().toISOString();
    }
    const { error } = await supabaseClient.from('widgets').upsert({
      username: currentUser.username.toLowerCase(),
      state: state,
      updated_at: state.updatedAt
    });
    if (error) throw error;
  } catch (e) {
    console.error("uploadWidgetsToCloud failed:", e);
  }
}

async function syncWidgetsFromCloud() {
  if (localMode || !currentUser) return;
  try {
    const { data, error } = await supabaseClient.from('widgets')
      .select('*')
      .eq('username', currentUser.username.toLowerCase());
    if (error) throw error;
    
    if (data && data.length > 0) {
      const cloudWidgets = data[0].state;
      const cloudUpdatedAt = new Date(data[0].updated_at).getTime();
      
      const localData = localStorage.getItem(`act_habit_tracker_widgets_${currentUser.username}`);
      let localWidgets = null;
      if (localData) {
        try {
          localWidgets = JSON.parse(localData);
        } catch(e) {}
      }
      
      const localUpdatedAt = (localWidgets && localWidgets.updatedAt) ? new Date(localWidgets.updatedAt).getTime() : 0;
      
      if (cloudUpdatedAt > localUpdatedAt) {
        widgetState = cloudWidgets;
        localStorage.setItem(`act_habit_tracker_widgets_${currentUser.username}`, JSON.stringify(widgetState));
      } else if (localWidgets && localUpdatedAt > cloudUpdatedAt) {
        uploadWidgetsToCloud(localWidgets);
      } else if (!localWidgets) {
        widgetState = cloudWidgets;
        localStorage.setItem(`act_habit_tracker_widgets_${currentUser.username}`, JSON.stringify(widgetState));
      }
    } else {
      const localData = localStorage.getItem(`act_habit_tracker_widgets_${currentUser.username}`);
      if (localData) {
        try {
          const localWidgets = JSON.parse(localData);
          if (localWidgets) uploadWidgetsToCloud(localWidgets);
        } catch(e) {}
      }
    }
  } catch(e) {
    console.error("syncWidgetsFromCloud failed:", e);
  }
}



function loadProfile() {
  try {
    authView = document.getElementById("auth-view");
    welcomeView = document.getElementById("welcome-view");
    dashboardView = document.getElementById("dashboard-view");
    wizardModal = document.getElementById("wizard-modal");
    editModal = document.getElementById("edit-modal");
    inputGoalTitle = document.getElementById("input-goal-title");
    checkCustomMonths = document.getElementById("check-custom-months");
    inputCustomMonths = document.getElementById("input-custom-months");

    bindEvents(); // Bind all event handlers on startup!
    bindWidgetEvents(); // Bind all widget event handlers on startup!
    bindProfileSettingsEvents(); // Bind profile/settings events on startup!
    
    // Load current session
    const savedSession = localStorage.getItem("act_habit_tracker_current_user");
    if (savedSession) {
      const profiles = getProfiles();
      const user = profiles.find(p => p.username === savedSession);
      if (user) {
        currentUser = user;
      }
    }
    
    if (currentUser) {
      authView.style.display = "none";
      document.getElementById("profile-pill").style.display = "inline-flex";
      document.getElementById("display-profile-username").innerText = currentUser.username;
      document.getElementById("btn-new-goal").style.display = "inline-flex";
      
      // Load language preference
      const savedLang = localStorage.getItem("act_habit_tracker_lang");
      if (savedLang) {
        currentLang = savedLang;
      }
      translateUI();
      
      // Load user goals
      loadState();
      loadWidgetState();
      loadTheme();

      // Run background cloud sync if online
      if (!localMode) {
        Promise.all([syncGoalsFromCloud(), syncWidgetsFromCloud()]).then(() => {
          const savedActiveId = localStorage.getItem(`act_habit_tracker_active_goal_id_${currentUser.username}`);
          const localData = localStorage.getItem(`act_habit_tracker_goals_${currentUser.username}`);
          if (localData) {
            try {
              goals = JSON.parse(localData) || [];
            } catch (e) {}
          }
          if (savedActiveId && goals.length > 0) {
            currentGoal = goals.find(g => g.id === savedActiveId) || goals[0];
          } else if (goals.length > 0) {
            currentGoal = goals[0];
          } else {
            currentGoal = null;
          }
          
          const localWidgetsData = localStorage.getItem(`act_habit_tracker_widgets_${currentUser.username}`);
          if (localWidgetsData) {
            try {
              widgetState = JSON.parse(localWidgetsData);
            } catch (e) {}
          }
          
          renderAll();
          renderWidgets();
        });
      }
    } else {
      // User is logged out, check if any profile exists in local storage
      const profiles = getProfiles();
      if (profiles.length > 0) {
        showLoginCard();
      } else {
        showRegisterCard();
      }
    }
  } catch (err) {
    alert("Startup error: " + err.message);
  }
}

function getProfiles() {
  const data = localStorage.getItem("act_habit_tracker_profiles");
  if (data) {
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      console.error(e);
    }
  }
  return [];
}

function showLoginCard() {
  authView.style.display = "flex";
  welcomeView.style.display = "none";
  dashboardView.style.display = "none";
  document.getElementById("profile-pill").style.display = "none";
  document.getElementById("btn-new-goal").style.display = "none";
  document.getElementById("btn-my-goals").style.display = "none";
  document.getElementById("btn-reset").style.display = "none";
  
  document.getElementById("card-login").style.display = "flex";
  document.getElementById("card-register").style.display = "none";
  
  // Clear inputs
  document.getElementById("login-username").value = "";
  document.getElementById("login-password").value = "";
}

function showRegisterCard() {
  authView.style.display = "flex";
  welcomeView.style.display = "none";
  dashboardView.style.display = "none";
  document.getElementById("profile-pill").style.display = "none";
  document.getElementById("btn-new-goal").style.display = "none";
  document.getElementById("btn-my-goals").style.display = "none";
  document.getElementById("btn-reset").style.display = "none";
  
  document.getElementById("card-login").style.display = "none";
  document.getElementById("card-register").style.display = "flex";
  
  // Clear inputs
  document.getElementById("reg-name").value = "";
  document.getElementById("reg-surname").value = "";
  document.getElementById("reg-username").value = "";
  document.getElementById("reg-password").value = "";
  document.getElementById("reg-password-confirm").value = "";
}

async function handleRegister() {
  const t = TRANSLATIONS[currentLang];
  const name = document.getElementById("reg-name").value.trim();
  const surname = document.getElementById("reg-surname").value.trim();
  const username = document.getElementById("reg-username").value.trim();
  const password = document.getElementById("reg-password").value;
  const passwordConfirm = document.getElementById("reg-password-confirm").value;
  
  if (!name || !surname || !username || !password || !passwordConfirm) {
    alert(t.authErrorFields);
    return;
  }
  
  if (password !== passwordConfirm) {
    alert(t.authErrorMismatch);
    return;
  }
  
  // 1. Verify locally
  const profiles = getProfiles();
  if (profiles.some(p => p.username.toLowerCase() === username.toLowerCase())) {
    alert(t.authErrorExists);
    return;
  }
  
  // 2. Verify on Supabase if online
  if (!localMode) {
    try {
      const { data, error } = await supabaseClient.from('profiles')
        .select('username')
        .eq('username', username.toLowerCase());
      
      if (data && data.length > 0) {
        alert(t.authErrorExists);
        return;
      }
    } catch (e) {
      console.warn("Register check failed on cloud, falling back to local:", e);
    }
  }
  
  const newUser = {
    name,
    surname,
    username,
    passwordHash: hashPassword(password)
  };
  
  // 3. Save locally
  profiles.push(newUser);
  localStorage.setItem("act_habit_tracker_profiles", JSON.stringify(profiles));
  
  // 4. Save to Supabase if online in background
  if (!localMode) {
    try {
      const { error } = await supabaseClient.from('profiles').insert([{
        username: newUser.username.toLowerCase(),
        name: newUser.name,
        surname: newUser.surname,
        password_hash: newUser.passwordHash
      }]);
      if (error) throw error;
    } catch (e) {
      console.error("Failed to upload profile to Supabase:", e);
    }
  }
  
  // Log in immediately
  currentUser = newUser;
  localStorage.setItem("act_habit_tracker_current_user", currentUser.username);
  
  // Show app
  authView.style.display = "none";
  document.getElementById("profile-pill").style.display = "inline-flex";
  document.getElementById("display-profile-username").innerText = currentUser.username;
  document.getElementById("btn-new-goal").style.display = "inline-flex";
  
  loadState();
  loadWidgetState();
  loadTheme();
}

async function handleLogin() {
  const t = TRANSLATIONS[currentLang];
  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;
  
  if (!username || !password) {
    alert(t.authErrorFields);
    return;
  }
  
  currentUser = null;
  
  // 1. Try cloud login
  if (!localMode) {
    try {
      const { data, error } = await supabaseClient.from('profiles')
        .select('*')
        .eq('username', username.toLowerCase())
        .eq('password_hash', hashPassword(password));
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        const dbUser = data[0];
        const profiles = getProfiles();
        const localIndex = profiles.findIndex(p => p.username.toLowerCase() === dbUser.username.toLowerCase());
        
        const cachedUser = {
          name: dbUser.name,
          surname: dbUser.surname,
          username: dbUser.username,
          passwordHash: dbUser.password_hash
        };
        
        if (localIndex === -1) {
          profiles.push(cachedUser);
        } else {
          profiles[localIndex] = cachedUser;
        }
        localStorage.setItem("act_habit_tracker_profiles", JSON.stringify(profiles));
        
        currentUser = cachedUser;
      }
    } catch (e) {
      console.warn("Cloud login failed, falling back to local verification:", e);
    }
  }
  
  // 2. Fallback to local login
  if (!currentUser) {
    const profiles = getProfiles();
    const user = profiles.find(p => p.username.toLowerCase() === username.toLowerCase() && p.passwordHash === hashPassword(password));
    
    if (!user) {
      alert(t.authErrorInvalid);
      return;
    }
    currentUser = user;
  }
  
  localStorage.setItem("act_habit_tracker_current_user", currentUser.username);
  
  // Show app
  authView.style.display = "none";
  document.getElementById("profile-pill").style.display = "inline-flex";
  document.getElementById("display-profile-username").innerText = currentUser.username;
  document.getElementById("btn-new-goal").style.display = "inline-flex";
  
  loadState();
  loadWidgetState();
  loadTheme();
  
  // Run background cloud sync
  if (!localMode) {
    Promise.all([syncGoalsFromCloud(), syncWidgetsFromCloud()]).then(() => {
      // Re-read local storage and render UI
      const savedActiveId = localStorage.getItem(`act_habit_tracker_active_goal_id_${currentUser.username}`);
      const localData = localStorage.getItem(`act_habit_tracker_goals_${currentUser.username}`);
      if (localData) {
        try {
          goals = JSON.parse(localData) || [];
        } catch (e) {}
      }
      if (savedActiveId && goals.length > 0) {
        currentGoal = goals.find(g => g.id === savedActiveId) || goals[0];
      } else if (goals.length > 0) {
        currentGoal = goals[0];
      } else {
        currentGoal = null;
      }
      
      const localWidgetsData = localStorage.getItem(`act_habit_tracker_widgets_${currentUser.username}`);
      if (localWidgetsData) {
        try {
          widgetState = JSON.parse(localWidgetsData);
        } catch (e) {}
      }
      
      renderAll();
      renderWidgets();
    });
  }
}

function handleLogout() {
  currentUser = null;
  widgetState = null;
  document.body.className = ""; // Revert to default stylesheet theme
  localStorage.removeItem("act_habit_tracker_current_user");
  showLoginCard();
}

// Boot App
window.onload = () => {
  loadProfile();
};
