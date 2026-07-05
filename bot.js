/**
 * Telegram Quiz Bot
 * 
 * Ushbu bot Node.js, Telegraf (v4) va Supabase (PostgreSQL) ma'lumotlar bazasi yordamida yozilgan.
 * Bot 3 ta tilda (Uzb, Rus, Eng) va 3 ta qiyinchilik darajasida (Oson, O'rta, Qiyin) ishlaydi.
 * Botda ilg'or admin panel (/admin) funksiyasi mavjud.
 */

const { Telegraf, Markup } = require('telegraf');
const { Pool, types } = require('pg');

// Katta sonlar (BIGINT: Telegram ID, ban vaqti) matn emas, son sifatida o'qilsin
types.setTypeParser(20, (val) => (val === null ? null : parseInt(val, 10)));

// ==========================================
// KONFIGURATSIYA (CONFIGURATION)
// ==========================================

const BOT_TOKEN = '8897286573:AAF78f190c3e_DJe-BnhQhCX1QRUjvFlZZ4'; 

const ADMIN_ID = 7668716744;

// Supabase (PostgreSQL) ulanish satri.
// Supabase → Project Settings → Database → Connection string → URI dan oling.
// Tavsiya: uni to'g'ridan-to'g'ri shu yerga emas, DATABASE_URL muhit o'zgaruvchisiga qo'ying.
const DATABASE_URL = process.env.DATABASE_URL || 'BU_YERGA_SUPABASE_CONNECTION_STRING';

const token = process.env.BOT_TOKEN || BOT_TOKEN;

if (!token || token === 'YOUR_BOT_TOKEN_HERE') {
  console.error('XATOLIK: Bot tokeni ko\'rsatilmagan! bot.js faylidagi BOT_TOKEN o\'zgaruvchisini tahrirlang.');
  process.exit(1);
}

const bot = new Telegraf(token);

// ==========================================
// SAVOLLAR (QUESTIONS - LANG & DIFFICULTY)
// ==========================================

const questions = {
  uz: {
    easy: [
      {
        question: "Hisoblang: 12 + 8 / 2 - 3",
        options: ["7", "13", "11", "9"],
        correct: 1 // index: 13
      },
      {
        question: "Kvadratning tomoni 6 sm bo'lsa, uning yuzini toping.",
        options: ["12 sm²", "24 sm²", "36 sm²", "18 sm²"],
        correct: 2 // index: 36 sm²
      },
      {
        question: "Tenglamani yeching: 2x - 5 = 7",
        options: ["6", "1", "4", "5"],
        correct: 0 // index: 6
      },
      {
        question: "80 sonining 25% qismini toping.",
        options: ["15", "20", "25", "30"],
        correct: 1 // index: 20
      },
      {
        question: "Hisoblang: √144 + √25",
        options: ["13", "15", "17", "19"],
        correct: 2 // index: 17
      }
    ],
    medium: [
      {
        question: "x² - 5x + 6 = 0 kvadrat tenglamaning ildizlari ko'paytmasini toping.",
        options: ["5", "-5", "6", "-6"],
        correct: 2 // index: 6
      },
      {
        question: "To'g'ri burchakli uchburchakning katetlari 3 va 4 ga teng. Uning gipotenuzasini toping.",
        options: ["5", "6", "7", "8"],
        correct: 0 // index: 5
      },
      {
        question: "Hisoblang: log₂8 + log₃9",
        options: ["4", "5", "6", "7"],
        correct: 1 // index: 5
      },
      {
        question: "Ifodani soddalashtiring: sin²α + cos²α + tg²α",
        options: ["sin²α", "cos²α", "1/cos²α", "1/sin²α"],
        correct: 2 // index: 1/cos²α
      },
      {
        question: "Hisoblang: √(12 * 3) - √81",
        options: ["-3", "0", "3", "6"],
        correct: 0 // index: -3
      }
    ],
    hard: [
      {
        question: "Uchburchakning tomonlari a=13, b=14, c=15 bo'lsa, uning ichiga chizilgan aylana radiusini (r) toping.",
        options: ["3", "4", "5", "6"],
        correct: 1 // index: 4
      },
      {
        question: "Quyidagi irratsional ifodani soddalashtiring: √(7 + 4√3) - √(7 - 4√3)",
        options: ["4", "2", "2√3", "4√3"],
        correct: 2 // index: 2√3
      },
      {
        question: "To'g'ri burchakli uchburchakda gipotenuza c=10 va to'g'ri burchakdan tushirilgan balandlik h=4.8. Ushbu uchburchakning katetlari yig'indisini toping.",
        options: ["12", "14", "16", "18"],
        correct: 1 // index: 14
      },
      {
        question: "Quyidagi tenglamaning haqiqiy ildizlari sonini toping: √(x + 3 - 4√(x-1)) + √(x + 8 - 6√(x-1)) = 1",
        options: ["1 ta", "2 ta", "ildizi yo'q", "cheksiz ko'p"],
        correct: 3 // index: cheksiz ko'p
      },
      {
        question: "Doiraga tashqi chizilgan teng yonli trapetsiyaning asoslari 4 va 16 ga teng. Ushbu doiraning yuzini toping (π = 3 deb oling).",
        options: ["36", "48", "64", "75"],
        correct: 1 // index: 48
      },
      {
        question: "Quyidagi ifodaning qiymatini hisoblang: ∛(20 + 14√2) + ∛(20 - 14√2)",
        options: ["4", "2√2", "6", "4√2"],
        correct: 0 // index: 4
      },
      {
        question: "Muntazam tetraedrning qirrasi a = 6 ga teng. Uning to'la sirti yuzini toping.",
        options: ["18√3", "36√3", "24√3", "54√3"],
        correct: 1 // index: 36√3
      },
      {
        question: "Quyidagi cheksiz zanjirli ifodaning qiymatini toping: √(6 + √(6 + √(6 + ...)))",
        options: ["2", "3", "6", "9"],
        correct: 1 // index: 3
      }
    ]
  },
  ru: {
    easy: [
      {
        question: "Вычислите: 12 + 8 / 2 - 3",
        options: ["7", "13", "11", "9"],
        correct: 1 // index: 13
      },
      {
        question: "Если сторона квадрата равна 6 см, найдите его площадь.",
        options: ["12 см²", "24 см²", "36 см²", "18 см²"],
        correct: 2 // index: 36 см²
      },
      {
        question: "Решите уравнение: 2x - 5 = 7",
        options: ["6", "1", "4", "5"],
        correct: 0 // index: 6
      },
      {
        question: "Найдите 25% от числа 80.",
        options: ["15", "20", "25", "30"],
        correct: 1 // index: 20
      },
      {
        question: "Вычислите: √144 + √25",
        options: ["13", "15", "17", "19"],
        correct: 2 // index: 17
      }
    ],
    medium: [
      {
        question: "Найдите произведение корней квадратного уравнения x² - 5x + 6 = 0.",
        options: ["5", "-5", "6", "-6"],
        correct: 2 // index: 6
      },
      {
        question: "Катеты прямоугольного треугольника равны 3 и 4. Найдите его гипотенузу.",
        options: ["5", "6", "7", "8"],
        correct: 0 // index: 5
      },
      {
        question: "Вычислите: log₂8 + log₃9",
        options: ["4", "5", "6", "7"],
        correct: 1 // index: 5
      },
      {
        question: "Упростите выражение: sin²α + cos²α + tg²α",
        options: ["sin²α", "cos²α", "1/cos²α", "1/sin²α"],
        correct: 2 // index: 1/cos²α
      },
      {
        question: "Вычислите: √(12 * 3) - √81",
        options: ["-3", "0", "3", "6"],
        correct: 0 // index: -3
      }
    ],
    hard: [
      {
        question: "Если стороны треугольника равны a=13, b=14, c=15, найдите радиус вписанной окружности (r).",
        options: ["3", "4", "5", "6"],
        correct: 1 // index: 4
      },
      {
        question: "Упростите следующее иррациональное выражение: √(7 + 4√3) - √(7 - 4√3)",
        options: ["4", "2", "2√3", "4√3"],
        correct: 2 // index: 2√3
      },
      {
        question: "В прямоугольном треугольнике гипотенуза c=10, а высота, опущенная из прямого угла, h=4.8. Найдите сумму катетов этого треугольника.",
        options: ["12", "14", "16", "18"],
        correct: 1 // index: 14
      },
      {
        question: "Найдите количество вещественных корней следующего уравнения: √(x + 3 - 4√(x-1)) + √(x + 8 - 6√(x-1)) = 1",
        options: ["1", "2", "нет корней", "бесконечно много"],
        correct: 3 // index: бесконечно много
      },
      {
        question: "Основания равнобедренной трапеции, описанной около окружности, равны 4 и 16. Найдите площадь этого круга (примите π = 3).",
        options: ["36", "48", "64", "75"],
        correct: 1 // index: 48
      },
      {
        question: "Вычислите значение следующего выражения: ∛(20 + 14√2) + ∛(20 - 14√2)",
        options: ["4", "2√2", "6", "4√2"],
        correct: 0 // index: 4
      },
      {
        question: "Ребро правильного тетраэдра равно a = 6. Найдите площадь его полной поверхности.",
        options: ["18√3", "36√3", "24√3", "54√3"],
        correct: 1 // index: 36√3
      },
      {
        question: "Найдите значение следующего бесконечного цепного выражения: √(6 + √(6 + √(6 + ...)))",
        options: ["2", "3", "6", "9"],
        correct: 1 // index: 3
      }
    ]
  },
  en: {
    easy: [
      {
        question: "Calculate: 12 + 8 / 2 - 3",
        options: ["7", "13", "11", "9"],
        correct: 1 // index: 13
      },
      {
        question: "If the side of a square is 6 cm, find its area.",
        options: ["12 cm²", "24 cm²", "36 cm²", "18 cm²"],
        correct: 2 // index: 36 cm²
      },
      {
        question: "Solve the equation: 2x - 5 = 7",
        options: ["6", "1", "4", "5"],
        correct: 0 // index: 6
      },
      {
        question: "Find 25% of the number 80.",
        options: ["15", "20", "25", "30"],
        correct: 1 // index: 20
      },
      {
        question: "Calculate: √144 + √25",
        options: ["13", "15", "17", "19"],
        correct: 2 // index: 17
      }
    ],
    medium: [
      {
        question: "Find the product of the roots of the quadratic equation x² - 5x + 6 = 0.",
        options: ["5", "-5", "6", "-6"],
        correct: 2 // index: 6
      },
      {
        question: "The legs of a right triangle are 3 and 4. Find its hypotenuse.",
        options: ["5", "6", "7", "8"],
        correct: 0 // index: 5
      },
      {
        question: "Calculate: log₂8 + log₃9",
        options: ["4", "5", "6", "7"],
        correct: 1 // index: 5
      },
      {
        question: "Simplify the expression: sin²α + cos²α + tg²α",
        options: ["sin²α", "cos²α", "1/cos²α", "1/sin²α"],
        correct: 2 // index: 1/cos²α
      },
      {
        question: "Calculate: √(12 * 3) - √81",
        options: ["-3", "0", "3", "6"],
        correct: 0 // index: -3
      }
    ],
    hard: [
      {
        question: "If the sides of a triangle are a=13, b=14, c=15, find the radius of the inscribed circle (r).",
        options: ["3", "4", "5", "6"],
        correct: 1 // index: 4
      },
      {
        question: "Simplify the following irrational expression: √(7 + 4√3) - √(7 - 4√3)",
        options: ["4", "2", "2√3", "4√3"],
        correct: 2 // index: 2√3
      },
      {
        question: "In a right triangle, the hypotenuse c=10 and the height dropped from the right angle h=4.8. Find the sum of the legs of this triangle.",
        options: ["12", "14", "16", "18"],
        correct: 1 // index: 14
      },
      {
        question: "Find the number of real roots of the following equation: √(x + 3 - 4√(x-1)) + √(x + 8 - 6√(x-1)) = 1",
        options: ["1", "2", "no roots", "infinitely many"],
        correct: 3 // index: infinitely many
      },
      {
        question: "The bases of an isosceles trapezoid circumscribed around a circle are 4 and 16. Find the area of this circle (take π = 3).",
        options: ["36", "48", "64", "75"],
        correct: 1 // index: 48
      },
      {
        question: "Calculate the value of the following expression: ∛(20 + 14√2) + ∛(20 - 14√2)",
        options: ["4", "2√2", "6", "4√2"],
        correct: 0 // index: 4
      },
      {
        question: "The edge of a regular tetrahedron is a = 6. Find its total surface area.",
        options: ["18√3", "36√3", "24√3", "54√3"],
        correct: 1 // index: 36√3
      },
      {
        question: "Find the value of the following infinite nested radical: √(6 + √(6 + √(6 + ...)))",
        options: ["2", "3", "6", "9"],
        correct: 1 // index: 3
      }
    ]
  }
};

