import initSqlJs from 'sql.js';

let db = null;
let SQL = null;

export const initDB = async () => {
    if (db) return db;

    SQL = await initSqlJs({
        locateFile: file => `/${file}`
    });

    const savedData = localStorage.getItem('daily_values_db');
    if (savedData) {
        try {
            const u8 = new Uint8Array(JSON.parse(savedData));
            db = new SQL.Database(u8);
        } catch (e) {
            console.error("DB Load Error", e);
            db = new SQL.Database();
            initTables();
        }
    } else {
        db = new SQL.Database();
        initTables();
    }

    // Ensure profile table exists (migration for v1.2)
    db.run(`
        CREATE TABLE IF NOT EXISTS profile (
            key TEXT PRIMARY KEY,
            value TEXT
        );
    `);

    return db;
};

const initTables = () => {
    db.run(`
        CREATE TABLE IF NOT EXISTS logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT NOT NULL,
            item_name TEXT NOT NULL,
            nutrients_json TEXT NOT NULL,
            timestamp INTEGER
        );
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT
        );
         CREATE TABLE IF NOT EXISTS profile (
            key TEXT PRIMARY KEY,
            value TEXT
        );
    `);
    saveDB();
};

export const saveDB = () => {
    if (!db) return;
    const data = db.export();
    try {
        localStorage.setItem('daily_values_db', JSON.stringify(Array.from(data)));
    } catch (e) {
        console.warn("Database too large for localStorage", e);
    }
};

export const addLog = (date, itemName, nutrients) => {
    if (!db) return;
    const stmt = db.prepare("INSERT INTO logs (date, item_name, nutrients_json, timestamp) VALUES (?, ?, ?, ?)");
    stmt.run([date, itemName, JSON.stringify(nutrients), Date.now()]);
    stmt.free();
    saveDB();
};

export const deleteLog = (id) => {
    if (!db) return;
    db.run("DELETE FROM logs WHERE id = ?", [id]);
    saveDB();
};

export const getLogsByDate = (date) => {
    if (!db) return [];
    try {
        const stmt = db.prepare("SELECT * FROM logs WHERE date = ?");
        stmt.bind([date]);
        const results = [];
        while (stmt.step()) {
            const row = stmt.getAsObject();
            row.nutrients = JSON.parse(row.nutrients_json);
            results.push(row);
        }
        stmt.free();
        return results;
    } catch (e) {
        console.error("Query Error", e);
        return [];
    }
};

// Profile Getters/Setters
export const getProfile = () => {
    if (!db) return {};
    try {
        const stmt = db.prepare("SELECT * FROM profile");
        const profile = {};
        while (stmt.step()) {
            const row = stmt.getAsObject();
            profile[row.key] = row.value;
        }
        stmt.free();
        return profile;
    } catch {
        return {};
    }
};

export const saveProfile = (profile) => {
    if (!db) return;
    db.run("BEGIN TRANSACTION");
    for (const [key, value] of Object.entries(profile)) {
        db.run("INSERT OR REPLACE INTO profile (key, value) VALUES (?, ?)", [key, String(value)]);
    }
    db.run("COMMIT");
    saveDB();
};

// Legacy Age helpers mapped to profile
export const getAge = () => {
    const p = getProfile();
    return p.age ? parseInt(p.age) : null;
};

export const exportDB = () => {
    if (!db) return;
    const data = db.export();
    const blob = new Blob([data], { type: 'application/x-sqlite3' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily_values_${new Date().toISOString().split('T')[0]}.db`;
    a.click();
};

export const importDB = async (file) => {
    const buffer = await file.arrayBuffer();
    const u8 = new Uint8Array(buffer);
    db = new SQL.Database(u8);
    saveDB();
    return db;
};
