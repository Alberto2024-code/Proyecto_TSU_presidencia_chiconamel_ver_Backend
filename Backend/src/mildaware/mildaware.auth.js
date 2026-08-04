import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv'; 
import * as usuarioModel from '../Modelo/Models.usuarios.js'; 
import db from '../conf/BD.js'; 

dotenv.config();

export const login = async (req, res) => {
    try {
        // 1. Recibimos los datos del formulario
        const { usuario, contrasena, rol } = req.body; 

        if (!usuario || !contrasena || !rol) {
            return res.status(400).json({ message: 'Todos los campos son obligatorios' });
        }
        
        // 2. Buscamos por la columna 'usuario' en MAYÚSCULAS para que coincida con el registro
        // 🌟 CORRECCIÓN CRÍTICA: Se cambió 'us.id_usuario = ?' por 'us.usuario = ?'
        const [rows] = await db.query(
            'SELECT us.id_usuario, us.nombre, us.usuario, us.password, us.rol, us.estado FROM usuarios us WHERE us.usuario = ?', 
            [usuario.trim().toUpperCase()]
        );
        const usuarioEncontrado = rows[0];
        
        // 3. Si el usuario no existe en la BD
        if (!usuarioEncontrado) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }

        // 4. Validación de estado (Activo)
        if (usuarioEncontrado.estado !== 'Activo' && usuarioEncontrado.estado !== 1) {
            return res.status(403).json({ message: 'Tu usuario está desactivado. Contacta al administrador.' });
        }

        // 5. Validación de Roles
        const rolBD = String(usuarioEncontrado.rol);
        const rolFront = String(rol);

        const esRolValido = 
            (rolBD === rolFront) || 
            (rolBD === "1" && rolFront === "Administrador") || 
            (rolBD === "2" && rolFront === "Empleado");

        if (!esRolValido) {
            return res.status(403).json({ message: 'El rol seleccionado no corresponde a esta cuenta.' });
        }

        // 6. 🌟 VALIDACIÓN DE ENCRIPCIÓNN: Comparamos el texto plano con el Hash de la BD
        const esValida = await bcrypt.compare(contrasena, usuarioEncontrado.password);
       
        if (!esValida) {
            return res.status(401).json({ message: 'Credenciales inválidas' });
        }
         
        // 7. Generación del JWT
        const token = jwt.sign(
            { 
                id: usuarioEncontrado.id_usuario, 
                username: usuarioEncontrado.usuario, 
                rol: usuarioEncontrado.rol
            },
            process.env.JWT_SECRET || 'clave_temporal_pruebas', 
            { expiresIn: '8h' }
        );

        // 8. Respuesta exitosa para el Frontend
        return res.json({ 
            token, 
            usuario: { 
                id: usuarioEncontrado.id_usuario, 
                nombre: usuarioEncontrado.nombre,
                rol: usuarioEncontrado.rol
            } 
        });

    } catch (error) {
        console.error("ERROR EN EL PROCESO DE LOGIN:");
        console.error(error); 
        return res.status(500).json({ 
            message: "Error interno en el servidor", 
            error: error.message 
        });
    }
};