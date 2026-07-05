# Telegram Quiz/Test Bot (Node.js)

Ushbu loyiha Node.js, `telegraf` (v4) va `sqlite3` kutubxonalari yordamida yaratilgan professional Telegram Quiz (test yechish) botidir.

---

## 🛠️ O'rnatish va Sozlash

### 1. BotFather orqali Bot yaratish va Token olish
1. Telegram ilovasida `@BotFather` rasmiy botini toping va start bosing.
2. `/newbot` buyrug'ini yuboring.
3. Bot uchun nom va foydalanuvchi nomi (`username`, masalan: `MyQuizRobot`) tanlang.
4. BotFather sizga bot tokenini beradi (masalan: `1234567890:ABCdefGhIJKlmNoPQRsTUVwxyZ`).

### 2. Tokenni loyihaga qo'shish
Loyihadagi [bot.js](file:///c:/Users/User/Desktop/TGGG/bot.js) faylini oching va quyidagi qatordagi tokenni o'zingizniki bilan almashtiring:
```javascript
const BOT_TOKEN = 'YOUR_BOT_TOKEN_HERE';
```
*Yoki botni ishga tushirishdan oldin `BOT_TOKEN` muhit (environment) o'zgaruvchisini o'rnating.*

### 3. Kutubxonalarni o'rnatish
Terminal yoki buyruqlar satrini (Command Prompt/PowerShell) ochib loyiha katalogiga kiring va quyidagi buyruqni ishga tushiring:
```bash
npm install
```
Bu buyruq [package.json](file:///c:/Users/User/Desktop/TGGG/package.json) faylidagi `telegraf` va `sqlite3` paketlarini avtomatik o'rnatadi.

---

## 🚀 Botni ishga tushirish

Botni ishga tushirish uchun quyidagi buyruqni bering:
```bash
npm start
```
Yoki:
```bash
node bot.js
```

Sizda muvaffaqiyatli ulanish amalga oshganligi to'g'risida quyidagicha xabar paydo bo'ladi:
```text
Telegram Quiz Bot ishga tushmoqda...
SQLite (quiz.db) ma'lumotlar bazasiga muvaffaqiyatli ulandi.
Bot muvaffaqiyatli ishga tushdi va buyruqlarni qabul qilmoqda.
```

---

## 🎮 Bot Buyruqlari va Funksiyalari

- `/start` — Foydalanuvchi bilan salomlashish, qisqacha yo'riqnomani ko'rsatish va testni boshlash tugmasini taqdim etish.
- `/stats` — Foydalanuvchining oxirgi 5 ta yechgan test natijalari tarixini chiqarish.
- `/top` — Eng yuqori natija ko'rsatgan 10 ta foydalanuvchining reytingini (Leaderboard) ko'rsatish.

### 📱 Test jarayoni:
- Savollar inline tugmalar (A, B, C, D) ko'rinishida ketma-ket taqdim etiladi.
- Har bir savol ostida nechanchi savolligi va chiroyli progress bar (masalan: `▰▰▰▱▱▱▱▱`) ko'rsatiladi.
- Variant tanlangandan so'ng 1 soniya kutib avtomatik keyingi savolga o'tadi.
- Test yakunlangach, foydalanuvchiga baho beriladi va "🔄 Qayta ishlash" hamda "📊 Statistika" tugmalari chiqariladi.
- Barcha natijalar SQLite ma'lumotlar bazasida (`quiz.db`) saqlanadi.
