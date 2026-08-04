import db from '../conf/BD.js'
/* Modelo para gestionar operaciones con los ciudadanos */

export const getCiviles = async (comunidad_id) => {
    try {
        const [rows] = await db.query(
            `SELECT 
                ciudadanos.id_ciudadano,
                ciudadanos.nombre,
                ciudadanos.apellido_paterno,
                ciudadanos.apellido_materno,
                cat_domicilios.domicilio AS domicilio,
                ciudadanos.cuenta_no,
                ciudadanos.tipo_servicio,
                ta.tipo_servicio AS nombre_servicio,
                ciudadanos.estado,
                ciudadanos.id_comunidad,
                comunidades.nombre_comunidad AS nombre_comunidad,
                ciudadanos.fecha_registro

            FROM ciudadanos
            LEFT JOIN comunidades ON ciudadanos.id_comunidad = comunidades.id_comunidad
            LEFT JOIN tarifas ta ON ciudadanos.tipo_servicio = ta.tipo_servicio
            LEFT JOIN cat_domicilios ON ciudadanos.id_domicilio = cat_domicilios.id_domicilio
            WHERE comunidades.id_comunidad = ?;
            `, [comunidad_id])
        return rows
    } catch (error) {
        console.error('Error al obtener los ciudadanos:', error)
        throw error
    }
}

/* Modelo para buscar un civil por su ID */
export const buscarCivilPorId = async (id) => {
    try {
        const [rows] = await db.query('SELECT * FROM ciudadanos WHERE id_ciudadano = ?', [id])
        return rows[0]
    } catch (error) {
        console.error('Error al buscar el civil por ID:', error)
        throw error
    }
}
/* Modelo para crear un nuevo civil */
export const crearCivil = async (nombre, apellido_paterno, apellido_materno, id_domicilio, cuenta_no, tipo_servicio, estado, id_comunidad) => {
    try {
        const [result] = await db.query(
            // Cambiamos 'domicilio' por 'id_domicilio'
            'INSERT INTO ciudadanos (nombre, apellido_paterno, apellido_materno, id_domicilio, cuenta_no, tipo_servicio, estado, id_comunidad) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', 
            [nombre, apellido_paterno, apellido_materno, id_domicilio, cuenta_no, tipo_servicio, estado, id_comunidad]
        );
        
        return { 
            id: result.insertId, 
            nombre, 
            apellido_paterno, 
            apellido_materno, 
            id_domicilio, 
            cuenta_no, 
            tipo_servicio, 
            estado, 
            id_comunidad, 
        };
    } catch (error) {
        console.error('Error al crear el civil en el modelo:', error);
        throw error; 
    }   
};

export const UpdateCivil = async (id, nombre, apellido_paterno, apellido_materno, id_domicilio, cuenta_no, tipo_servicio, estado, id_comunidad) => {
    try {
        const [result] = await db.query(
            `UPDATE ciudadanos 
             SET nombre = ?, 
                 apellido_paterno = ?, 
                 apellido_materno = ?, 
                 id_domicilio = ?, 
                 cuenta_no = ?, 
                 tipo_servicio = ?, 
                 estado = ?, 
                 id_comunidad = ? 
             WHERE id_ciudadano = ?`,
            [nombre, apellido_paterno, apellido_materno, id_domicilio, cuenta_no, tipo_servicio, estado, id_comunidad, id]
        );

        if (result.affectedRows === 0) return null;

        return { id, nombre, apellido_paterno, apellido_materno, id_domicilio, cuenta_no, tipo_servicio, estado, id_comunidad };
    } catch (error) {
        console.error('Error al actualizar el civil en el modelo:', error);
        throw error;
    }
};
/* Modelo para eliminar un civil por su ID */
export const eliminarCivil = async (id_ciudadano) => {
    try {
        const [result] = await db.query(
            'DELETE FROM ciudadanos WHERE id_ciudadano = ?',
            [id_ciudadano]
        );

       if (result.affectedRows === 0) return null;

        return { success: true, id_ciudadano };
    } catch (error) {
        console.error('Error al eliminar el civil en el modelo:', error);
        throw error;
    }
};
/* Modelo para obtener todos los domicilios del catálogo */
export const getDomicilios = async () => {
    try {
       const [rows] = await db.query('SELECT id_domicilio, domicilio FROM cat_domicilios ORDER BY domicilio ASC');
        return rows;
    } catch (error) {
        console.error('Error al obtener los domicilios en el modelo:', error);
        throw error;
    }
};
//funcion que permite obtener todos los que reciden el servio dometico
export const obtenerServiciosDomesticosBD = async () => {
    try {
        // Hacemos INNER JOIN para conectar el ciudadano con su domicilio y comunidad
        const [rows] = await db.query(
            `SELECT 
                c.id_ciudadano AS id,
                c.nombre,
                c.apellido_paterno,
                c.apellido_materno,
                c.cuenta_no,
                com.nombre_comunidad AS comunidad,
                d.domicilio AS domicilio,
                c.tipo_servicio,
                c.estado
             FROM ciudadanos c
             INNER JOIN cat_domicilios d ON c.id_domicilio = d.id_domicilio
             INNER JOIN comunidades com ON c.id_comunidad = com.id_comunidad
             WHERE c.tipo_servicio = 1`
        );
        return rows;
    } catch (error) {
        console.error("Error en obtenerServiciosDomesticosBD:", error);
        throw error;
    }
};
// funcion que permite traer todos las personas que estan vinculadas a un servicio comercial
export const obtenerServiciosComercialesBD = async () => {
    try
    {
const [rows] = await db.query(`
                SELECT 
                c.id_ciudadano AS id,
                c.nombre,
                c.apellido_paterno,
                c.apellido_materno,
                c.cuenta_no,
                com.nombre_comunidad AS comunidad,
                d.domicilio AS domicilio,
                c.tipo_servicio,
                t.tipo_servicio,
                c.estado
             FROM ciudadanos c
             INNER JOIN cat_domicilios d ON c.id_domicilio = d.id_domicilio
             INNER JOIN comunidades com ON c.id_comunidad = com.id_comunidad
             INNER JOIN tarifas t ON c.tipo_servicio = t.id_tarifa
             WHERE c.tipo_servicio = 2`);
             return rows;
    }
    catch(error)
    {
        console.error("Error en obtener servicios comerciales:", error);
        throw error;
    }
}