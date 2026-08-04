import { exec } from 'child_process';
import path from 'path';
import fs from 'fs';

export const generarRespaldo = async (req, res) => {
    try {
        const host = process.env.DB_HOST || 'localhost';
        const user = process.env.DB_USER || 'root';
        const password = process.env.DB_PASSWORD ? `-p"${process.env.DB_PASSWORD}"` : '';
        const database = process.env.DB_NAME || 'sistema_agua';

        // Fecha para nombrar el archivo: respaldo_sistema_agua_2026-08-03.sql
        const fecha = new Date().toISOString().split('T')[0];
        const nombreArchivo = `respaldo_${database}_${fecha}.sql`;
        const rutaArchivo = path.join(process.cwd(), nombreArchivo);

        // Ruta estándar de mysqldump en XAMPP para Windows
        const mysqldumpPath = `"C:\\xampp\\mysql\\bin\\mysqldump.exe"`;

        // Comando SQL para respaldar estructura y datos
        const comando = `${mysqldumpPath} --host=${host} --user=${user} ${password} ${database} > "${rutaArchivo}"`;

        exec(comando, (error, stdout, stderr) => {
            if (error) {
                console.error('Error al ejecutar mysqldump:', error);
                return res.status(500).json({ mensaje: 'Error al generar la copia de seguridad', error: error.message });
            }

            // Enviar el archivo generado para que el navegador lo descargue
            res.download(rutaArchivo, nombreArchivo, (err) => {
                if (err) {
                    console.error(' Error al enviar el archivo descargable:', err);
                }
                
                // Borrar el archivo temporal del servidor después de descargarlo
                if (fs.existsSync(rutaArchivo)) {
                    fs.unlinkSync(rutaArchivo);
                }
            });
        });

    } catch (error) {
        console.error('❌ Error en controlador de respaldo:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};
export const generarRespaldo = async (req, res) => {
    // ... Tu código de descargar respaldo que ya funciona ...
};


// 2. NUEVA FUNCIÓN (RESTAURAR)

export const restaurarBaseDeDatos = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ mensaje: 'Por favor sube un archivo .sql' });
        }

        const host = process.env.DB_HOST || 'localhost';
        const user = process.env.DB_USER || 'root';
        const password = process.env.DB_PASSWORD ? `-p"${process.env.DB_PASSWORD}"` : '';
        const database = process.env.DB_NAME || 'sistema_agua';

        const rutaArchivoSubido = req.file.path;
        const mysqlPath = `"C:\\xampp\\mysql\\bin\\mysql.exe"`;

        // Inyecta el archivo .sql a MySQL para restaurar
        const comando = `${mysqlPath} --host=${host} --user=${user} ${password} ${database} < "${rutaArchivoSubido}"`;

        exec(comando, (error, stdout, stderr) => {
            
            if (fs.existsSync(rutaArchivoSubido)) {
                fs.unlinkSync(rutaArchivoSubido);
            }

            if (error) {
                console.error(' Error al restaurar:', error);
                return res.status(500).json({ mensaje: 'Error al restaurar la base de datos' });
            }

            res.json({ mensaje: '¡Base de datos restaurada con éxito!' });
        });

    } catch (error) {
        console.error('❌ Error interno:', error);
        res.status(500).json({ mensaje: 'Error interno del servidor' });
    }
};