// ==========================================
// TARJIMAlAR (UI TRANSLATIONS)
// ==========================================

const strings = {
  uz: {
    welcome: (name) => `👋 <b>Assalomu alaykum, ${name}!</b>\n\n🎯 <b>Quiz/Test Botga xush kelibsiz!</b>\n\nBu bot orqali siz turli darajadagi matematika masalalari bo'yicha o'z bilimingizni sinab ko'rishingiz mumkin.`,
    guide: `📋 <b>Qisqa yo'riqnoma:</b>\n` +
      `• Test tanlangan darajaga qarab savollardan iborat.\n` +
      `• Har bir savolga A, B, C, D variantlari taklif qilinadi.\n` +
      `• Javob bosilgach, 1 soniyadan keyin avtomatik keyingisiga o'tadi.\n` +
      `• Natijalar ma'lumotlar bazasida saqlanadi.\n\n` +
      `Tayyor bo'lsangiz, quyidagi tugmani bosing va boshlang:`,
    btnStart: '🚀 Testni boshlash',
    btnStats: '📊 Statistika',
    btnRestart: '🔄 Qayta ishlash',
    btnLang: '🌐 Tilni o\'zgartirish',
    selectLang: '🌐 Iltimos, tilni tanlang:\n🌐 Пожалуйста, выберите язык:\n🌐 Please select a language:',
    langSet: 'Muvaffaqiyatli tanlandi! 👍',
    selectDiff: '🎯 <b>Test qiyinchilik darajasini tanlang:</b>',
    diffEasy: '🟢 Oson',
    diffMedium: '🟡 O\'rta',
    diffHard: '🔴 Qiyin',
    difficulty: 'Daraja',
    yourAnswer: 'Sizning javobingiz',
    correct: '✅ To\'g\'ri!',
    incorrect: '❌ Xato! To\'g\'ri javob',
    completed: '🏁 Test yakunlandi!',
    name: 'Ism',
    score: 'To\'g\'ri javob',
    result: 'Natija',
    grade: 'Baho',
    gradeA: '🏆 A\'lo',
    gradeB: '👍 Yaxshi',
    gradeC: '🙂 Qoniqarli',
    gradeD: '📚 Yana harakat qiling',
    noStats: 'sizda hali saqlangan natijalar yo\'q. Test yechishni boshlang!',
    statsTitle: 'Oxirgi 5 ta test natijalaringiz:',
    leaderboardTitle: '🏆 Eng yaxshi natijalar reytingi (Top 10):',
    leaderboardEmpty: '🏆 <b>Leaderboard bo\'sh!</b> Hali hech kim test topshirmadi.',
    cleared: '🧹 <b>Chat va natijalar muvaffaqiyatli tozalandi!</b>',
    error: 'Tizimda xatolik yuz berdi.',
    sessionPrompt: 'Iltimos, avval testni boshlang!'
  },
  ru: {
    welcome: (name) => `👋 <b>Здравствуйте, ${name}!</b>\n\n🎯 <b>Добро пожаловать в Quiz/Test Bot!</b>\n\nВ этом боте вы можете проверить свои знания по математическим задачам разной сложности.`,
    guide: `📋 <b>Краткая инструкция:</b>\n` +
      `• Количество вопросов зависит от выбранной сложности.\n` +
      `• Для каждого вопроса предлагаются варианты A, B, C, D.\n` +
      `• После выбора ответа переход к следующему вопросу происходит автоматически через 1 секунду.\n` +
      `• Результаты сохраняются в базе данных.\n\n` +
      `Если вы готовы, нажмите кнопку ниже и начните:`,
    btnStart: '🚀 Начать тест',
    btnStats: '📊 Статистика',
    btnRestart: '🔄 Пройти заново',
    btnLang: '🌐 Изменить язык',
    selectLang: '🌐 Пожалуйста, выберите язык:\n🌐 Iltimos, tilni tanlang:\n🌐 Please select a language:',
    langSet: 'Язык успешно выбран! 👍',
    selectDiff: '🎯 <b>Выберите уровень сложности теста:</b>',
    diffEasy: '🟢 Легкий',
    diffMedium: '🟡 Средний',
    diffHard: '🔴 Сложный',
    difficulty: 'Сложность',
    yourAnswer: 'Ваш ответ',
    correct: '✅ Правильно!',
    incorrect: '❌ Неправильно! Правильный ответ',
    completed: '🏁 Тест завершен!',
    name: 'Имя',
    score: 'Правильные ответы',
    result: 'Результат',
    grade: 'Оценка',
    gradeA: '🏆 Отлично',
    gradeB: '👍 Хорошо',
    gradeC: '🙂 Удовлетворительно',
    gradeD: '📚 Попробуйте еще раз',
    noStats: 'у вас еще нет сохраненных результатов. Начните проходить тесты!',
    statsTitle: 'Ваши последние 5 результатов тестов:',
    leaderboardTitle: '🏆 Рейтинг лучших результатов (Топ 10):',
    leaderboardEmpty: '🏆 <b>Таблица лидеров пуста!</b> Никто еще не проходил тест.',
    cleared: '🧹 <b>Чат и история успешно очищены!</b>',
    error: 'Произошла системная ошибка.',
    sessionPrompt: 'Пожалуйста, сначала начните тест!'
  },
  en: {
    welcome: (name) => `👋 <b>Hello, ${name}!</b>\n\n🎯 <b>Welcome to the Quiz/Test Bot!</b>\n\nIn this bot, you can test your knowledge on math questions of varying difficulties.`,
    guide: `📋 <b>Brief instructions:</b>\n` +
      `• The number of questions depends on the selected difficulty.\n` +
      `• A, B, C, D options are provided for each question.\n` +
      `• After selecting an answer, it automatically proceeds to the next question in 1 second.\n` +
      `• Results are saved in the database.\n\n` +
      `If you are ready, press the button below to start:`,
    btnStart: '🚀 Start Quiz',
    btnStats: '📊 Statistics',
    btnRestart: '🔄 Restart',
    btnLang: '🌐 Change language',
    selectLang: '🌐 Please select a language:\n🌐 Iltimos, tilni tanlang:\n🌐 Пожалуйста, выберите язык:',
    langSet: 'Language set successfully! 👍',
    selectDiff: '🎯 <b>Select test difficulty level:</b>',
    diffEasy: '🟢 Easy',
    diffMedium: '🟡 Medium',
    diffHard: '🔴 Hard',
    difficulty: 'Difficulty',
    yourAnswer: 'Your answer',
    correct: '✅ Correct!',
    incorrect: '❌ Incorrect! Correct answer',
    completed: '🏁 Quiz completed!',
    name: 'Name',
    score: 'Correct answers',
    result: 'Result',
    grade: 'Grade',
    gradeA: '🏆 Excellent',
    gradeB: '👍 Good',
    gradeC: '🙂 Satisfactory',
    gradeD: '📚 Try again',
    noStats: 'you do not have any saved results yet. Start the quiz!',
    statsTitle: 'Your last 5 quiz results:',
    leaderboardTitle: '🏆 Best Results Leaderboard (Top 10):',
    leaderboardEmpty: '🏆 <b>Leaderboard is empty!</b> No one has taken the quiz yet.',
    cleared: '🧹 <b>Chat and history successfully cleared!</b>',
    error: 'A system error occurred.',
    sessionPrompt: 'Please start the quiz first!'
  }
};

