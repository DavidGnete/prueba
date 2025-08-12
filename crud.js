const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Qwe.123*',
    database: 'banco'
});

db.connect(err => {
    if (err) throw err;
    console.log('✅ Conectado a MySQL');
});

// Lista blanca de tablas
const tablasPermitidas = ['paciente', 'medico', 'centro_medico', 'citas'];

// Obtener todos los registros
app.get('/:tabla', (req, res) => {
    const { tabla } = req.params;
    if (!tablasPermitidas.includes(tabla)) {
        return res.status(400).json({ error: 'Tabla no permitida' });
    }
    db.query(`SELECT * FROM ${tabla}`, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// Insertar registro (POST)
app.post('/:tabla', (req, res) => {
    const { tabla } = req.params;
    if (!tablasPermitidas.includes(tabla)) {
        return res.status(400).json({ error: 'Tabla no permitida' });
    }

    // Obtener columnas reales de la tabla
    db.query(`SHOW COLUMNS FROM ${tabla}`, (err, columns) => {
        if (err) return res.status(500).send(err);

        // Saltar la columna ID
        const colNames = columns.map(c => c.Field).slice(1);

        // Mapear campos enviados desde el front
        const nuevoRegistro = {};
        colNames.forEach((col, index) => {
            nuevoRegistro[col] = req.body[`campo${index + 1}`] || null;
        });

        // Insertar
        db.query(`INSERT INTO ${tabla} SET ?`, nuevoRegistro, (err, result) => {
            if (err) return res.status(500).send(err);
            res.json({ id: result.insertId, ...nuevoRegistro });
        });
    });
});


// Actualizar registro (PUT)
app.put('/:tabla/:id', (req, res) => {
    const { tabla, id } = req.params;
    if (!tablasPermitidas.includes(tabla)) {
        return res.status(400).json({ error: 'Tabla no permitida' });
    }
    const idColumna = Object.keys(req.body)[0]?.startsWith('ID_')
        ? Object.keys(req.body)[0]
        : `ID_${tabla}`;
    db.query(`UPDATE ${tabla} SET ? WHERE ${idColumna}=?`, [req.body, id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ mensaje: `${tabla} actualizado` });
    });
});

// Eliminar registro (DELETE)
app.delete('/:tabla/:id', (req, res) => {
    const { tabla, id } = req.params;
    if (!tablasPermitidas.includes(tabla)) {
        return res.status(400).json({ error: 'Tabla no permitida' });
    }
    const idColumna = `ID_${tabla}`;
    db.query(`DELETE FROM ${tabla} WHERE ${idColumna}=?`, [id], (err) => {
        if (err) return res.status(500).send(err);
        res.json({ mensaje: `${tabla} eliminado` });
    });
});

app.listen(5000, () => console.log('🚀 Servidor corriendo en puerto 5000'));
