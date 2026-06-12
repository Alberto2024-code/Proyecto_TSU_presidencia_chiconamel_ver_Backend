import db from '../conf/BD.js';

export const getUsuarios = async () => {
    try {
        // Corregido: Le damos el alias 'nombre_rol' a r.rol para que no choque con us.rol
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

export const buscarUsuarioPorId = async (id) => {
    try {
        // Corregido: id cambiado a id_usuario
        const [rows] = await db.query('SELECT * FROM usuarios WHERE id_usuario = ?', [id]);
        return rows[0];
    } catch (error) {
        console.error('Error al buscar el usuario:', error);
    }
};

export const createUsuario = async (nombre, usuario, password) => {
    try {
        const [result] = await db.query('INSERT INTO usuarios (nombre, usuario, password) VALUES (?, ?, ?)', [nombre, usuario, password]);
        return { id: result.insertId, nombre, usuario, password };
    } catch (error) {
        console.error('Error al crear el usuario:', error);
    }   
}

export const updateUsuarios = async (id, nombre,Apellido_paterno,Apellido_Materno, usuario, password) => {
    try {
        // Corregido: id cambiado a id_usuario al final
        const [result] = await db.query('UPDATE usuarios SET nombre = ?,Apellido_Paterno = ?,Apellido_Materno = ? ,usuario = ?, password = ? WHERE id_usuario = ?', [nombre, usuario, password, id]);
        return { id, nombre, Apellido_paterno,Apellido_Materno, usuario, password };
    } catch (error) {
        console.error('Error al actualizar el usuario:', error);
    }
};

export const deleteUsuario = async (id) => {
    try {
        // Corregido: FRON cambiado a FROM, e id cambiado a id_usuario
        const [result] = await db.query('DELETE FROM usuarios WHERE id_usuario = ?', [id]);
        return result.affectedRows > 0;
    } catch (error) {
        console.error('Error al eliminar el usuario:', error);
    }
};
