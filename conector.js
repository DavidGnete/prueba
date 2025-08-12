const mysql = require('mysql2');


const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Qwe.123*',
    database: 'banco'
});

db.connect(err => {
    if (err) {
        console.error('error de conexion', err);
        return;
    }
    console.log('conectado al mysql')
});

module.exports = db;