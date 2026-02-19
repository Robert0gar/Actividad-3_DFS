require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

// ======================
// Middlewares
// ======================
app.use(cors());
app.use(express.json());

// ======================
// Conexión a MySQL
// ======================
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect((err) => {
  if (err) {
    console.error('❌ Error de conexión a MySQL:', err);
    process.exit(1);
  }
  console.log('✅ Conectado a MySQL');
});

// ======================
// Ruta raíz
// ======================
app.get('/', (req, res) => {
  res.send('🚀 API de Eventos funcionando');
});

// ======================
// CRUD EVENTOS
// ======================

// 🔹 GET - Obtener todos los eventos
app.get('/eventos', (req, res, next) => {
  const sql = 'SELECT * FROM eventos';

  db.query(sql, (err, results) => {
    if (err) return next(err);
    res.json(results);
  });
});

// 🔹 POST - Crear evento
app.post('/eventos', (req, res, next) => {
  const { tipo_evento, fecha, lugar } = req.body;

  if (!tipo_evento || !fecha || !lugar) {
    return res.status(400).json({
      error: 'Todos los campos son obligatorios'
    });
  }

  const sql = `
    INSERT INTO eventos (tipo_evento, fecha, lugar)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [tipo_evento, fecha, lugar], (err, result) => {
    if (err) return next(err);

    res.status(201).json({
      mensaje: 'Evento creado correctamente',
      id: result.insertId
    });
  });
});

// 🔹 PUT - Actualizar evento
app.put('/eventos/:id', (req, res, next) => {
  const { id } = req.params;
  const { tipo_evento, fecha, lugar } = req.body;

  const sql = `
    UPDATE eventos
    SET tipo_evento = ?, fecha = ?, lugar = ?
    WHERE id = ?
  `;

  db.query(sql, [tipo_evento, fecha, lugar, id], (err, result) => {
    if (err) return next(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        error: 'Evento no encontrado'
      });
    }

    res.json({
      mensaje: 'Evento actualizado correctamente'
    });
  });
});

// 🔹 DELETE - Eliminar evento
app.delete('/eventos/:id', (req, res, next) => {
  const { id } = req.params;

  const sql = 'DELETE FROM eventos WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) return next(err);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        error: 'Evento no encontrado'
      });
    }

    res.json({
      mensaje: 'Evento eliminado correctamente'
    });
  });
});

// ======================
// Middleware 404
// ======================
app.use((req, res) => {
  res.status(404).json({
    error: 'Ruta no encontrada'
  });
});

// ======================
// Middleware global de errores
// ======================
app.use((err, req, res, next) => {
  console.error('💥 Error detectado:', err);

  res.status(500).json({
    error: 'Error interno del servidor'
  });
});

// ======================
// Levantar servidor
// ======================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🔥 Servidor corriendo en puerto ${PORT}`);
});
