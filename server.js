const express = require('express');
const mysql   = require('mysql2/promise');
const cors    = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// ── DB pool ──────────────────────────────────────────────
const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'code_indenter',
  waitForConnections: true,
  connectionLimit: 10,
});

// ── Indent logic ─────────────────────────────────────────
function indentCode(code, language, style) {
  const size = style === 'tab'
    ? '\t'
    : ' '.repeat(parseInt(style) || 4);
  const lines = code.split('\n');

  if (['javascript','typescript','java','c','cpp','csharp','go','rust'].includes(language))
    return indentCStyle(lines, size);
  if (language === 'python') return indentPython(lines, size);
  if (language === 'html')   return indentHTML(lines, size);
  if (['css','scss'].includes(language)) return indentCStyle(lines, size);
  return indentCStyle(lines, size);
}

function indentCStyle(lines, size) {
  let level = 0;
  return lines.map(line => {
    const t = line.trim();
    if (!t) return '';
    if (/^[}\])]/.test(t)) level = Math.max(0, level - 1);
    const out = size.repeat(level) + t;
    if (/[{\[(]$/.test(t)) level++;
    return out;
  }).join('\n');
}

function indentPython(lines, size) {
  let level = 0;
  return lines.map(line => {
    const t = line.trim();
    if (!t) return '';
    if (/^(return|pass|break|continue|raise|else:|elif |except|finally:)/.test(t) && level > 0) level--;
    const out = size.repeat(level) + t;
    if (t.endsWith(':')) level++;
    return out;
  }).join('\n');
}

function indentHTML(lines, size) {
  const self = /^<(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)/i;
  let level = 0;
  return lines.map(line => {
    const t = line.trim();
    if (!t) return '';
    if (t.startsWith('</')) level = Math.max(0, level - 1);
    const out = size.repeat(level) + t;
    if (t.startsWith('<') && !t.startsWith('</') && !t.startsWith('<!') && !self.test(t) && !t.endsWith('/>'))
      level++;
    return out;
  }).join('\n');
}

// ── Routes ────────────────────────────────────────────────

// Indent + save
app.post('/api/indent', async (req, res) => {
  const { code, language = 'javascript', style = '4' } = req.body;
  if (!code) return res.status(400).json({ error: 'code required' });

  const indented = indentCode(code, language, style);
  const originalLines = code.split('\n').length;
  const indentedLines = indented.split('\n').length;

  try {
    const [r] = await pool.execute(
      `INSERT INTO indent_history (language, style, original_code, indented_code, original_lines, indented_lines)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [language, style, code, indented, originalLines, indentedLines]
    );
    res.json({ id: r.insertId, indented, originalLines, indentedLines, language, style });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// Get all history
app.get('/api/history', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, language, style, original_lines, indented_lines, created_at,
              LEFT(original_code, 200) AS original_preview,
              LEFT(indented_code, 200) AS indented_preview
       FROM indent_history
       ORDER BY created_at DESC
       LIMIT 50`
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get single
app.get('/api/history/:id', async (req, res) => {
  try {
    const [[row]] = await pool.execute(
      'SELECT * FROM indent_history WHERE id = ?', [req.params.id]
    );
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Delete
app.delete('/api/history/:id', async (req, res) => {
  try {
    await pool.execute('DELETE FROM indent_history WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

const PORT = process.env.PORT || 6000;
app.listen(PORT, () => console.log(`✅ Code Indenter API running on http://localhost:${PORT}`));