// ==========================================
// MA'LUMOTLAR BAZASI (DATABASE)
// ==========================================

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

pool.on('error', (err) => {
  console.error('PostgreSQL pool xatoligi:', err.message);
});

// Qisqa yordamchi: so'rov yuborib, qatorlar massivini qaytaradi
async function dbQuery(text, params = []) {
  const res = await pool.query(text, params);
  return res.rows;
}

// Jadvallarni yaratish (agar mavjud bo'lmasa)
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS results (
      id SERIAL PRIMARY KEY,
      user_id BIGINT,
      username TEXT,
      score INTEGER,
      total INTEGER,
      percent INTEGER,
      date TEXT,
      difficulty TEXT
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_langs (
      user_id BIGINT PRIMARY KEY,
      lang TEXT,
      username TEXT,
      fullname TEXT
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bans (
      user_id BIGINT PRIMARY KEY,
      ban_level INTEGER DEFAULT 0,
      ban_until BIGINT DEFAULT 0,
      warnings INTEGER DEFAULT 0
    )
  `);

  console.log('Supabase (PostgreSQL) jadvallar tayyor.');
}

async function saveResult(userId, username, score, total, percent, difficulty) {
  const dateStr = new Date().toLocaleDateString('uz-UZ', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });

  const rows = await dbQuery(
    `INSERT INTO results (user_id, username, score, total, percent, date, difficulty)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [userId, username, score, total, percent, dateStr, difficulty]
  );
  return rows[0].id;
}

async function getUserStats(userId) {
  return dbQuery(
    `SELECT score, total, percent, date, difficulty FROM results WHERE user_id = $1 ORDER BY id DESC LIMIT 5`,
    [userId]
  );
}

async function getLeaderboard() {
  // Har bir foydalanuvchining eng yaxshi natijasini olamiz
  return dbQuery(`
    SELECT username, max_percent, score, total FROM (
      SELECT DISTINCT ON (user_id)
             user_id, username, percent AS max_percent, score, total
      FROM results
      ORDER BY user_id, percent DESC, score DESC
    ) t
    ORDER BY max_percent DESC, score DESC
    LIMIT 10
  `);
}

async function clearUserResults(userId) {
  await dbQuery(`DELETE FROM results WHERE user_id = $1`, [userId]);
}

async function saveUserLang(userId, lang, username, fullname) {
  await dbQuery(
    `INSERT INTO user_langs (user_id, lang, username, fullname) VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id) DO UPDATE SET lang = EXCLUDED.lang, username = EXCLUDED.username, fullname = EXCLUDED.fullname`,
    [userId, lang, username, fullname]
  );
}

async function getUserLang(userId) {
  const rows = await dbQuery(`SELECT lang FROM user_langs WHERE user_id = $1`, [userId]);
  return rows[0] ? rows[0].lang : 'uz';
}

/**
 * Aniq bitta a'zoning ma'lumotlarini ID bo'yicha olish
 */
async function getUserById(userId) {
  const rows = await dbQuery(`SELECT user_id, username, fullname FROM user_langs WHERE user_id = $1`, [userId]);
  return rows[0];
}

/**
 * Barcha foydalanuvchilar ro'yxatini olish (tarqatish uchun)
 */
async function getAllUsers() {
  const rows = await dbQuery(`
    SELECT DISTINCT user_id FROM (
      SELECT user_id FROM user_langs
      UNION
      SELECT user_id FROM results
    ) t
  `);
  return rows.map(r => r.user_id);
}

/**
 * Oxirgi 15 ta faol a'zoni olish (Admin orqali shaxsiy xabar yozish uchun)
 */
async function getRecentUsersList() {
  return dbQuery(`
    SELECT user_id,
           COALESCE(fullname, 'No Name') as fullname,
           COALESCE(username, 'No Username') as username
    FROM user_langs
    ORDER BY user_id DESC
    LIMIT 15
  `);
}

async function getAdminStats() {
  const rows = await dbQuery(`
    SELECT
      (SELECT COUNT(DISTINCT user_id) FROM (SELECT user_id FROM user_langs UNION SELECT user_id FROM results) t) as total_users,
      (SELECT COUNT(*) FROM results) as total_tests,
      (SELECT COUNT(*) FROM results WHERE difficulty = 'easy') as easy_tests,
      (SELECT COUNT(*) FROM results WHERE difficulty = 'medium') as medium_tests,
      (SELECT COUNT(*) FROM results WHERE difficulty = 'hard') as hard_tests
  `);
  return rows[0];
}

// ==========================================
// BAN (BLOKLASH) TIZIMI
// ==========================================

