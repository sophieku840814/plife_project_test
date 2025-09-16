const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./plife.db', (err) => {
  if(err) console.error(err.message);
  else console.log('Connected to SQLite database.');
});

db.run(`CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  type TEXT,
  date TEXT
)`);

app.get('/tasks', (req, res) => {
  db.all("SELECT * FROM tasks", [], (err, rows) => {
    if(err) res.status(500).json({ error: err.message });
    else res.json(rows);
  });
});

app.post('/tasks', (req, res) => {
  const { title, type, date } = req.body;
  const stmt = db.prepare("INSERT INTO tasks (title, type, date) VALUES (?, ?, ?)");
  stmt.run(title, type, date, function(err){
    if(err) res.status(500).json({ error: err.message });
    else res.json({ id: this.lastID, title, type, date });
  });
  stmt.finalize();
});

app.put('/tasks/:id', (req, res) => {
  const { type } = req.body;
  const { id } = req.params;
  db.run("UPDATE tasks SET type=? WHERE id=?", [type, id], function(err){
    if(err) res.status(500).json({ error: err.message });
    else res.json({ changes: this.changes });
  });
});

app.delete('/tasks/:id', (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM tasks WHERE id=?", id, function(err){
    if(err) res.status(500).json({ error: err.message });
    else res.json({ changes: this.changes });
  });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
