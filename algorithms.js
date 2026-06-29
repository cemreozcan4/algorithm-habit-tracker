/**
 * ACT - Algorithmic Habit Tracker Goal Breakdown Engine
 * 
 * Scalably breaks down a user's goal into:
 * Phases (3-month blocks) -> Months -> Weeks -> Daily Habits
 * Supports both English (en) and Turkish (tr).
 */

const GOAL_TEMPLATES = {
  coding: {
    title: { en: "Software Development & Coding", tr: "Yazılım Geliştirme ve Kodlama" },
    habits: [
      { name: { en: "Code for 1 hour", tr: "1 saat kod yaz" } },
      { name: { en: "Read 1 technical article / documentation", tr: "1 teknik makale / dokümantasyon oku" } },
      { name: { en: "Push at least one commit to GitHub", tr: "GitHub'a en az bir commit gönder" } }
    ],
    months: [
      { title: { en: "HTML, CSS & Web Layouts", tr: "HTML, CSS ve Sayfa Düzenleri" }, 
        weeks: [
          { en: "Learn HTML & CSS Basics", tr: "HTML ve CSS Temellerini Öğren" },
          { en: "Responsive Web Design", tr: "Duyarlı (Responsive) Web Tasarımı" },
          { en: "Flexbox & Grid Layouts", tr: "Flexbox ve Grid Izgara Düzenleri" },
          { en: "Build 3 Static Mockups", tr: "3 Adet Statik Arayüz Tasarımı Yap" }
        ]
      },
      { title: { en: "JavaScript Fundamentals", tr: "JavaScript Temelleri" }, 
        weeks: [
          { en: "JS Variables, Types & Control Flow", tr: "JS Değişkenleri, Tipler ve Kontrol Akışı" },
          { en: "Functions & Scope", tr: "Fonksiyonlar ve Kapsam (Scope)" },
          { en: "Array Methods & Objects", tr: "Dizi Metotları ve Nesneler" },
          { en: "DOM Manipulation Basics", tr: "DOM Manipülasyon Temelleri" }
        ]
      },
      { title: { en: "Interactive Projects", tr: "Etkileşimli Projeler" }, 
        weeks: [
          { en: "Event Listeners & Dynamic UI", tr: "Olay Dinleyiciler ve Dinamik Arayüz" },
          { en: "Fetch APIs & JSON Data", tr: "API İstekleri (Fetch) ve JSON Verileri" },
          { en: "Async/Await & Error Handling", tr: "Async/Await ve Hata Yönetimi" },
          { en: "Build a Weather or Dashboard App", tr: "Hava Durumu veya Dashboard Uygulaması Geliştir" }
        ]
      },
      { title: { en: "Git & Modern Tooling", tr: "Git ve Modern Geliştirici Araçları" }, 
        weeks: [
          { en: "Git Basics & GitHub Workflow", tr: "Temel Git ve GitHub İş Akışı" },
          { en: "NPM, Vite & Build Tools", tr: "NPM, Vite ve Paket Derleyiciler" },
          { en: "CSS Preprocessors or Tailwind CSS", tr: "CSS Önişlemciler veya Tailwind CSS" },
          { en: "Portfolio Shell Setup", tr: "Portfolyo Web Sitesi Taslağını Kur" }
        ]
      },
      { title: { en: "React or Vue Core Concepts", tr: "React veya Vue Temel Kavramları" }, 
        weeks: [
          { en: "Components, JSX & Props", tr: "Bileşenler (Components), JSX ve Props" },
          { en: "State Management & Hooks", tr: "Durum Yönetimi (State) ve Hooks" },
          { en: "Conditional Rendering & Lists", tr: "Koşullu Render ve Listeler" },
          { en: "Routing & Navigation", tr: "Yönlendirme (Routing) ve Sayfa Geçişleri" }
        ]
      },
      { title: { en: "React/Vue Applications", tr: "React/Vue Uygulamaları Geliştirme" }, 
        weeks: [
          { en: "Forms & Validation", tr: "Formlar ve Doğrulama (Validation)" },
          { en: "API Integration in Frameworks", tr: "Framework İçinde API Entegrasyonu" },
          { en: "State Libraries (Redux/Pinia)", tr: "Durum Kütüphaneleri (Redux/Pinia)" },
          { en: "Build a Multi-page Web App", tr: "Çok Sayfalı Bir Web Uygulaması Yap" }
        ]
      },
      { title: { en: "Node.js & Express Basics", tr: "Node.js ve Express Temelleri" }, 
        weeks: [
          { en: "Server Creation & Routing", tr: "Sunucu Oluşturma ve Yönlendirme" },
          { en: "RESTful API Design", tr: "RESTful API Tasarımı" },
          { en: "Middleware & Error Handling", tr: "Middleware ve Hata Yönetimi" },
          { en: "CRUD Operations Local File DB", tr: "Yerel Dosya DB ile CRUD İşlemleri" }
        ]
      },
      { title: { en: "Databases (SQL/NoSQL)", tr: "Veritabanları (SQL/NoSQL)" }, 
        weeks: [
          { en: "MongoDB or PostgreSQL Basics", tr: "MongoDB veya PostgreSQL Temelleri" },
          { en: "Schemas & Models (Mongoose/Prisma)", tr: "Şemalar ve Modeller (Mongoose/Prisma)" },
          { en: "Connecting Backend to Database", tr: "Sunucuyu Veritabanına Bağlama" },
          { en: "User Authentication (JWT)", tr: "Kullanıcı Yetkilendirme (JWT)" }
        ]
      },
      { title: { en: "Full-Stack Integration", tr: "Full-Stack Entegrasyonu" }, 
        weeks: [
          { en: "Connecting Frontend to Backend API", tr: "Ön Yüzü Arka Uç API'sine Bağlama" },
          { en: "State Syncing & CORS", tr: "Durum Eşitleme (State Sync) ve CORS" },
          { en: "Deploying Backend (Render/Heroku)", tr: "Sunucuyu Yayına Alma (Render/Heroku)" },
          { en: "Deploying Frontend (Vercel/Netlify)", tr: "Ön Yüzü Yayına Alma (Vercel/Netlify)" }
        ]
      },
      { title: { en: "Complex Web Application", tr: "Kapsamlı Web Uygulaması" }, 
        weeks: [
          { en: "Database Optimization", tr: "Veritabanı Optimizasyonu" },
          { en: "File Uploads & Images", tr: "Dosya Yükleme ve Resim İşlemleri" },
          { en: "Real-time Communication (WebSockets)", tr: "Anlık İletişim (WebSockets)" },
          { en: "App Testing (Jest/Cypress)", tr: "Uygulama Testleri (Jest/Cypress)" }
        ]
      },
      { title: { en: "Portfolio Refinement", tr: "Portfolyo İyileştirme" }, 
        weeks: [
          { en: "Optimizing Site Speed & SEO", tr: "Site Hızı ve SEO Optimizasyonu" },
          { en: "Polishing UI/UX Transitions", tr: "UI/UX Geçişlerini Cilalama" },
          { en: "Writing Clean Documentation", tr: "Temiz Dokümantasyon Yazma" },
          { en: "Deploying Final Showcase Apps", tr: "Son Vitrin Uygulamalarını Yayına Alma" }
        ]
      },
      { title: { en: "Interview Prep & Career", tr: "Mülakat Hazırlığı ve Kariyer" }, 
        weeks: [
          { en: "Data Structures & Algorithms Basics", tr: "Veri Yapıları ve Algoritmalar" },
          { en: "Solving Coding Challenges", tr: "Kodlama Problemleri Çözme (LeetCode)" },
          { en: "Resume & LinkedIn Optimization", tr: "Özgeçmiş ve LinkedIn Optimizasyonu" },
          { en: "Mock Interviews & Job Applications", tr: "Deneme Mülakatları ve İş Başvuruları" }
        ]
      }
    ]
  },
  fitness: {
    title: { en: "Fitness & Body Transformation", tr: "Spor ve Vücut Geliştirme" },
    habits: [
      { name: { en: "Workout for 45 minutes", tr: "45 dakika egzersiz yap" } },
      { name: { en: "Eat clean (no refined sugar/junk food)", tr: "Temiz beslen (şeker/işlenmiş gıda yok)" } },
      { name: { en: "Drink 2.5L of water", tr: "2.5 Litre su iç" } }
    ],
    months: [
      { title: { en: "Establishing Routine", tr: "Rutin Oluşturma" }, 
        weeks: [
          { en: "Define Workout Schedule & Clean Diet", tr: "Antrenman Takvimi ve Temiz Diyet Tanımla" },
          { en: "Learn Correct Exercise Forms", tr: "Doğru Egzersiz Formlarını Öğren" },
          { en: "3 Cardio Sessions & Stretching", tr: "3 Kardiyo Seansı ve Esneme Yap" },
          { en: "Log Workouts & Measure Body Metrics", tr: "Antrenmanları Günlüğe Kaydet ve Ölçüm Al" }
        ]
      },
      { title: { en: "Building Baseline Endurance", tr: "Temel Dayanıklılık İnşa Etme" }, 
        weeks: [
          { en: "Increase Cardio to 30 mins", tr: "Kardiyoyu 30 dakikaya Çıkar" },
          { en: "Basic Bodyweight Strength Exercises", tr: "Temel Vücut Ağırlığı Güç Egzersizleri" },
          { en: "Active Recovery Days Focus", tr: "Aktif Dinlenme Günlerine Odaklan" },
          { en: "Consistent Sleep Schedule (7-8 hours)", tr: "Düzenli Uyku Saatleri (7-8 saat)" }
        ]
      },
      { title: { en: "Core & Stability Foundation", tr: "Merkez Bölge ve Denge Temeli" }, 
        weeks: [
          { en: "Core Training Focus", tr: "Merkez Bölge (Core) Antrenmanı" },
          { en: "Intro to Light Weights / Resistance Bands", tr: "Hafif Ağırlık / Direnç Bantları Kullanımı" },
          { en: "Track Hydration (2.5L+ Daily)", tr: "Su Tüketimini Günlük Takip Et" },
          { en: "Review & Adjust Calorie Intake", tr: "Kalori Alımını Gözden Geçir ve Ayarla" }
        ]
      },
      { title: { en: "Intro to Compound Lifts", tr: "Bileşik Egzersizlere Giriş" }, 
        weeks: [
          { en: "Learn Squat & Deadlift Form", tr: "Squat ve Deadlift Formunu Öğren" },
          { en: "Learn Bench Press & Overhead Press Form", tr: "Bench Press ve Overhead Press Formunu Öğren" },
          { en: "Progressive Overload Concept Start", tr: "Aşamalı Yük Artışı (Overload) Konsepti" },
          { en: "Increase Protein Intake (1.6g/kg)", tr: "Protein Alımını Artır (1.6g/kg)" }
        ]
      },
      { title: { en: "Intensity & Split Workouts", tr: "Yoğunluk ve Bölgesel Antrenmanlar" }, 
        weeks: [
          { en: "Adopt an Upper/Lower or PPL Split", tr: "Bölgesel (PPL veya Üst/Alt) Program Uygula" },
          { en: "Increase Weight/Reps in Main Lifts", tr: "Ana Egzersizlerde Ağırlık/Tekrar Artır" },
          { en: "HIIT Cardio Intro", tr: "HIIT Kardiyoya Başla" },
          { en: "Optimize Pre- & Post-Workout Nutrition", tr: "Antrenman Öncesi ve Sonrası Beslenmeyi Düzenle" }
        ]
      },
      { title: { en: "Hypertrophy Focus", tr: "Kas Gelişimi (Hipertrofi) Odaklılık" }, 
        weeks: [
          { en: "Targeted Muscle Isolation Workouts", tr: "Hedeflenmiş İzole Kas Egzersizleri" },
          { en: "Mind-Muscle Connection Drills", tr: "Zihin-Kas Bağlantısı Egzersizleri" },
          { en: "Ensure Full Rest Day Recovery", tr: "Dinlenme Günlerinde Tam Toparlanma Sağla" },
          { en: "Mid-point Body Measurements & Photos", tr: "Orta Nokta Vücut Ölçüleri ve Fotoğrafları" }
        ]
      },
      { title: { en: "Cardiovascular Capacity Boost", tr: "Kardiyovasküler Kapasite Artışı" }, 
        weeks: [
          { en: "Interval Running Training", tr: "Aralıklı (Interval) Koşu Antrenmanı" },
          { en: "Long-distance Steady State Cardio", tr: "Uzun Mesafe Tempolu Kardiyo" },
          { en: "Cross-Training (Swimming/Cycling)", tr: "Alternatif Kardiyo (Yüzme/Bisiklet)" },
          { en: "Track Resting Heart Rate Improvement", tr: "Dinlenme Kalp Hızı İyileşmesini Takip Et" }
        ]
      },
      { title: { en: "Functional Strength & Mobility", tr: "Fonksiyonel Güç ve Mobilite" }, 
        weeks: [
          { en: "Kettlebell & Dynamic Movements", tr: "Kettlebell ve Dinamik Hareketler" },
          { en: "Deep Stretching & Yoga", tr: "Derin Esneme ve Yoga Yap" },
          { en: "Explosive Movement Drills", tr: "Patlayıcı Güç Egzersizleri" },
          { en: "Review Micronutrient/Vitamin Intake", tr: "Vitamin ve Mineral Alımını İncele" }
        ]
      },
      { title: { en: "Performance Benchmarking", tr: "Performans Ölçümü" }, 
        weeks: [
          { en: "Test Max Lift Limits safely", tr: "Maksimum Ağırlık Limitlerini Güvenle Test Et" },
          { en: "Time a 5K or 10K Run", tr: "5K veya 10K Koşu Süreni Ölç" },
          { en: "Assess Body Composition Changes", tr: "Vücut Yağ/Kas Değişimini Değerlendir" },
          { en: "Set New Personal Bests (PBs)", tr: "Yeni Kişisel Rekorlar (PB) Belirle" }
        ]
      },
      { title: { en: "Advanced Training Methods", tr: "İleri Seviye Antrenman Metotları" }, 
        weeks: [
          { en: "Drop Sets & Super Sets", tr: "Drop Set ve Süper Setler Uygula" },
          { en: "Plyometrics & Agility Drills", tr: "Pliyometrik ve Çeviklik Egzersizleri" },
          { en: "Optimize Daily Macro Ratios", tr: "Günlük Makro Oranlarını Optimize Et" },
          { en: "Consistent Stretching Routine", tr: "Düzenli Esneme Rutini Yap" }
        ]
      },
      { title: { en: "Fat Loss & Muscle Definition", tr: "Yağ Yakımı ve Kas Belirginleştirme" }, 
        weeks: [
          { en: "Caloric Deficit Adjustments", tr: "Kalori Açığı Ayarlamaları Yap" },
          { en: "Increase NEAT (Daily Steps to 10k)", tr: "Günlük Adım Sayısını 10 Bine Çıkar" },
          { en: "Maintain Lift Strength in Deficit", tr: "Diyet Yaparken Ağırlık Gücünü Koru" },
          { en: "Finalizing Workout Habit Autopilot", tr: "Egzersiz Alışkanlığını Tamamen Otomatiğe Bağla" }
        ]
      },
      { title: { en: "Goal Achievement & Celebration", tr: "Hedef Başarısı ve Kutlama" }, 
        weeks: [
          { en: "Test Final Milestones", tr: "Son Kilometre Taşlarını Test Et" },
          { en: "Record Transformation Showcase Photos", tr: "Değişim Fotoğraflarını Çek" },
          { en: "Plan Maintenance Phase Workout", tr: "Kilo Koruma Dönemi Programını Planla" },
          { en: "Celebrate Consistency & Habit Retention", tr: "İstikrarını ve Alışkanlık Kazancını Kutla!" }
        ]
      }
    ]
  },
  language: {
    title: { en: "Language Fluency", tr: "Dil Akıcılığı Kazanma" },
    habits: [
      { name: { en: "Study vocabulary (Anki/Flashcards)", tr: "Kelime çalış (Anki/Flashcards)" } },
      { name: { en: "Practice speaking/listening (15m)", tr: "Konuşma/Dinleme pratiği yap (15dk)" } },
      { name: { en: "Read/Write in target language (10m)", tr: "Hedef dilde Oku/Yaz (10dk)" } }
    ],
    months: [
      { title: { en: "Sounds & Alphabet", tr: "Sesler ve Alfabe" }, 
        weeks: [
          { en: "Learn Pronunciation & Special Letters", tr: "Telaffuz ve Özel Harfleri Öğren" },
          { en: "100 Most Common Words", tr: "En Sık Kullanılan 100 Kelimeyi Ezberle" },
          { en: "Basic Greetings & Introductions", tr: "Temel Selamlaşma ve Tanışma Cümleleri" },
          { en: "Grammar: Subject Pronouns & Simple Verbs", tr: "Dilbilgisi: Kişi Zamirleri ve Basit Fiiller" }
        ]
      },
      { title: { en: "Everyday Vocabulary", tr: "Günlük Yaşam Kelimeleri" }, 
        weeks: [
          { en: "Numbers, Colors, Time & Dates", tr: "Sayılar, Renkler, Saatler ve Tarihler" },
          { en: "Family, Hobbies & Work Words", tr: "Aile, Hobiler ve İş ile İlgili Kelimeler" },
          { en: "Grammar: Present Tense Conjugation", tr: "Dilbilgisi: Şimdiki Zaman Çekimi" },
          { en: "Simple Sentence Structuring", tr: "Basit Cümle Kurma Yapısı" }
        ]
      },
      { title: { en: "Essential Communication", tr: "Temel İletişim Kurma" }, 
        weeks: [
          { en: "Asking for Directions & Shopping", tr: "Yol Tarifi İsteme ve Alışveriş Kalıpları" },
          { en: "Ordering Food & Telling Time", tr: "Yemek Siparişi Verme ve Saat Söyleme" },
          { en: "Listening: Short Dialogues/Audios", tr: "Dinleme: Kısa Diyaloglar ve Sesler" },
          { en: "Write a 50-word Self Introduction", tr: "Kendini Tanıtan 50 Kelimelik Yazı Yaz" }
        ]
      },
      { title: { en: "Past Tenses & Storytelling", tr: "Geçmiş Zaman ve Hikayeleştirme" }, 
        weeks: [
          { en: "Grammar: Past Tense Conjugation", tr: "Dilbilgisi: Geçmiş Zaman Çekimi" },
          { en: "Talk About Yesterday & Child Memories", tr: "Dün ve Çocukluk Anıları Hakkında Konuş" },
          { en: "Household & Travel Vocabulary", tr: "Ev ve Seyahat Kelimeleri" },
          { en: "Read Simple Children's Stories", tr: "Basit Çocuk Hikayeleri Oku" }
        ]
      },
      { title: { en: "Expressing Future & Opinions", tr: "Gelecek Zaman ve Fikir Belirtme" }, 
        weeks: [
          { en: "Grammar: Future Tense & Intentions", tr: "Dilbilgisi: Gelecek Zaman ve Niyetler" },
          { en: "Expressing Likes, Dislikes & Reasons", tr: "Beğenileri, Sevilmeyenleri ve Nedenleri İfade Et" },
          { en: "Health, Weather & Environment Words", tr: "Sağlık, Hava Durumu ve Çevre Kelimeleri" },
          { en: "Write a 150-word Journal Entry", tr: "150 Kelimelik Günlük Yazısı Yaz" }
        ]
      },
      { title: { en: "Active Listening & Pronunciation", tr: "Aktif Dinleme ve Telaffuz Geliştirme" }, 
        weeks: [
          { en: "Watch Easy Shows with Native Docs", tr: "Kendi Dilinde Altyazıyla Kolay Diziler İzle" },
          { en: "Mimic Native Speakers (Shadowing)", tr: "Konuşmacıyı Taklit Etme (Shadowing) Pratiği" },
          { en: "Use Language Exchange Apps", tr: "Dil Değişim Uygulamalarını Kullan" },
          { en: "Describe a Picture out loud for 2 mins", tr: "Bir Resmi 2 Dakika Sesli Olarak Betimle" }
        ]
      },
      { title: { en: "Complex Grammar Structures", tr: "Karmaşık Dilbilgisi Yapıları" }, 
        weeks: [
          { en: "Grammar: Passive Voice & Conditionals", tr: "Dilbilgisi: Edilgen Çatı ve Koşul Cümleleri" },
          { en: "Abstract Vocabulary (Emotions, Ideas)", tr: "Soyut Kelimeler (Duygular, Düşünceler)" },
          { en: "Read News Articles (Adapted)", tr: "Uyarlanmış Haber Makaleleri Oku" },
          { en: "Write a 300-word Opinion Essay", tr: "300 Kelimelik Fikir Yazısı Yaz" }
        ]
      },
      { title: { en: "Speaking Confidence", tr: "Konuşma Özgüveni Kazanma" }, 
        weeks: [
          { en: "30-min Language Exchange Call", tr: "30 Dakikalık Dil Değişimi Telefon Görüşmesi" },
          { en: "Discuss Work, Travel, and Current Events", tr: "İş, Seyahat ve Güncel Olayları Tartış" },
          { en: "Idioms & Common Slang Expressions", tr: "Deyimler ve Sık Kullanılan Argo İfadeler" },
          { en: "Record Yourself Speaking for 5 mins", tr: "Kendini 5 Dakika Boyunca Konuşurken Kaydet" }
        ]
      },
      { title: { en: "Immersive Comprehension", tr: "Yoğun Kavrama ve Algılama" }, 
        weeks: [
          { en: "Listen to Intermediate Podcasts", tr: "Orta Seviye Podcast Dinle" },
          { en: "Watch Movies with Target Language Subs", tr: "Hedef Dil Altyazısıyla Filmler İzle" },
          { en: "Write Daily Thoughts in Target Language", tr: "Günlük Düşüncelerini Hedef Dilde Yaz" },
          { en: "Review & Correct Grammar Mistakes", tr: "Dilbilgisi Hatalarını Gözden Geçir ve Düzelt" }
        ]
      },
      { title: { en: "Advanced Vocabulary & Splicing", tr: "İleri Seviye Kelimeler ve Bağlaçlar" }, 
        weeks: [
          { en: "Professional & Business Vocabulary", tr: "Profesyonel ve İş Dünyası Kelimeleri" },
          { en: "Connectors & Fluid Sentence Transitions", tr: "Cümle Bağlaçları ve Akıcı Geçişler" },
          { en: "Participate in Group Discussions", tr: "Grup Tartışmalarına Katıl" },
          { en: "Read Short Literature Books", tr: "Kısa Edebi Kitaplar Oku" }
        ]
      },
      { title: { en: "Native Immersion", tr: "Yerel Dilde Tam Yoğunlaşma" }, 
        weeks: [
          { en: "Watch Content without Subtitles", tr: "İçerikleri Altyazısız İzle" },
          { en: "Read Native News Outlets daily", tr: "Her Gün Yerel Haber Sitelerini Oku" },
          { en: "Explain Complex Issues in detail", tr: "Karmaşık Konuları Detaylıca Açıkla" },
          { en: "Do a 60-min conversation challenge", tr: "60 Dakikalık Konuşma Mücadelesi Yap" }
        ]
      },
      { title: { en: "Fluent Output & Certification", tr: "Akıcı Çıktı ve Sertifikasyon" }, 
        weeks: [
          { en: "Take a Mock Proficiency Exam", tr: "Deneme Yeterlilik Sınavı Çöz" },
          { en: "Write a Cover Letter/CV in Language", tr: "Hedef Dilde Ön Yazı ve CV Hazırla" },
          { en: "Deliver a 10-min Presentation", tr: "10 Dakikalık Sunum Yap" },
          { en: "Celebrate Conversational Fluency!", tr: "Konuşma Akıcılığını Kutla!" }
        ]
      }
    ]
  },
  writing: {
    title: { en: "Creative Writing / Book Drafting", tr: "Yaratıcı Yazarlık ve Kitap Taslağı" },
    habits: [
      { name: { en: "Write 500 words", tr: "500 kelime yaz" } },
      { name: { en: "Read for 30 minutes", tr: "30 dakika kitap oku" } },
      { name: { en: "Refine plot details or notes (15m)", tr: "Karakter/Kurgu notlarını incele (15dk)" } }
    ],
    months: [
      { title: { en: "Concept & Premise Development", tr: "Konsept ve Fikir Geliştirme" }, 
        weeks: [
          { en: "Brainstorm Core Idea & Premise", tr: "Ana Fikir ve Önermeyi Beyin Fırtınası Yap" },
          { en: "Define Theme, Tone, and Format", tr: "Tema, Ton ve Formatı Tanımla" },
          { en: "Write a 1-page Elevator Pitch", tr: "1 Sayfalık Özet Sunum Hazırla" },
          { en: "Read 3 Books/Articles in same Genre", tr: "Aynı Türde 3 Kitap/Makale Oku" }
        ]
      },
      { title: { en: "Character Profiles & Dynamic", tr: "Karakter Profilleri ve Dinamikler" }, 
        weeks: [
          { en: "Create Protagonist Profile", tr: "Ana Karakter Profilini Oluştur" },
          { en: "Create Antagonist & Supporting Characters", tr: "Düşman ve Yardımcı Karakterleri Oluştur" },
          { en: "Define Character Arcs & Motivations", tr: "Karakter Gelişimlerini ve Motivasyonları Belirle" },
          { en: "Write a 2-page Character Scene", tr: "2 Sayfalık Deneme Karakter Sahnesi Yaz" }
        ]
      },
      { title: { en: "World-building & Rules", tr: "Dünya İnşası ve Kurallar" }, 
        weeks: [
          { en: "Map Out Key Settings/Locations", tr: "Önemli Mekanları ve Haritayı Çiz" },
          { en: "Define Rules of Magic/Society/Tech", tr: "Toplum, Sihir veya Teknoloji Kurallarını Belirle" },
          { en: "Outline Main Plot (3-Act Structure)", tr: "Ana Kurguyu Çıkar (3 Aşamalı Yapı)" },
          { en: "Write a 5-page Prologue/Setup", tr: "5 Sayfalık Giriş/Giriş Bölümü Yaz" }
        ]
      },
      { title: { en: "Establishing the Incident", tr: "Olay Örgüsünü Başlatma" }, 
        weeks: [
          { en: "Write Chapters 1-3 (Inciting Incident)", tr: "Bölüm 1-3 Yaz (Başlatıcı Olay)" },
          { en: "Develop Protagonist's Call to Action", tr: "Karakterin Harekete Geçiş Noktalarını İşle" },
          { en: "Focus on Showing, Not Telling", tr: "Gösterme, Anlatma (Show, don't tell) Odaklı Yaz" },
          { en: "Review Writing Pace & Flow", tr: "Yazım Hızını ve Akışını Gözden Geçir" }
        ]
      },
      { title: { en: "Rising Action & Obstacles", tr: "Yükselen Gerilim ve Engeller" }, 
        weeks: [
          { en: "Write Chapters 4-6 (First Obstacles)", tr: "Bölüm 4-6 Yaz (İlk Engeller)" },
          { en: "Introduce Subplots & Side Quests", tr: "Yan Hikayeleri ve Alt Kurguları Ekle" },
          { en: "Develop Character Relationships", tr: "Karakter İlişkilerini Derinleştir" },
          { en: "Maintain Daily Word Count Goals", tr: "Günlük Kelime Sayısı Hedeflerini Koru" }
        ]
      },
      { title: { en: "The Midpoint Shift", tr: "Orta Nokta Dönüşümü" }, 
        weeks: [
          { en: "Write Chapters 7-9 (Major Twist/Reveal)", tr: "Bölüm 7-9 Yaz (Büyük Sır/Kırılma)" },
          { en: "Raise the Stakes for Characters", tr: "Karakterler İçin Tehlikeyi Artır" },
          { en: "Write Dynamic Dialogue Scenes", tr: "Dinamik Diyalog Sahneleri Yaz" },
          { en: "Avoid Editing While Writing First Draft", tr: "İlk Taslağı Yazarken Düzenleme Yapmaktan Kaçın" }
        ]
      },
      { title: { en: "Dark Night of the Soul", tr: "Karakterin Çöküş Dönemi" }, 
        weeks: [
          { en: "Write Chapters 10-12 (Lowest Point)", tr: "Bölüm 10-12 Yaz (En Düşük Nokta)" },
          { en: "Protagonist Prepares for Final Showdown", tr: "Karakterin Son Mücadeleye Hazırlanması" },
          { en: "Resolve Side Subplots", tr: "Yan Kurguları Çözüme Kavuştur" },
          { en: "Review Pacing for Climax", tr: "Zirve Noktası (Climax) İçin Tempoyu İncele" }
        ]
      },
      { title: { en: "The Climax & Resolution", tr: "Zirve Noktası ve Çözüm" }, 
        weeks: [
          { en: "Write Chapters 13-15 (The Climax)", tr: "Bölüm 13-15 Yaz (Büyük Hesaplaşma)" },
          { en: "Write the Resolution (Falling Action)", tr: "Çözüm ve Durulma Bölümünü Yaz" },
          { en: "Draft the Epilogue/Ending", tr: "Son Söz/Bitiş Bölümünü Yaz" },
          { en: "Complete the full Rough First Draft!", tr: "Kaba İlk Taslağın Tamamını Bitir!" }
        ]
      },
      { title: { en: "First Draft Celebration & Rest", tr: "İlk Taslak Kutlaması ve Dinlenme" }, 
        weeks: [
          { en: "Let the Draft sit for 1 Week", tr: "Taslağı 1 Hafta Boyunca Beklet (Okuma)" },
          { en: "Read through without editing", tr: "Düzenleme Yapmadan Baştan Sona Oku" },
          { en: "Take notes on high-level changes needed", tr: "Gerekli Büyük Değişiklikler İçin Not Al" },
          { en: "Summarize character arc outcomes", tr: "Karakter Gelişim Çizgisini Özetle" }
        ]
      },
      { title: { en: "Developmental Editing", tr: "Kurgusal Düzenleme" }, 
        weeks: [
          { en: "Fix Plot Holes & Pacing issues", tr: "Kurgu Boşluklarını ve Tempo Sorunlarını Düzelt" },
          { en: "Enhance Character Consistency", tr: "Karakter Tutarlılıklarını İyileştir" },
          { en: "Rewrite Weak or Missing Scenes", tr: "Zayıf veya Eksik Sahneleri Yeniden Yaz" },
          { en: "Refine Chapter Hooks and Endings", tr: "Bölüm Giriş ve Çıkış Kancalarını Güçlendir" }
        ]
      },
      { title: { en: "Line Editing & Prose Polish", tr: "Satır Satır Düzenleme ve Üslup Cilalama" }, 
        weeks: [
          { en: "Improve Sentence Structure & Rhythm", tr: "Cümle Yapısı ve Akıcılığını Geliştir" },
          { en: "Remove Clichés & Redundant Words", tr: "Klişeleri ve Gereksiz Kelimeleri Ayıkla" },
          { en: "Enhance Sensory Details & Imagery", tr: "Duyusal Detayları ve Betimlemeleri Zenginleştir" },
          { en: "Formatting for Standard Manuscript", tr: "Standart Baskı Taslağı Formatına Getir" }
        ]
      },
      { title: { en: "Feedback & Next Steps", tr: "Geri Bildirim ve Son Adımlar" }, 
        weeks: [
          { en: "Send to Beta Readers / Critique Group", tr: "Okuyuculara veya Eleştiri Grubuna Gönder" },
          { en: "Implement Beta Reader Feedback", tr: "Okuyucu Geri Bildirimlerini Taslağa Uygula" },
          { en: "Write Query Letter / Prepare Self-Publish", tr: "Başvuru Mektubu Yaz / Kendi Yayınına Hazırlan" },
          { en: "Final Proofread & Wrap Up!", tr: "Son İmla Kontrolünü Yap ve Bitir!" }
        ]
      }
    ]
  },
  finance: {
    title: { en: "Financial Goal & Savings", tr: "Finansal Hedef ve Birikim" },
    habits: [
      { name: { en: "Track daily expenses", tr: "Günlük harcamaları kaydet" } },
      { name: { en: "No impulse spending today", tr: "Bugün dürtüsel/gereksiz harcama yapma" } },
      { name: { en: "Read 10 pages of a finance book / news", tr: "10 sayfa finans kitabı veya haberi oku" } }
    ],
    months: [
      { title: { en: "Financial Assessment", tr: "Finansal Durum Analizi" }, 
        weeks: [
          { en: "List all Assets, Debts, and Subscriptions", tr: "Tüm Varlıkları, Borçları ve Abonelikleri Listele" },
          { en: "Track every Single Expense for 7 days", tr: "7 Gün Boyunca Her Harcamayı Tek Tek Kaydet" },
          { en: "Categorize Needs vs. Wants", tr: "İhtiyaçlar ile İstekleri Sınıflandır" },
          { en: "Calculate Net Worth & Current Savings Rate", tr: "Net Değerini ve Mevcut Birikim Oranını Hesapla" }
        ]
      },
      { title: { en: "Designing the Budget Plan", tr: "Bütçe Planını Tasarlama" }, 
        weeks: [
          { en: "Adopt 50/30/20 or Zero-Based Budget", tr: "50/30/20 veya Sıfır Tabanlı Bütçe Seç" },
          { en: "Set Monthly Spending Limits per Category", tr: "Kategorilere Göre Aylık Harcama Limiti Koy" },
          { en: "Cancel Unused Subscriptions & Memberships", tr: "Kullanılmayan Abonelik ve Üyelikleri İptal Et" },
          { en: "Open a Dedicated High-Yield Savings Account", tr: "Yüksek Faizli Özel Birikim Hesabı Aç" }
        ]
      },
      { title: { en: "Emergency Fund Kickstart", tr: "Acil Durum Fonu Başlangıcı" }, 
        weeks: [
          { en: "Automate Savings to HYSA", tr: "Birikim Hesabına Otomatik Para Transferi Kur" },
          { en: "Save the first $1,000 / Emergency Starter", tr: "İlk Acil Durum Bütçesini Biriktir" },
          { en: "Learn Basic Financial Terminology", tr: "Temel Finans Terimlerini Öğren" },
          { en: "Identify Extra Income / Side Gig Ideas", tr: "Ek Gelir / Yan İş Fikirlerini Belirle" }
        ]
      },
      { title: { en: "Debt Paydown Action Plan", tr: "Borç Ödeme Eylem Planı" }, 
        weeks: [
          { en: "List Debts by Interest Rates/Amounts", tr: "Borçları Faiz Oranı ve Miktarına Göre Listele" },
          { en: "Allocate Surplus Budget to Smallest/Highest Debt", tr: "Artan Bütçeyi En Küçük/En Yüksek Borca Aktar" },
          { en: "Negotiate Lower Interest Rates if possible", tr: "Mümkünse Daha Düşük Faiz Oranları İçin Görüş" },
          { en: "Establish No-Spend Weekends", tr: "Sıfır Harcamalı Hafta Sonları Düzenle" }
        ]
      },
      { title: { en: "Automating Savings & Bills", tr: "Birikim ve Faturaları Otomatikleştirme" }, 
        weeks: [
          { en: "Automate Bill Payments to Avoid Fees", tr: "Gecikme Ücretini Önlemek İçin Faturaları Otomatikleştir" },
          { en: "Set up Automatic Retirement Contributions", tr: "Bireysel Emeklilik İçin Otomatik Katkı Payı Ayarla" },
          { en: "Verify Emergency Fund has 3 Months Expenses", tr: "Acil Durum Fonunun 3 Aylık Masrafı Karşıladığını Gör" },
          { en: "Review Budget Adjustments for Inflation/Events", tr: "Bütçeyi Enflasyon veya Gelişmelere Göre Güncelle" }
        ]
      },
      { title: { en: "First Investment Selection", tr: "İlk Yatırım Seçimi" }, 
        weeks: [
          { en: "Research Low-Cost Index Funds (S&P 500)", tr: "Düşük Maliyetli Endeks Fonlarını (S&P 500 vb.) Araştır" },
          { en: "Understand Asset Allocation", tr: "Varlık Dağılımını (Hisse/Tahvil) Kavra" },
          { en: "Open a Tax-Advantaged Brokerage Account", tr: "Yatırım/Aracı Kurum Hesabı Aç" },
          { en: "Make the First Automatable ETF Purchase", tr: "İlk Düzenli Fon (ETF) Alımını Yap" }
        ]
      },
      { title: { en: "Expanding Emergency Fund", tr: "Acil Durum Fonunu Genişletme" }, 
        weeks: [
          { en: "Grow Emergency Fund to 6 Months Expenses", tr: "Acil Durum Fonunu 6 Aylık Masrafa Çıkar" },
          { en: "Research Passive Income streams", tr: "Pasif Gelir Kaynaklarını Araştır" },
          { en: "Calculate Debt-Free Timeline", tr: "Borçsuz Kalacağın Tarihi Hesapla" },
          { en: "Optimize Tax Deductions", tr: "Vergi İndirimlerini/Muafiyetlerini Optimize Et" }
        ]
      },
      { title: { en: "Advanced Investment Strategies", tr: "İleri Seviye Yatırım Stratejileri" }, 
        weeks: [
          { en: "Dollar-Cost Averaging (DCA) Setup", tr: "Düzenli Yatırım (DCA) Sistemini Kur" },
          { en: "Research Dividend Stocks / REITs", tr: "Temettü Hisseleri / Gayrimenkul Yatırımlarını İncele" },
          { en: "Review Portfolio Diversification", tr: "Portföy Çeşitlendirmesini Gözden Geçir" },
          { en: "Establish Rules for Windfalls/Bonuses", tr: "Ekstra Gelir/Bonus Kullanım Kurallarını Koy" }
        ]
      },
      { title: { en: "Frugal Living & Optimization", tr: "Tasarruflu Yaşam ve Optimizasyon" }, 
        weeks: [
          { en: "Optimize Grocery & Utility Bills", tr: "Mutfak ve Fatura Giderlerini Optimize Et" },
          { en: "Plan Major Expenses in Advance", tr: "Büyük Harcamaları (Seyahat/Araç) Önceden Planla" },
          { en: "Negotiate Salary or Increase Side Income", tr: "Maaş Görüşmesi Yap veya Ek Gelirini Artır" },
          { en: "Ensure Investments match Retirement Goals", tr: "Yatırımlarının Emeklilik Hedeflerine Uygunluğunu Ölç" }
        ]
      },
      { title: { en: "Target Net Worth Review", tr: "Hedef Net Değer İncelemesi" }, 
        weeks: [
          { en: "Calculate Net Worth Growth since Day 1", tr: "1. Günden Bu Yana Net Değer Büyümesini Hesapla" },
          { en: "Verify Savings Rate is at target (20%+)", tr: "Birikim Oranının Hedefte (%20+) Olduğunu Doğrula" },
          { en: "Review Long-term Compound Interest Math", tr: "Uzun Vadeli Bileşik Faiz Hesaplarını İncele" },
          { en: "Adjust Budget for Next Year's Goals", tr: "Bütçeyi Gelecek Yılın Hedeflerine Göre Ayarla" }
        ]
      },
      { title: { en: "Tax & Estate Optimization", tr: "Vergi ve Varlık Optimizasyonu" }, 
        weeks: [
          { en: "Organize Financial Documents", tr: "Finansal Belgelerini Düzenle ve Arşivle" },
          { en: "Review Insurance Coverage", tr: "Sigorta Teminatlarını (Sağlık/Araç vb.) Gözden Geçir" },
          { en: "Rebalance Portfolio Assets", tr: "Portföy Varlık Dağılımını Yeniden Dengele" },
          { en: "Optimize Automated Inflows & Outflows", tr: "Otomatik Para Giriş Çıkışlarını Optimize Et" }
        ]
      },
      { title: { en: "Financial Freedom Roadmap", tr: "Finansal Özgürlük Yol Haritası" }, 
        weeks: [
          { en: "Calculate FIRE Number", tr: "FIRE (Finansal Bağımsızlık) Rakamını Hesapla" },
          { en: "Outline 5-Year Financial Strategy", tr: "5 Yıllık Finansal Stratejinin Taslağını Çıkar" },
          { en: "Evaluate Passive Income Stream Results", tr: "Pasif Gelir Kaynaklarının Sonuçlarını İncele" },
          { en: "Celebrate Reaching the Financial Target!", tr: "Finansal Hedefe Ulaşmayı Kutla!" }
        ]
      }
    ]
  }
};