// Ban bosqichlari: daraja -> davomiylik (millisekundlarda)
const BAN_DURATIONS = {
  1: 60 * 60 * 1000,            // 1-ban: 1 soat
  2: 24 * 60 * 60 * 1000,       // 2-ban: 1 kun
  3: 30 * 24 * 60 * 60 * 1000,  // 3-ban: 1 oy
  4: 365 * 24 * 60 * 60 * 1000  // 4-ban va undan keyin: 1 yil
};
const BAN_MAX_LEVEL = 4;
const WARN_LIMIT = 3; // shuncha ruxsatsiz urinishdan keyin bloklanadi

async function getBan(userId) {
  const rows = await dbQuery(`SELECT user_id, ban_level, ban_until, warnings FROM bans WHERE user_id = $1`, [userId]);
  return rows[0];
}

async function upsertBan(userId, banLevel, banUntil, warnings) {
  await dbQuery(
    `INSERT INTO bans (user_id, ban_level, ban_until, warnings) VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id) DO UPDATE SET ban_level = EXCLUDED.ban_level, ban_until = EXCLUDED.ban_until, warnings = EXCLUDED.warnings`,
    [userId, banLevel, banUntil, warnings]
  );
}

async function clearBan(userId) {
  await dbQuery(`DELETE FROM bans WHERE user_id = $1`, [userId]);
}

function formatBanDuration(level) {
  switch (level) {
    case 1: return '1 soat';
    case 2: return '1 kun';
    case 3: return '1 oy';
    default: return '1 yil';
  }
}

function formatRemaining(ms) {
  const totalMin = Math.max(1, Math.ceil(ms / 60000));
  const days = Math.floor(totalMin / 1440);
  const hours = Math.floor((totalMin % 1440) / 60);
  const mins = totalMin % 60;
  const parts = [];
  if (days) parts.push(`${days} kun`);
  if (hours) parts.push(`${hours} soat`);
  if (mins) parts.push(`${mins} daqiqa`);
  return parts.join(' ');
}

/**
 * Non-admin foydalanuvchi admin bo'limiga uringanда chaqiriladi.
 * Ogohlantirish beradi; WARN_LIMIT ga yetganda bosqichli ban qo'yadi.
 */
async function handleUnauthorizedAdmin(ctx) {
  const userId = ctx.from.id;
  try {
    const ban = await getBan(userId);
    let warnings = ban ? (ban.warnings || 0) : 0;
    let level = ban ? (ban.ban_level || 0) : 0;
    warnings++;

    if (warnings >= WARN_LIMIT) {
      // Ban darajasini oshirib, bloklaymiz
      level = Math.min(level + 1, BAN_MAX_LEVEL);
      const banUntil = Date.now() + BAN_DURATIONS[level];
      await upsertBan(userId, level, banUntil, 0);

      const durText = formatBanDuration(level);
      const banMsg = `🚫 <b>Siz bloklandingiz!</b>\n\n` +
        `Admin panelга ruxsatsiz kirishga qayta-qayta urinдingiz.\n\n` +
        `⛔️ Blok muddati: <b>${durText}</b>\n` +
        `📛 Blok darajasi: <b>${level}</b>-bosqich\n\n` +
        `<i>Muddat tugagach botдан yana foydalanishingiz mumkin.</i>`;

      if (ctx.callbackQuery) {
        await ctx.answerCbQuery(`🚫 ${durText}ga bloklandingiz!`, { show_alert: true }).catch(() => {});
      }
      await ctx.replyWithHTML(banMsg).catch(() => {});

      // Adminга ogohlantirish
      await ctx.telegram.sendMessage(
        ADMIN_ID,
        `🔔 <b>Yangi ban!</b>\n\nFoydalanuvchi <code>${userId}</code> admin panelни suiiste'mol qilgani uchun <b>${durText}</b>ga bloklandi (${level}-bosqich).\n\nBloкни bekor qilish: <code>/unban ${userId}</code>`,
        { parse_mode: 'HTML' }
      ).catch(() => {});
    } else {
      // Hali ban emas — ogohlantiramiz
      await upsertBan(userId, level, 0, warnings);
      const left = WARN_LIMIT - warnings;
      const warnMsg = `⚠️ <b>Ogohlantirish!</b>\n\n` +
        `Bu bo'lim faqat admin uchun 🔒\n` +
        `Yana <b>${left}</b> marta urinsangiz, botдан bloklanasiz!`;

      if (ctx.callbackQuery) {
        await ctx.answerCbQuery(`⚠️ Ruxsat yo'q! Yana ${left} marta = ban`, { show_alert: true }).catch(() => {});
      }
      await ctx.replyWithHTML(warnMsg).catch(() => {});
    }
  } catch (e) {
    console.error('handleUnauthorizedAdmin xatoligi:', e);
  }
}

// ==========================================
// STATE (HOLAT) BOSHQARUVI
// ==========================================

const userStates = new Map();

// ==========================================
// YORDAMCHI FUNKSIYALAR (HELPERS)
// ==========================================

// Chiziqli ajratgichlar (dizayn uchun)
const DIVIDER = '━━━━━━━━━━━━━━━';

function getProgressBar(current, total) {
  const filled = '▰';
  const empty = '▱';
  return `${filled.repeat(current)}${empty.repeat(total - current)}  ${current}/${total}`;
}

/**
 * Variantlarni chiroyli ko'rinishda chizadi.
 * Javob berilganda (correctIdx berilsa): to'g'ri variant ✅, xato tanlangan ❌, qolganlari ▫️.
 */
