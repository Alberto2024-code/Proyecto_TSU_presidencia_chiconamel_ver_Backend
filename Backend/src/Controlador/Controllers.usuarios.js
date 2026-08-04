import * as Usuarios from '../Modelo/Models.usuarios.js'
import bcrypt from 'bcryptjs'

//Funcion que permite traer todos los datos de la tabla usuarios
export const getUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuarios.getUsuarios();
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los usuarios' });
    }
};

//Funcion que le permite al buscar a un usuario por su id 
export const buscarUsuarioPorId = async (req, res) => {
    const { id } = req.params;  
    try {
        const usuario = await Usuarios.buscarUsuarioPorId(id);
        if (usuario) {
            res.json(usuario);
        } else {
            res.status(404).json({ message: 'Usuario no encontrado' });
        }   
    } catch (error) {
        console.error('Error en controlador buscarUsuarioPorId:', error);
        res.status(500).json({ message: 'Error al buscar el usuario' });
    }
};



export const createUsuario = async (req, res) => {
    const { nombre, apellido_paterno, apellido_materno, usuario, password, rol, estado } = req.body || {};
    
    if (!nombre || !usuario || !password) {
        return res.status(400).json({ 
            message: "Faltan datos obligatorios para registrar al usuario." 
        });
    }
    
    try {
        // 🌟 2. AQUÍ SE HACE LA MAGIA: Encriptamos la contraseña antes de mandarla al modelo
        // El número 10 es el "salt rounds" (el nivel de seguridad/complejidad)
        const passwordEncriptado = await bcrypt.hash(password, 10);

        // 3. Enviamos 'passwordEncriptado' en lugar del texto plano
        const nuevoUsuario = await Usuarios.createUsuario(
            nombre.toUpperCase(), 
            (apellido_paterno || '').toUpperCase(), 
            (apellido_materno || '').toUpperCase(), 
            usuario.toUpperCase(), 
            passwordEncriptado, // 👈 Pasamos la contraseña ya encriptada
            rol, 
            estado
        );
        
        return res.status(201).json(nuevoUsuario);

    } catch (error) {
        console.error('Error al crear usuario con encriptación:', error);
        return res.status(500).json({ message: 'Error interno al procesar la encriptación o el guardado.' });
    }
};

/*Funcion para actualizar los datos del usuario*/  
export const updateUsuarios = async (req, res) => {
    
    const { id } = req.params;
    const { nombre, Apellido_Paterno, Apellido_Materno, usuario, rol, estado } = req.body;
    
    try {
       
        const usuarioActualizado = await Usuarios.updateUsuarios(
            id,
            nombre.toUpperCase(), 
            Apellido_Paterno.toUpperCase(), 
            Apellido_Materno.toUpperCase(), 
            usuario.toUpperCase(), 
            rol, 
            estado
        );
        
        
        if (!usuarioActualizado) {
            return res.status(404).json({ message: 'Usuario no encontrado en la base de datos' });
        }
        
       
        res.status(200).json({ 
            message: 'Usuario actualizado con éxito (sin alterar contraseña)', 
            usuario: usuarioActualizado 
        });

    } catch (error) {
        console.error('Error detallado en el controlador (Update):', error);
        res.status(500).json({ message: 'Error interno al actualizar el usuario' });
    }
};
//Funcion que le permite al administardor eliminar a un usuario 
export const deleteUsuario = async (req, res) => {
    const { id } = req.params;
    try {
      
        const eliminado = await Usuarios.deleteUsuario(id);

        if (eliminado) {
            
            return res.status(200).json({ 
                success: true, 
                message: `Usuario con el id ${id} eliminado correctamente.` 
            });
        }
        
        
        return res.status(404).json({ 
            success: false, 
            message: `No se encontró ningún usuario con el id ${id}.` 
        });
    }
    catch (error) {
        console.error('Error en eliminar UsuarioControllers:', error);
        return res.status(500).json({ 
            success: false, 
            message: 'Hubo un error interno en el servidor al intentar eliminar al usuario.' 
        });
    }
};


/*Funcion que le permite al usuario ingresar ala wed*/  
export const loginUsuario = async (req, res) => {
    const { usuario, password } = req.body;

    try {

        res.status(200).json({
            message: "¡Inicio de sesión correcto!",
            usuario: {
                id: user.id_usuario,
                nombre: user.nombre,
                rol: user.rol 
            }
        });

    } catch (error) {
        res.status(500).json({ message: "Error en el servidor" });
    }
};