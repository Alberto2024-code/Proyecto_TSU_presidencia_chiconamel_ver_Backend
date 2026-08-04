import db from '../conf/BD.js';

//funcion que permite traer todos los datos de la tabla usuarios
export const getUsuarios = async () => {
    try {
        
        const [rows] = await db.query(`
            SELECT 
                us.id_usuario, 
                us.usuario, 
                us.nombre,
                us.Apellido_Paterno,
                us.Apellido_Materno,
                us.password,
                us.rol, 
                r.rol AS nombre_rol, 
                us.estado, 
                us.fecha_registro 
            FROM usuarios us 
            INNER JOIN roles r ON us.rol = r.id;
        `);
        return rows;
    } catch (error) {
        console.error('Error al obtener los usuarios:', error);
    }
}
//buscar usuarios por id
export const buscarUsuarioPorId = async (id) => {
    try {
        const [rows] = await db.query('SELECT * FROM usuarios WHERE id_usuario = ?', [id]);
        return rows[0]; // Retorna el primer usuario encontrado
    } catch (error) {
        console.error('Error al buscar el usuario en la BD:', error);
        throw error;
    }
};

// Funcion que permite crear un nuevo usuario

export const createUsuario = async (nombre, apellido_paterno, apellido_materno, usuario, password, rol, estado) => {
    try {
        const [result] = await db.query(
            'INSERT INTO usuarios (nombre, apellido_paterno, apellido_materno, usuario, password, rol, estado) VALUES (?, ?, ?, ?, ?, ?, ?)', 
            [nombre, apellido_paterno, apellido_materno, usuario, password, rol, estado]
        );
        
        // 🌟 LA CORRECCIÓN AQUÍ: Agregamos el "|| null" para blindar el objeto de retorno
        return { 
            id_usuario: result.insertId || null, 
            nombre, 
            apellido_paterno, 
            apellido_materno, 
            usuario, 
            rol, 
            estado 
        };
    } catch (error) {
        console.error('Error al crear el usuario en el modelo:', error);
        throw error; 
    }   
};
//Funcion para actualizar los datos del usuario
export const updateUsuarios = async (id, nombre, Apellido_Paterno, Apellido_Materno, usuario, rol, estado) => {
    try {
       
        const [result] = await db.query(
            'UPDATE usuarios SET nombre = ?, Apellido_Paterno = ?, Apellido_Materno = ?, usuario = ?, rol = ?, estado = ? WHERE id_usuario = ?', 
            [nombre, Apellido_Paterno, Apellido_Materno, usuario, rol, estado, id] 
        );
        
        if (result.affectedRows === 0) return null;

       
        return { id, nombre, Apellido_Paterno, Apellido_Materno, usuario, rol, estado };
    } catch (error) {
        console.error('Error al actualizar el usuario en la BD:', error);
        throw error; 
    }
};

// Funcion Eliminar usuario por ID
export const deleteUsuario = async (id) => {
    try {
        const [result] = await db.query('DELETE FROM usuarios WHERE id_usuario = ?', [id]);
        
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Error al eliminar el usuario en el modelo:', error);
        throw error; 
    }
};

// Función corregida para Chiconamel (Busca solo por usuario para poder usar Bcrypt en el controlador)
export const loginUsuarioBD = async (usuario) => {
    try {
        // 🚀 CORRECCIÓN: Agregamos 'password' al SELECT y quitamos el 'AND password = ?'
        const [rows] = await db.query(
            'SELECT id_usuario, nombre, usuario, password, rol, estado FROM usuarios WHERE usuario = ?',
            [usuario]
        );

        if (rows.length === 0) return null;

        return rows; // Regresamos las filas para que el controlador haga el desestructurado [rows]
    } catch (error) {
        console.error('Error al validar credenciales en la base de datos:', error);
        throw error;
    }
};