function renderOptions(options, selectedIdx = null, correctIdx = null) {
  const letters = ['A', 'B', 'C', 'D'];
  return options.map((opt, i) => {
    let marker = '▫️';
    if (correctIdx !== null) {
      if (i === correctIdx) marker = '✅';
      else if (i === selectedIdx) marker = '❌';
    }
    return `${marker} <b>${letters[i]})</b> ${escapeHTML(opt)}`;
  }).join('\n');
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendQuestion(ctx, userId, messageId = null) {
  const state = userStates.get(userId);
  if (!state) return;

  const lang = state.lang;
  const diff = state.difficulty;
  const currentIdx = state.currentQuestionIndex;
  
  const qList = questions[lang][diff];
  const total = qList.length;
  const q = qList[currentIdx];

  const progressBar = getProgressBar(currentIdx + 1, total);

  const diffFull = strings[lang][`diff${diff.charAt(0).toUpperCase() + diff.slice(1)}`];

  const text = `🧠 <b>Savol ${currentIdx + 1}/${total}</b>  •  ${diffFull}\n` +
    `<code>${progressBar}</code>\n` +
    `${DIVIDER}\n\n` +
    `<b>${escapeHTML(q.question)}</b>\n\n` +
    `${renderOptions(q.options)}\n\n` +
    `${DIVIDER}\n` +
    `<i>👇 Javobni tanlang:</i>`;

  const keyboard = Markup.inlineKeyboard([
    [
      Markup.button.callback('A', 'answer:0'),
      Markup.button.callback('B', 'answer:1'),
      Markup.button.callback('C', 'answer:2'),
      Markup.button.callback('D', 'answer:3')
    ]
  ]);

  if (messageId) {
    try {
      await ctx.telegram.editMessageText(ctx.chat.id, messageId, null, text, {
        parse_mode: 'HTML',
        ...keyboard
      });
    } catch (err) {
      const sentMsg = await ctx.replyWithHTML(text, keyboard);
      state.lastMessageId = sentMsg.message_id;
    }
  } else {
    const sentMsg = await ctx.replyWithHTML(text, keyboard);
    state.lastMessageId = sentMsg.message_id;
  }
}

async function showStats(ctx) {
  const userId = ctx.from.id;
  const lang = await getUserLang(userId);
  const fullName = [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(' ');

  try {
    const rows = await getUserStats(userId);

    if (rows.length === 0) {
      return ctx.replyWithHTML(`📊 <b>${escapeHTML(fullName)}</b>, ${strings[lang].noStats}`);
    }

    let message = `📊 <b>${escapeHTML(fullName)}</b>\n<i>${strings[lang].statsTitle}</i>\n${DIVIDER}\n\n`;
    rows.forEach((row, index) => {
      let rating = '';
      if (row.percent >= 90) rating = strings[lang].gradeA;
      else if (row.percent >= 70) rating = strings[lang].gradeB;
      else if (row.percent >= 50) rating = strings[lang].gradeC;
      else rating = strings[lang].gradeD;

      let diffText = '';
      if (row.difficulty) {
        const dKey = `diff${row.difficulty.charAt(0).toUpperCase() + row.difficulty.slice(1)}`;
        diffText = ` · ${strings[lang][dKey] || row.difficulty}`;
      }

      message += `${index + 1}. 📅 <b>${row.date}</b>${diffText}\n` +
        `     └ ✅ <code>${row.score}/${row.total}</code> · ${row.percent}% · ${rating}\n\n`;
    });

    await ctx.replyWithHTML(message);
  } catch (error) {
    console.error('Statistika xatoligi:', error);
    ctx.reply(strings[lang].error);
  }
}

// ==========================================
// HANDLERLAR (HANDLERS)
// ==========================================

// BAN TEKSHIRUVI: bloklangan foydalanuvchi botни umuman ishlata olmaydi
bot.use(async (ctx, next) => {
  const userId = ctx.from ? ctx.from.id : null;
  if (!userId || userId === ADMIN_ID) return next();

  try {
    const ban = await getBan(userId);
    if (ban && ban.ban_until && ban.ban_until > Date.now()) {
      const remaining = formatRemaining(ban.ban_until - Date.now());
      if (ctx.callbackQuery) {
        await ctx.answerCbQuery(`🚫 Siz bloklangansiz! Qolgan: ${remaining}`, { show_alert: true }).catch(() => {});
      } else {
        await ctx.replyWithHTML(
          `🚫 <b>Siz bloklangansiz!</b>\n\n` +
          `Admin panelни suiiste'mol qilганingiz uchun botдан foydalanish cheklangan.\n\n` +
          `⏳ Blok tugashiga: <b>${remaining}</b> qoldi.`
        ).catch(() => {});
      }
      return; // next() chaqirilmaydi — so'rov bloklanadi
    }

    // Muddat tugagan bo'lsa, ban_until ni nolga tushiramiz (daraja saqlanadi)
    if (ban && ban.ban_until && ban.ban_until <= Date.now()) {
      await upsertBan(userId, ban.ban_level, 0, 0);
    }
  } catch (e) {
    console.error('Ban middleware xatoligi:', e);
  }

  return next();
});

// Global matn/sms tarqatish filtri va Shaxsiy xabarlar boshqaruvi
bot.on('message', async (ctx, next) => {
  const userId = ctx.from.id;
  const state = userStates.get(userId);
  
  if (state && userId === ADMIN_ID) {
    // 1. HAMMAGA XABAR TARQATISH (BROADCAST)
    if (state.adminState === 'waiting_for_broadcast_msg') {
      const text = ctx.message.text ? ctx.message.text.toLowerCase().trim() : '';
      if (text === 'bekor' || text === 'cancel') {
        userStates.delete(userId);
        return ctx.reply('❌ Tarqatish bekor qilindi.');
      }
      
      await ctx.reply('📣 Xabarni barcha foydalanuvchilarga yuborish boshlandi, iltimos kuting...');
      
      try {
        const users = await getAllUsers();
        if (users.length === 0) {
          userStates.delete(userId);
          return ctx.reply('Bazada birorta ham foydalanuvchi topilmadi.');
        }
        
        let success = 0;
        let fail = 0;
        
        for (const uId of users) {
          try {
            await ctx.telegram.copyMessage(uId, ctx.chat.id, ctx.message.message_id);
            success++;
          } catch (err) {
            fail++;
          }
        }
        
        userStates.delete(userId);
        await ctx.replyWithHTML(
          `📣 <b>Tarqatish yakunlandi!</b>\n\n` +
          `✅ Muvaffaqiyatli: <b>${success}</b> ta foydalanuvchiga\n` +
          `❌ Yetkazilmadi (bloklaganlar): <b>${fail}</b> ta`
        );
      } catch (error) {
        console.error('Broadcast xatoligi:', error);
        userStates.delete(userId);
        ctx.reply('Xabar tarqatish jarayonida xatolik yuz berdi.');
      }
      return;
    }

    // 2. SHAXSIY XABAR KELISHI UCHUN QABUL QILUVCHI ID SINI KUTISH (AGAR ID YOZISHNI TANLAGAN BO'LSA)
    if (state.adminState === 'waiting_for_private_user_id') {
      const text = ctx.message.text ? ctx.message.text.trim() : '';
      if (text.toLowerCase() === 'bekor' || text.toLowerCase() === 'cancel') {
        userStates.delete(userId);
        return ctx.reply('❌ Shaxsiy xabar yuborish bekor qilindi.');
      }

      const targetId = parseInt(text);
      if (isNaN(targetId)) {
        return ctx.reply('❌ Iltimos, faqat raqamlardan iborat Telegram ID kiriting (yoki bekor qilish uchun "bekor" deb yozing):');
      }

      state.targetUserId = targetId;
      state.adminState = 'waiting_for_private_msg_content';
      return ctx.replyWithHTML(`🆔 Qabul qiluvchi ID: <code>${targetId}</code>\n\nEndi ushbu foydalanuvchiga yubormoqchi bo'lgan xabaringizni yozing (matn, rasm, video yoki fayl yuborishingiz mumkin):`);
    }

    // 3. SHAXSIY XABAR KONTENTINI KUTISH VA NUSXALAB YUBORISH
    if (state.adminState === 'waiting_for_private_msg_content') {
      const text = ctx.message.text ? ctx.message.text.toLowerCase().trim() : '';
      if (text === 'bekor' || text === 'cancel') {
        userStates.delete(userId);
        return ctx.reply('❌ Shaxsiy xabar yuborish bekor qilindi.');
      }

      const targetUserId = state.targetUserId;

      try {
        await ctx.telegram.copyMessage(targetUserId, ctx.chat.id, ctx.message.message_id);
        userStates.delete(userId);
        await ctx.replyWithHTML(`✅ Xabar <code>${targetUserId}</code> ID ga muvaffaqiyatli yetkazildi!`);
      } catch (error) {
        console.error('Shaxsiy xabar yuborish xatoligi:', error);
        userStates.delete(userId);
        let reason = 'Noma\'lum xatolik';
        if (error.message && error.message.includes('blocked')) {
          reason = 'Foydalanuvchi botni bloklagan 🚫';
        } else if (error.message && error.message.includes('not found')) {
          reason = 'Bunday foydalanuvchi topilmadi';
        } else if (error.message && error.message.includes('deactivated')) {
          reason = 'Foydalanuvchi Telegram akkauntini o\'chirib tashlagan';
        }
        await ctx.replyWithHTML(
          `❌ <b>Xabar yetkazilmadi!</b>\n\n` +
          `🆔 ID: <code>${targetUserId}</code>\n` +
          `📛 Sabab: ${reason}`
        );
      }
      return;
    }
  }
  return next();
});

// /start buyrug'i
bot.start(async (ctx) => {
  try {
    const userId = ctx.from.id;
    const firstName = ctx.from.first_name || 'User';
    const fullName = [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(' ');
    const username = ctx.from.username ? '@' + ctx.from.username : 'No username';

    // Foydalanuvchi ma'lumotlarini bazada yangilash (har safar /start bosilganda)
    const lang = await getUserLang(userId);
    await saveUserLang(userId, lang, username, fullName);

    const welcomeMsg = strings[lang].welcome(escapeHTML(firstName)) + '\n\n' + strings[lang].guide;

    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback(strings[lang].btnStart, 'select_difficulty')],
      [Markup.button.callback(strings[lang].btnStats, 'view_stats')],
      [Markup.button.callback(strings[lang].btnLang, 'change_lang')]
    ]);

    await ctx.replyWithHTML(welcomeMsg, keyboard);
  } catch (error) {
    console.error('Start komandasi xatoligi:', error);
  }
});

// /lang buyrug'i
bot.command('lang', async (ctx) => {
  try {
    const keyboard = Markup.inlineKeyboard([
      [
        Markup.button.callback('O\'zbekcha 🇺🇿', 'set_lang:uz'),
        Markup.button.callback('Русский 🇷🇺', 'set_lang:ru'),
        Markup.button.callback('English 🇬🇧', 'set_lang:en')
      ]
    ]);
    const lang = await getUserLang(ctx.from.id);
    await ctx.replyWithHTML(strings[lang].selectLang, keyboard);
  } catch (error) {
    console.error('Lang komandasi xatoligi:', error);
  }
});

