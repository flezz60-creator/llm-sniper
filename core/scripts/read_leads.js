const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('skill-sniper/skill-sniper.db');

db.all("SELECT id, status, company, qualifications FROM candidates", [], (err, rows) => {
    if (err) {
        console.error(err.message);
        return;
    }
    console.log(JSON.stringify(rows, null, 2));
    db.close();
});
