import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// URL Google Apps Script WebApp
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwEbjzaK9arDROS8VvFFiJJ82C8r9Z7f7myq1moTkQTYrmewF7CO0L6DW6tdWbIeNm3/exec";

// ====================== ЗАГРУЗКА ВСЕХ АКТОВ ИЗ GOOGLE =====================
async function loadFromGoogleSheets() {
  try {
    const resp = await fetch(WEB_APP_URL);
    if (!resp.ok) throw new Error("Google returned status " + resp.status);
    const data = await resp.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("Sheets load error:", err);
    return [];
  }
}

// ====================== НОМЕР АКТА =======================
async function getNextActNumber() {
  const acts = await loadFromGoogleSheets();
  if (!acts.length) return 383;
  const nums = acts
    .map((a) => parseInt(a.actNumber))
    .filter((n) => !isNaN(n));

  return nums.length ? Math.max(...nums) + 1 : 383;
}

// ====================== ПРОВЕРКА ДУБЛИКАТОВ СЕЙФ-ПАКЕТОВ =======================
async function checkSafePackageDuplicate(safePackages) {
  try {
    const acts = await loadFromGoogleSheets();
    const allSafePackages = [];

    // Собираем все номера сейф-пакетов из всех актов
    acts.forEach(act => {
      if (act.safePackages) {
        try {
          // Пробуем разобрать как JSON
          const packages = typeof act.safePackages === 'string' ? 
            JSON.parse(act.safePackages) : act.safePackages;
          
          if (Array.isArray(packages)) {
            packages.forEach(pkg => {
              if (pkg && pkg.number) {
                allSafePackages.push({
                  number: pkg.number,
                  actNumber: act.actNumber
                });
              }
            });
          }
        } catch (e) {
          // Если не JSON, пробуем разобрать строку
          if (typeof act.safePackages === 'string') {
            const packages = act.safePackages.split(';').map(pkg => pkg.trim());
            packages.forEach(pkg => {
              const match = pkg.match(/№(\d+):/);
              if (match) {
                allSafePackages.push({
                  number: match[1],
                  actNumber: act.actNumber
                });
              }
            });
          }
        }
      }
    });

    // Проверяем новые номера на дубликаты
    for (const newPackage of safePackages) {
      if (newPackage.number) {
        const duplicate = allSafePackages.find(pkg => pkg.number === newPackage.number);
        if (duplicate) {
          return {
            duplicate: true,
            packageNumber: duplicate.number,
            existingAct: duplicate.actNumber
          };
        }
      }
    }

    return { duplicate: false };
  } catch (error) {
    console.error("Error checking safe package duplicates:", error);
    return { duplicate: false };
  }
}

// ====================== СОХРАНЕНИЕ В GOOGLE =======================
async function saveToGoogleSheets(act) {
  const resp = await fetch(WEB_APP_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(act),
  });

  if (!resp.ok) throw new Error(await resp.text());
  return await resp.json();
}

// ====================== API =========================

app.get("/api/acts", async (req, res) => {
  res.json(await loadFromGoogleSheets());
});

app.get("/api/next-act-number", async (req, res) => {
  res.json({ nextActNumber: await getNextActNumber() });
});

app.post("/api/acts", async (req, res) => {
  try {
    const act = req.body;
    let actNumber = act.actNumber;

    if (!actNumber || actNumber === "383") {
      actNumber = await getNextActNumber();
    }

    // Автоматическая проверка дубликатов сейф-пакетов
    if (act.safePackages && act.safePackages.length > 0) {
      const duplicateCheck = await checkSafePackageDuplicate(act.safePackages);
      if (duplicateCheck.duplicate) {
        return res.status(400).json({
          error: true,
          message: `Сейф-пакет №${duplicateCheck.packageNumber} уже используется в акте №${duplicateCheck.existingAct}`,
          duplicate: true
        });
      }
    }

    const full = {
      ...act,
      id: act.id || uuidv4(),
      actNumber: String(actNumber),
      created: new Date().toISOString(),
      // Добавляем поля для распоряжения
      basisNumber: act.basisNumber || "900",
      basisDate: act.basisDate || "09 октября 2024 г.",
      basisLine: act.basisLine || "3420"
    };

    const result = await saveToGoogleSheets(full);
    res.json({
      ...full,
      savedToGoogle: true,
      googleResponse: result,
    });
  } catch (err) {
    res.status(500).json({
      error: true,
      message: err.message,
    });
  }
});

// -------------- SPA fallback ---------------
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () =>
  console.log("Server running on http://localhost:" + PORT)
);