// /stats buyrug'i
bot.command('stats', async (ctx) => {
  await showStats(ctx);
});

// /top buyrug'i
bot.command('top', async (ctx) => {
  const lang = await getUserLang(ctx.from.id);
  try {
    const rows = await getLeaderboard();

    if (rows.length === 0) {
      return ctx.replyWithHTML(strings[lang].leaderboardEmpty);
    }

    let message = `${strings[lang].leaderboardTitle}\n${DIVIDER}\n\n`;
    rows.forEach((row, index) => {
      let medal = '';
      if (index === 0) medal = '🥇';
      else if (index === 1) medal = '🥈';
      else if (index === 2) medal = '🥉';
      else medal = `<b>${index + 1}.</b>`;

      const pct = row.max_percent !== undefined ? row.max_percent : row.percent;
      message += `${medal} <b>${escapeHTML(row.username)}</b>\n` +
        `     └ <code>${pct}%</code> · ${row.score}/${row.total}\n`;
    });
    message += `\n${DIVIDER}`;

    await ctx.replyWithHTML(message);
  } catch (error) {
    console.error('Top komandasi xatoligi:', error);
    ctx.reply(strings[lang].error);
  }
});

// /clear buyrug'i (Chatni va natijalarni to'liq tozalash)
bot.command('clear', async (ctx) => {
  const lang = await getUserLang(ctx.from.id);
  const userId = ctx.from.id;
  try {
    // 1. Session va bazadagi natijalarni o'chirish
    userStates.delete(userId);
    await clearUserResults(userId);

    // 2. Chatdagi oxirgi 100 ta xabarni o'chirish (disappear bo'lishi uchun)
    const currentId = ctx.message ? ctx.message.message_id : null;
    if (currentId) {
      const deletePromises = [];
      for (let i = currentId; i > currentId - 100; i--) {
        deletePromises.push(
          ctx.telegram.deleteMessage(ctx.chat.id, i).catch(() => {})
        );
      }
      // Barcha xabarlarni parallel o'chirish
      await Promise.all(deletePromises);
    }

    // 3. Tozalanganlik haqida bitta qisqa yangi xabar yuborish
    await ctx.replyWithHTML(strings[lang].cleared);
  } catch (error) {
    console.error('Clear komandasi xatoligi:', error);
    ctx.reply(strings[lang].error);
  }
});

// /admin buyrug'i (Admin Panel)
bot.command('admin', async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) {
    return handleUnauthorizedAdmin(ctx);
  }

  const keyboard = Markup.inlineKeyboard([
    [
      Markup.button.callback('📊 Bot statistikasi', 'admin_stats'),
      Markup.button.callback('🔥 Hozir o\'ynayotganlar', 'admin_active_players')
    ],
    [
      Markup.button.callback('👥 Barcha foydalanuvchilar', 'admin_users')
    ],
    [
      Markup.button.callback('✉️ Shaxsiy xabar', 'admin_private_msg'),
      Markup.button.callback('📣 Hammaga xabar', 'admin_broadcast')
    ]
  ]);

  await ctx.replyWithHTML('🛠 <b>Admin Panelga xush kelibsiz!</b>\n\nQuyidagi amallardan birini tanlang:', keyboard);
});

// /unban buyrug'i — bloklangan foydalanuvchini tiklash (faqat admin)
bot.command('unban', async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) return handleUnauthorizedAdmin(ctx);

  const parts = ctx.message.text.trim().split(/\s+/);
  const targetId = parseInt(parts[1]);

  if (isNaN(targetId)) {
    return ctx.replyWithHTML(
      `ℹ️ <b>Foydalanish:</b> <code>/unban FOYDALANUVCHI_ID</code>\n\n` +
      `Masalan: <code>/unban 123456789</code>`
    );
  }

  try {
    const ban = await getBan(targetId);
    if (!ban) {
      return ctx.replyWithHTML(`ℹ️ <code>${targetId}</code> ID bloklanmagan.`);
    }
    await clearBan(targetId);
    await ctx.replyWithHTML(`✅ <code>${targetId}</code> ID muvaffaqiyatli blokdan chiqarildi (barcha bosqichlar tozalandi).`);
    // Foydalanuvchiga xabar berishga urinamiz
    await ctx.telegram.sendMessage(targetId, '✅ Siz blokdan chiqarildingiz! Endi botдан yana foydalanishingiz mumkin.').catch(() => {});
  } catch (e) {
    console.error('Unban xatoligi:', e);
    ctx.reply('Blokdan chiqarishda xatolik yuz berdi.');
  }
});

// Til tanlash callback
bot.action('change_lang', async (ctx) => {
  try {
    const keyboard = Markup.inlineKeyboard([
      [
        Markup.button.callback('O\'zbekcha 🇺🇿', 'set_lang:uz'),
        Markup.button.callback('Русский 🇷🇺', 'set_lang:ru'),
        Markup.button.callback('English 🇬🇧', 'set_lang:en')
      ]
    ]);
    await ctx.answerCbQuery();
    await ctx.editMessageText('🌐 Iltimos, tilni tanlang:\n🌐 Пожалуйста, выберите язык:\n🌐 Please select a language:', {
      parse_mode: 'HTML',
      ...keyboard
    });
  } catch (error) {
    console.error('change_lang action xatoligi:', error);
  }
});

// Tilni saqlash callback
bot.action(/^set_lang:(uz|ru|en)$/, async (ctx) => {
  try {
    const userId = ctx.from.id;
    const selectedLang = ctx.match[1];
    const fullName = [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(' ');
    const username = ctx.from.username ? '@' + ctx.from.username : 'No username';

    await saveUserLang(userId, selectedLang, username, fullName);
    await ctx.answerCbQuery(strings[selectedLang].langSet);

    const firstName = ctx.from.first_name || 'User';
    const welcomeMsg = strings[selectedLang].welcome(escapeHTML(firstName)) + '\n\n' + strings[selectedLang].guide;

    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback(strings[selectedLang].btnStart, 'select_difficulty')],
      [Markup.button.callback(strings[selectedLang].btnStats, 'view_stats')],
      [Markup.button.callback(strings[selectedLang].btnLang, 'change_lang')]
    ]);

    await ctx.editMessageText(welcomeMsg, {
      parse_mode: 'HTML',
      ...keyboard
    });
  } catch (error) {
    console.error('set_lang action xatoligi:', error);
  }
});

// Qiyinchilik tanlash callback
bot.action('select_difficulty', async (ctx) => {
  try {
    const userId = ctx.from.id;
    const lang = await getUserLang(userId);

    const keyboard = Markup.inlineKeyboard([
      [
        Markup.button.callback(strings[lang].diffEasy, 'start_quiz:easy'),
        Markup.button.callback(strings[lang].diffMedium, 'start_quiz:medium'),
        Markup.button.callback(strings[lang].diffHard, 'start_quiz:hard')
      ]
    ]);

    await ctx.answerCbQuery();
    await ctx.editMessageText(strings[lang].selectDiff, {
      parse_mode: 'HTML',
      ...keyboard
    });
  } catch (error) {
    console.error('select_difficulty xatoligi:', error);
  }
});

