const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mysql = require('mysql2');



const db= mysql.createConnection({
    host:'localhost',
    user: 'root',
    password: 'Qwe.123*',
    database: 'banco'
});

function leerCSV(nombreArchivo, callback) {
    const resultados = [];

    fs.createReadStream(path.join(__dirname, nombreArchivo))

    .pipe(csv())
    .on('data',  (fila) => resultados.push(fila))
    .on('end', () => callback(resultados));
}


function insertarDatos (tabla,datos,columnaok, callback) {
    if (datos.length === 0) return callback();

    const columnas = Object.keys(datos[0]).filter(col => !columnaok.includes(col));
    const valores = datos.map(obj => columnas.map(col => obj[col]));

    const sql = `INSERT INTO ${tabla} (${columnas.join(',')}) values ?`;

    db.query(sql,[valores], (err) => {
        if(err) console.error(`error insertando tabla en ${tabla}:`, err);
        else console.log(`datos insertados ${datos.length} registro en ${tabla}`);
        callback();
    });
}

leerCSV('clientes.csv', (clientes) => {
    insertarDatos('cliente', clientes, ['id_cliente'], () => {
        leerCSV('factura.csv', (factura) => {
            insertarDatos('factura', factura, ['id_factura'], () => {
                leerCSV('transacion.csv', (transacion) => {
                    insertarDatos('transacion', transacion, ['id_transacion'], () => {
                                console.log('Carga masiva completada');
                                db.end();
                            });
                        });
                    });
                });
            });
        });