/**
 * Generates an algorithmic habit tracking structure based on inputs.
 * 
 * @param {string} goalTitle The overall goal statement (e.g. "Learn Russian")
 * @param {string} category Category ID (coding, fitness, language, writing, finance, custom)
 * @param {number} durationMonths Goal duration in months (e.g. 3, 6, 12, etc.)
 * @param {string} lang Selected language ("en" or "tr")
 * @returns {object} The full hierarchical goal data structure
 */
function generateBreakdown(goalTitle, category, durationMonths = 12, lang = "tr") {
  const isCustom = !GOAL_TEMPLATES[category];
  const template = isCustom ? null : GOAL_TEMPLATES[category];
  
  // 1. Resolve Habits (Localized)
  let habits = [];
  if (isCustom) {
    if (lang === "tr") {
      habits = [
        { name: "Hedefe yönelik 30 dakika çalış", frequency: "daily" },
        { name: "İlerlemeyi incele ve ertesi günü planla", frequency: "daily" }
      ];
    } else {
      habits = [
        { name: "Work 30 minutes towards goal", frequency: "daily" },
        { name: "Review progress and plan next day", frequency: "daily" }
      ];
    }
  } else {
    habits = template.habits.map(h => {
      return {
        name: typeof h.name === 'object' ? (h.name[lang] || h.name['en']) : h.name,
        frequency: "daily"
      };
    });
  }

  // 2. Determine Month Count
  const totalMonths = parseInt(durationMonths) || 12;

  // 3. Sample or construct Months dynamically
  let selectedMonths = [];
  if (isCustom) {
    for (let m = 1; m <= totalMonths; m++) {
      if (lang === "tr") {
        selectedMonths.push({
          title: `Aşama Ayı ${m}: Odak Noktası`,
          weeks: [
            `Hafta 1: Temeller & Planlama`,
            `Hafta 2: İlk Uygulamalar`,
            `Hafta 3: Derinlemesine Çalışma & Pratik`,
            `Hafta 4: İnceleme ve Milat Kontrolü`
          ]
        });
      } else {
        selectedMonths.push({
          title: `Phase Month ${m}: Focus Area`,
          weeks: [
            `Week 1: Foundations & Planning`,
            `Week 2: Initial Execution`,
            `Week 3: Deep Dive & Practice`,
            `Week 4: Review and Milestone Check`
          ]
        });
      }
    }
  } else {
    const templateMonths = template.months;
    if (totalMonths === 12) {
      selectedMonths = templateMonths.map(m => {
        return {
          title: m.title[lang] || m.title['en'],
          weeks: m.weeks.map(w => w[lang] || w['en'])
        };
      });
    } else {
      for (let i = 0; i < totalMonths; i++) {
        let index;
        if (totalMonths === 1) {
          index = 11;
        } else {
          index = Math.round((i / (totalMonths - 1)) * 11);
        }
        index = Math.max(0, Math.min(11, index));
        const m = templateMonths[index];
        selectedMonths.push({
          title: m.title[lang] || m.title['en'],
          weeks: m.weeks.map(w => w[lang] || w['en'])
        });
      }
    }
  }

  // Format month and week structures
  selectedMonths.forEach((month, idx) => {
    month.id = `month-${idx + 1}`;
    month.index = idx + 1;
    const cleanTitle = month.title.replace(/^(Month|Ay) \d+:\s*/i, "");
    month.title = lang === "tr" ? `Ay ${idx + 1}: ${cleanTitle}` : `Month ${idx + 1}: ${cleanTitle}`;
    month.completed = false;
    month.progress = 0;

    month.weeks = month.weeks.map((weekText, wIdx) => {
      return {
        id: `month-${idx + 1}-week-${wIdx + 1}`,
        index: wIdx + 1,
        title: weekText,
        completed: false,
        progress: 0,
        days: Array.from({ length: 7 }, (_, dIdx) => {
          const dayNamesEN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
          const dayNamesTR = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
          return {
            id: `month-${idx + 1}-week-${wIdx + 1}-day-${dIdx + 1}`,
            index: dIdx + 1,
            name: lang === "tr" ? dayNamesTR[dIdx] : dayNamesEN[dIdx],
            completed: false,
            progress: 0,
            habits: habits.map((h, hIdx) => ({
              id: `month-${idx + 1}-week-${wIdx + 1}-day-${dIdx + 1}-habit-${hIdx + 1}`,
              name: h.name,
              completed: false
            }))
          };
        })
      };
    });
  });

  // 4. Group Months into 3-month Phases
  const phases = [];
  const totalPhases = Math.ceil(totalMonths / 3);
  for (let p = 0; p < totalPhases; p++) {
    const phaseMonths = selectedMonths.slice(p * 3, (p + 1) * 3);
    const phaseNum = p + 1;
    const phaseName = lang === "tr" ? `Aşama ${phaseNum}` : `Phase ${phaseNum}`;
    phases.push({
      id: `phase-${phaseNum}`,
      index: phaseNum,
      title: `${phaseName}: ${getPhaseTitle(category, phaseNum, totalPhases, lang)}`,
      completed: false,
      progress: 0,
      months: phaseMonths
    });
  }

  return {
    goalTitle: goalTitle,
    category: category,
    categoryName: isCustom ? (lang === "tr" ? "Özel Hedef" : "Custom Goal") : (template.title[lang] || template.title['en']),
    durationMonths: totalMonths,
    progress: 0,
    streak: 0,
    lastActiveDate: null,
    phases: phases,
    lang: lang
  };
}