// Test boshlash callback
bot.action(/^start_quiz:(easy|medium|hard)$/, async (ctx) => {
  try {
    const userId = ctx.from.id;
    const lang = await getUserLang(userId);
    const selectedDiff = ctx.match[1];

    const fullName = [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(' ');
    const username = ctx.from.username ? `@${ctx.from.username}` : 'No username';

    userStates.set(userId, {
      fullName: fullName,
      username: username,
      currentQuestionIndex: 0,
      score: 0,
      isProcessing: false,
      lastMessageId: null,
      lang: lang,
      difficulty: selectedDiff
    });

    await ctx.answerCbQuery();

    try {
      await ctx.deleteMessage();
    } catch (e) {}

    await sendQuestion(ctx, userId);
  } catch (error) {
    console.error('start_quiz action xatoligi:', error);
  }
});

// Qayta yechish callback
bot.action('start_quiz', async (ctx) => {
  try {
    const userId = ctx.from.id;
    const lang = await getUserLang(userId);

    const keyboard = Markup.inlineKeyboard([
      [
        Markup.button.callback(strings[lang].diffEasy, 'start_quiz:easy'),
        Markup.button.callback(strings[lang].diffMedium, 'start_quiz:medium'),
        Markup.button.callback(strings[lang].diffHard, 'start_quiz:hard')
      ]
    ]);

    await ctx.answerCbQuery();
    await ctx.replyWithHTML(strings[lang].selectDiff, keyboard);
    try {
      await ctx.deleteMessage();
    } catch (e) {}
  } catch (error) {
    console.error('start_quiz callback xatoligi:', error);
  }
});

// Statistika callback
bot.action('view_stats', async (ctx) => {
  try {
    await ctx.answerCbQuery();
    await showStats(ctx);
  } catch (error) {
    console.error('view_stats callback xatoligi:', error);
  }
});

// ==========================================
// ADMIN CALLBACKS
// ==========================================

// Admin stats callback
bot.action('admin_stats', async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) return handleUnauthorizedAdmin(ctx);

  try {
    await ctx.answerCbQuery();
    const stats = await getAdminStats();

    const text = `📊 <b>Bot Statistikasi:</b>\n\n` +
      `👥 Jami foydalanuvchilar: <b>${stats.total_users}</b> ta\n` +
      `📝 Topshirilgan testlar: <b>${stats.total_tests}</b> ta\n\n` +
      `📈 <b>Darajalar bo'yicha:</b>\n` +
      `🟢 Oson: <b>${stats.easy_tests}</b> ta\n` +
      `🟡 O'rta: <b>${stats.medium_tests}</b> ta\n` +
      `🔴 Qiyin: <b>${stats.hard_tests}</b> ta`;

    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('⬅️ Orqaga', 'admin_back')]
    ]);

    await ctx.editMessageText(text, { parse_mode: 'HTML', ...keyboard });
  } catch (error) {
    console.error(error);
    ctx.reply('Statistikani olishda xatolik.');
  }
});

// Hozir o'ynayotgan (faol) foydalanuvchilarni ko'rish callback
bot.action('admin_active_players', async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) return handleUnauthorizedAdmin(ctx);

  await ctx.answerCbQuery();
  
  let activeCount = 0;
  let text = `🔥 <b>Hozir botdan foydalanayotganlar:</b>\n\n`;
  
  userStates.forEach((value, key) => {
    if (value.difficulty) {
      activeCount++;
      text += `${activeCount}. ID: <code>${key}</code> | Name: <b>${escapeHTML(value.fullName)}</b> (${value.username}) | Daraja: <b>${value.difficulty}</b> | Savol: <b>${value.currentQuestionIndex + 1}/5</b>\n`;
    }
  });

  if (activeCount === 0) {
    text = `🔥 <b>Hozir botdan foydalanayotganlar:</b>\n\nHozirda hech kim test yechmayapti.`;
  }

  const keyboard = Markup.inlineKeyboard([
    [Markup.button.callback('⬅️ Orqaga', 'admin_back')]
  ]);

  await ctx.editMessageText(text, { parse_mode: 'HTML', ...keyboard });
});

// Admin shaxsiy xabar (Foydalanuvchini nomiga bosib tanlash ro'yxati)
bot.action('admin_private_msg', async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) return handleUnauthorizedAdmin(ctx);

  try {
    await ctx.answerCbQuery();
    const recentUsers = await getRecentUsersList();

    const keyboardButtons = [];

    if (recentUsers.length === 0) {
      // Hech qanday foydalanuvchi topilmadi
      keyboardButtons.push([
        Markup.button.callback('🔍 ID orqali qo\'lda yozish', 'private_msg_by_id')
      ]);
      keyboardButtons.push([
        Markup.button.callback('⬅️ Orqaga', 'admin_back')
      ]);

      await ctx.editMessageText(
        `✉️ <b>Shaxsiy xabar yuborish:</b>\n\n` +
        `Hozircha bazada foydalanuvchilar topilmadi. ID orqali yozish tugmasini ishlating:`,
        { parse_mode: 'HTML', ...Markup.inlineKeyboard(keyboardButtons) }
      );
      return;
    }

    recentUsers.forEach(user => {
      // Ismni qisqartirish (Telegram tugma matni 64 baytdan oshmasligi kerak)
      let displayName = user.fullname || 'Nomsiz';
      if (displayName.length > 25) displayName = displayName.substring(0, 22) + '...';
      const label = user.username !== 'No Username' ? `${displayName} (${user.username})` : displayName;
      // Tugma matni 40 belgidan oshmasin
      const btnLabel = label.length > 38 ? label.substring(0, 35) + '...' : label;
      keyboardButtons.push([
        Markup.button.callback(`👤 ${btnLabel}`, `pm:${user.user_id}`)
      ]);
    });

    // Istisno holatlar uchun yozma ID kiritish tugmasi
    keyboardButtons.push([
      Markup.button.callback('🔍 ID orqali qo\'lda yozish', 'private_msg_by_id')
    ]);

    keyboardButtons.push([
      Markup.button.callback('⬅️ Orqaga', 'admin_back')
    ]);

    await ctx.editMessageText(
      `✉️ <b>Shaxsiy xabar yuborish:</b>\n\n` +
      `Xabar yubormoqchi bo'lgan odamni tanlang:`,
      {
        parse_mode: 'HTML',
        ...Markup.inlineKeyboard(keyboardButtons)
      }
    );
  } catch (error) {
    console.error('admin_private_msg xatoligi:', error);
    ctx.reply('Ro\'yxatni yuklashda xatolik yuz berdi.');
  }
});

// Admin shaxsiy xabarni qo'lda ID orqali yozish callback
bot.action('private_msg_by_id', async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) return handleUnauthorizedAdmin(ctx);

  await ctx.answerCbQuery();
  userStates.set(userId, { adminState: 'waiting_for_private_user_id' });

  const keyboard = Markup.inlineKeyboard([
    [Markup.button.callback('❌ Bekor qilish', 'admin_back')]
  ]);

  await ctx.editMessageText(
    `✉️ <b>Shaxsiy xabar (ID orqali):</b>\n\n` +
    `Xabar yubormoqchi bo'lgan foydalanuvchining <b>Telegram ID raqamini</b> kiriting:`,
    { parse_mode: 'HTML', ...keyboard }
  );
});

// Foydalanuvchi nomini bosganda xabar kutish holatiga o'tish callback (pm: va send_private: ikkalasini ham qo'llab-quvvatlaydi)
bot.action(/^(?:pm|send_private):(\d+)$/, async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) return handleUnauthorizedAdmin(ctx);

  const targetId = parseInt(ctx.match[1]);
  await ctx.answerCbQuery();

  try {
    const targetUser = await getUserById(targetId);
    const targetName = targetUser 
      ? `${targetUser.fullname || 'Nomsiz'} (${targetUser.username || 'username yo\'q'})` 
      : `ID: ${targetId}`;

    userStates.set(userId, { 
      adminState: 'waiting_for_private_msg_content',
      targetUserId: targetId
    });

    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('⬅️ Orqaga', 'admin_private_msg')],
      [Markup.button.callback('❌ Bekor qilish', 'admin_back')]
    ]);

    await ctx.editMessageText(
      `✉️ <b>Shaxsiy xabar yuborish:</b>\n\n` +
      `👤 Qabul qiluvchi: <b>${escapeHTML(targetName)}</b>\n` +
      `🆔 ID: <code>${targetId}</code>\n\n` +
      `Endi xabaringizni yozing yoki fayl/rasm/video yuboring:`,
      { parse_mode: 'HTML', ...keyboard }
    );
  } catch (error) {
    console.error('send_private callback xatoligi:', error);
    ctx.reply('Foydalanuvchi ma\'lumotlarini yuklashda xatolik.');
  }
});

// Admin broadcast callback
bot.action('admin_broadcast', async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) return handleUnauthorizedAdmin(ctx);

  await ctx.answerCbQuery();
  userStates.set(userId, { adminState: 'waiting_for_broadcast_msg' });

  const keyboard = Markup.inlineKeyboard([
    [Markup.button.callback('❌ Bekor qilish', 'admin_back')]
  ]);

  await ctx.editMessageText(
    `📣 <b>Barcha foydalanuvchilarga xabar:</b>\n\n` +
    `Tarqatmoqchi bo'lgan xabaringizni yozib yuboring.\n` +
    `Bu matn, rasm, video, audio yoki fayl bo'lishi mumkin. Bot uni barcha a'zolarga nusxalaydi.\n\n` +
    `<i>Bekor qilish uchun "bekor" deb yozing yoki tugmani bosing.</i>`,
    { parse_mode: 'HTML', ...keyboard }
  );
});

