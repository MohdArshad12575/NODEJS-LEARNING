

import express from 'express';
import mysql from 'mysql2/promise';
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'Arshad@27',
  database: 'test',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// READ all users
app.get('/users', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM userlogindata');
    console.log(rows);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users', details: err.message });
  }
});

console.log("successfully fetched users:");

// READ one user by id
app.get('/userlogindata/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM userlogindata WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user', details: err.message });
  }
});

// CREATE user
app.post('/create', async (req, res) => {
  const { username, password, email } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO userlogindata (username, password, email) VALUES (?, ?, ?)',
      [username, password, email || null]
    );
    const insertId = result.insertId;
    const [rows] = await pool.query('SELECT * FROM userlogindata WHERE id = ?', [insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create user', details: err.message });
  }
});

// UPDATE user
app.put('/update/:id', async (req, res) => {
  const { username, password, email } = req.body;

  try {
    const fields = [];
    const values = [];

    if (username !== undefined) {
      fields.push('username = ?');
      values.push(username);
    }

    if (password !== undefined) {
      fields.push('password = ?');
      values.push(password);
    }

    if (email !== undefined) {
      fields.push('email = ?');
      values.push(email);
    }

    // ❗ No fields provided
    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    const sql = `UPDATE userlogindata SET ${fields.join(', ')} WHERE id = ?`;
    values.push(req.params.id);

    const [result] = await pool.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [rows] = await pool.query(
      'SELECT * FROM userlogindata WHERE id = ?',
      [req.params.id]
    );

    res.json(rows[0]);

  } catch (err) {
    res.status(500).json({ error: 'Failed to update user', details: err.message });
  }
});

// DELETE user
app.delete('/delete/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM userlogindata WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