/**
 * Returns dynamic phase titles based on category, phase sequence and language.
 */
function getPhaseTitle(category, phaseNum, totalPhases, lang = "tr") {
  if (category === 'custom') {
    if (phaseNum === totalPhases) return lang === "tr" ? "Nihai Hedef Başarısı" : "Final Goal Achievement";
    return lang === "tr" ? `Kilometre Taşı Aşaması ${phaseNum}` : `Milestone Phase ${phaseNum}`;
  }
  
  const phaseThemes = {
    coding: {
      en: ["Fundamentals & Core Concepts", "Frameworks & Project Assembly", "Database, API & Full-Stack", "Optimization, Portfolio & Careers"],
      tr: ["Temeller ve Temel Kavramlar", "Frameworkler ve Proje Birleştirme", "Veritabanı, API ve Full-Stack", "Optimizasyon, Portfolyo ve Kariyer"]
    },
    fitness: {
      en: ["Routine & Baseline Fitness", "Strength & Split Progressions", "Endurance & Speed Building", "Peak Conditioning & Celebration"],
      tr: ["Rutin ve Temel Kondisyon", "Güç ve Bölgesel Gelişim", "Dayanıklılık ve Hız Kazanma", "Zirve Seviye ve Kutlama"]
    },
    language: {
      en: ["Alphabet & Essential Vocab", "Conversations & Past Tense", "Complex Structures & Fluency", "Native Immersion & Certification"],
      tr: ["Alfabe ve Temel Kelimeler", "Konuşma ve Geçmiş Zaman", "Karmaşık Yapılar ve Akıcılık", "Doğal Konuşma ve Sertifika"]
    },
    writing: {
      en: ["Outlining & World-Building", "First Half Drafting", "Climax & Resolution Drafting", "Editing & Manuscript Prep"],
      tr: ["Kurgu Taslağı ve Dünya İnşası", "İlk Yarı Yazımı", "Zirve ve Çözüm Yazımı", "Düzenleme ve Taslak Hazırlığı"]
    },
    finance: {
      en: ["Budgeting & Emergency Fund", "Debt Paydown & First Stocks", "Wealth Building & Savings Boost", "Retirement Strategy & Freedom"],
      tr: ["Bütçeleme ve Acil Durum Fonu", "Borç Kapatma ve İlk Yatırımlar", "Birikim ve Varlık Büyütme", "Emeklilik Stratejisi ve Özgürlük"]
    }
  };

  const themes = (phaseThemes[category] && phaseThemes[category][lang]) || (lang === "tr" ? ["Hazırlık", "Uygulama", "İyileştirme", "Başarı"] : ["Core Prep", "Execution", "Refinement", "Achievement"]);
  
  if (totalPhases === 1) {
    return lang === "tr" ? "Hızlandırılmış Yol Haritası" : "Compressed Roadmap";
  } else if (totalPhases === 2) {
    return phaseNum === 1 ? themes[0] : themes[3];
  } else if (totalPhases === 3) {
    return phaseNum === 1 ? themes[0] : (phaseNum === 2 ? themes[2] : themes[3]);
  } else {
    return themes[phaseNum - 1] || (lang === "tr" ? `Aşama ${phaseNum} Odak` : `Phase ${phaseNum} Focus`);
  }
}

// Export for usage in ES or script inclusion
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { generateBreakdown, GOAL_TEMPLATES };
}