// Admin barcha a'zolar callback
bot.action('admin_users', async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) return handleUnauthorizedAdmin(ctx);

  try {
    await ctx.answerCbQuery();
    const rows = await dbQuery(`
      SELECT DISTINCT user_id, username FROM (
        SELECT user_id, username FROM results
        UNION
        SELECT user_id, 'No Name' as username FROM user_langs
      ) t LIMIT 20
    `);

    let text = `👥 <b>Eng so'nggi 20 ta foydalanuvchi:</b>\n\n`;
    rows.forEach((row, index) => {
      text += `${index + 1}. ID: <code>${row.user_id}</code> | Username: <b>${escapeHTML(row.username)}</b>\n`;
    });

    const keyboard = Markup.inlineKeyboard([
      [Markup.button.callback('⬅️ Orqaga', 'admin_back')]
    ]);

    await ctx.editMessageText(text, { parse_mode: 'HTML', ...keyboard });
  } catch (error) {
    console.error(error);
    ctx.reply('Foydalanuvchilarni olishda xatolik.');
  }
});

// Admin paneliga qaytish callback
bot.action('admin_back', async (ctx) => {
  const userId = ctx.from.id;
  if (userId !== ADMIN_ID) return handleUnauthorizedAdmin(ctx);

  userStates.delete(userId);
  await ctx.answerCbQuery();
  
  const keyboard = Markup.inlineKeyboard([
    [
      Markup.button.callback('📊 Bot statistikasi', 'admin_stats'),
      Markup.button.callback('🔥 Hozir o\'ynayotganlar', 'admin_active_players')
    ],
    [
      Markup.button.callback('👥 Barcha foydalanuvchilar', 'admin_users')
    ],
    [
      Markup.button.callback('✉️ Shaxsiy xabar', 'admin_private_msg'),
      Markup.button.callback('📣 Hammaga xabar', 'admin_broadcast')
    ]
  ]);

  await ctx.editMessageText('🛠 <b>Admin Panelga xush kelibsiz!</b>\n\nQuyidagi amallardan birini tanlang:', {
    parse_mode: 'HTML',
    ...keyboard
  });
});

// Javoblar callback handler
bot.action(/^answer:(\d+)$/, async (ctx) => {
  try {
    const userId = ctx.from.id;
    const state = userStates.get(userId);

    if (!state) {
      const lang = await getUserLang(userId);
      return ctx.answerCbQuery(strings[lang].sessionPrompt, { show_alert: true });
    }

    if (state.isProcessing) {
      return ctx.answerCbQuery();
    }

    state.isProcessing = true;
    const lang = state.lang;
    const diff = state.difficulty;
    const selectedIdx = parseInt(ctx.match[1]);
    const currentIdx = state.currentQuestionIndex;
    
    const qList = questions[lang][diff];
    const q = qList[currentIdx];
    const total = qList.length;
    const correctIdx = q.correct;
    const isCorrect = selectedIdx === correctIdx;

    if (isCorrect) {
      state.score++;
    }

    const optionLetter = ['A', 'B', 'C', 'D'][selectedIdx];
    const correctLetter = ['A', 'B', 'C', 'D'][correctIdx];
    const progressBar = getProgressBar(currentIdx + 1, total);

    const diffFull = strings[lang][`diff${diff.charAt(0).toUpperCase() + diff.slice(1)}`];

    let feedbackText = `🧠 <b>Savol ${currentIdx + 1}/${total}</b>  •  ${diffFull}\n` +
      `<code>${progressBar}</code>\n` +
      `${DIVIDER}\n\n` +
      `<b>${escapeHTML(q.question)}</b>\n\n` +
      `${renderOptions(q.options, selectedIdx, correctIdx)}\n\n` +
      `${DIVIDER}\n`;

    if (isCorrect) {
      feedbackText += `${strings[lang].correct}  (<b>${optionLetter})</b>)`;
    } else {
      feedbackText += `${strings[lang].incorrect}: <b>${correctLetter}) ${escapeHTML(q.options[correctIdx])}</b>`;
    }

    await ctx.editMessageText(feedbackText, { parse_mode: 'HTML' });
    await ctx.answerCbQuery(isCorrect ? '✅' : '❌');

    await sleep(1000);

    state.currentQuestionIndex++;

    if (state.currentQuestionIndex < total) {
      state.isProcessing = false;
      await sendQuestion(ctx, userId, ctx.callbackQuery.message.message_id);
    } else {
      // Test yakunlandi
      const percent = Math.round((state.score / total) * 100);
      
      let rating = '';
      if (percent >= 90) rating = strings[lang].gradeA;
      else if (percent >= 70) rating = strings[lang].gradeB;
      else if (percent >= 50) rating = strings[lang].gradeC;
      else rating = strings[lang].gradeD;

      const fullName = [ctx.from.first_name, ctx.from.last_name].filter(Boolean).join(' ');
      const username = ctx.from.username ? `@${ctx.from.username}` : fullName;

      await saveResult(userId, username, state.score, total, percent, diff);

      const diffLabel = strings[lang][`diff${diff.charAt(0).toUpperCase() + diff.slice(1)}`];

      // 10 bo'lakli foiz bar
      const barUnits = Math.round(percent / 10);
      const percentBar = '🟩'.repeat(barUnits) + '⬜'.repeat(10 - barUnits);

      const resultText = `🎉 <b>${strings[lang].completed}</b>\n` +
        `${DIVIDER}\n\n` +
        `👤 <b>${strings[lang].name}:</b> ${escapeHTML(fullName)}\n` +
        `🎯 <b>${strings[lang].difficulty}:</b> ${diffLabel}\n` +
        `✅ <b>${strings[lang].score}:</b> ${state.score}/${total}\n\n` +
        `📊 <b>${strings[lang].result}:</b> ${percent}%\n` +
        `${percentBar}\n\n` +
        `🏆 <b>${strings[lang].grade}:</b> ${rating}\n` +
        `${DIVIDER}`;

      const endKeyboard = Markup.inlineKeyboard([
        [
          Markup.button.callback(strings[lang].btnRestart, 'start_quiz'),
          Markup.button.callback(strings[lang].btnStats, 'view_stats')
        ]
      ]);

      await ctx.replyWithHTML(resultText, endKeyboard);
      userStates.delete(userId);
    }
  } catch (error) {
    console.error('Answer callback xatoligi:', error);
  }
});

// Xatoliklarni global tutish
bot.catch((err, ctx) => {
  console.error(`Telegraf botda kutilmagan xatolik (Update ID: ${ctx.update.update_id}):`, err);
});

// ==========================================
// MAIN (ISHGA TUSHIRISH)
// ==========================================

bot.telegram.setMyCommands([
  { command: 'start', description: 'Start / Начать / Boshlash 🚀' },
  { command: 'lang', description: 'Language / Язык / Til 🌐' },
  { command: 'stats', description: 'Stats / Статистика / Statistika 📊' },
  { command: 'top', description: 'Leaderboard / Топ / Reyting 🏆' },
  { command: 'admin', description: 'Admin Panel 🛠' },
  { command: 'clear', description: 'Clear / Очистить / Tozalash 🧹' }
]).then(() => {
  console.log('Bot buyruqlari muvaffaqiyatli ro\'yxatdan o\'tkazildi (Ko\'k Menu tugmasi).');
}).catch((err) => {
  console.error('Bot buyruqlarini sozlashda xatolik:', err);
});

console.log('Telegram Quiz Bot ishga tushmoqda...');

// Avval bazaga ulanib jadvallarni tayyorlaymiz, keyin botni ishga tushiramiz
initDb()
  .then(() => bot.launch({ dropPendingUpdates: true }))
  .then(() => {
    console.log('Bot muvaffaqiyatli ishga tushdi va buyruqlarni qabul qilmoqda.');
  })
  .catch((err) => {
    console.error('Ishga tushirishda xatolik yuz berdi:', err.message);
    process.exit(1);
  });

// Graceful shutdown
async function shutdown(signal) {
  bot.stop(signal);
  try {
    await pool.end();
    console.log('PostgreSQL ulanishi muvaffaqiyatli yopildi.');
  } catch (err) {
    console.error('PostgreSQL ulanishini yopishda xatolik:', err.message);
  }
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
