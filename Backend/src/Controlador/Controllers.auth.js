import jwt from 'jsonwebtoken';
import dotenv from 'dotenv'; 
import bcrypt from 'bcrypt'; 
// Importamos tu modelo de usuarios de Chiconamel
import * as usuarioModel from '../Modelo/Models.usuarios.js'; 

dotenv.config();

export const login = async (req, res) => {
    try {
        const { usuario, contrasena, rol } = req.body; 
        
        if (!usuario || !contrasena || !rol) {
            return res.status(400).json({ message: 'Todos los campos son obligatorios' });
        }
        
        // 1. Buscamos al usuario llamando a tu modelo modificado (pasando el usuario en mayúsculas)
        const rows = await usuarioModel.loginUsuarioBD(usuario.trim().toUpperCase());
        
        // Si el modelo devolvió null (el usuario no existe)
        if (!rows) {
            return res.status(401).json({ message: 'Usuario o contraseña incorrectos :(' });
        }

        const usuarioEncontrado = rows[0];
        console.log("Usuario encontrado listo para Bcrypt:", usuarioEncontrado);
        
        // 2. 🔐 VALIDACIÓN DE ENCRIPCIÓN CON BCRYPT
        // Comparamos el texto plano del formulario contra el '.password' real que ahora sí viene de la BD
        const esContrasenaValida = await bcrypt.compare(String(contrasena), String(usuarioEncontrado.password));
        
        if (!esContrasenaValida) {
            return res.status(401).json({ message: 'Usuario o contraseña incorrectos :(' });
        }

        // 3. Validación estricta de Roles
        const rolBD = String(usuarioEncontrado.rol).trim(); 
        const rolFront = String(rol).trim();               

        const esAdminValido = (rolBD === "1" || rolBD === "Administrador") && (rolFront === "1" || rolFront === "Administrador");
        const esEmpleadoValido = (rolBD === "2" || rolBD === "Empleado") && (rolFront === "2" || rolFront === "Empleado");

        if (!esAdminValido && !esEmpleadoValido) {
            return res.status(403).json({ message: 'El rol seleccionado no corresponde a esta cuenta.' });
        }
       
        // 4. Validación de Estado
        if (usuarioEncontrado.estado !== "Activo" && usuarioEncontrado.estado !== 1) {
            return res.status(403).json({ message: 'Usuario inactivo. Contacta al administrador.' });
        }
         
        // 5. Generación del Token JWT
        const token = jwt.sign(
            { 
                id: usuarioEncontrado.id_usuario, 
                usuario: usuarioEncontrado.usuario, 
                rol: usuarioEncontrado.rol,
                nombre: usuarioEncontrado.nombre
            },
            process.env.JWT_SECRET || 'clave_temporal_pruebas', 
            { expiresIn: '8h' }
        );

        // 6. Enviamos la respuesta limpia al Frontend
        return res.json({ 
            token, 
            usuario: { 
                id: usuarioEncontrado.id_usuario, 
                rol: usuarioEncontrado.rol, 
                usuario: usuarioEncontrado.usuario, 
                nombre: usuarioEncontrado.nombre
            } 
        });

    } catch (error) {
        console.error("ALERTA DE ERROR EN LOGIN (CON BCRYPT):");
        console.error(error); 
        return res.status(500).json({ 
            message: "Error interno en el servidor", 
            error: error.message
        });
    }
};