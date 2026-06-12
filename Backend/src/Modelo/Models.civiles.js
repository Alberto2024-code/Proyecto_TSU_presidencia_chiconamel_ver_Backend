import db from '../conf/BD.js'
/* Modelo para gestionar operaciones con los ciudadanos */
export const getCiviles = async () => {
    try {
        const [rows] = await db.query(
            `SELECT 
            ciudadanos.id_ciudadano,
            ciudadanos.nombre,
            ciudadanos.apellido_paterno,
            ciudadanos.apellido_materno,
            ciudadanos.domicilio,
            ciudadanos.cuenta_no,
            ciudadanos.tipo_servicio,
            ciudadanos.estado,
            ciudadanos.id_comunidad,
            
            comunidades.nombre_comunidad,
            
            ciudadanos.fecha_registro
           
            FROM ciudadanos
            LEFT JOIN comunidades ON ciudadanos.id_comunidad = comunidades.id_comunidad
             
            `)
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
export const crearCivil = async (nombre, edad, comunidad_id) => {
    try {
        const [result] = await db.query('INSERT INTO ciudadanos (nombre, edad, comunidad_id) VALUES (?, ?, ?)', [nombre, edad, comunidad_id])
        return { id: result.insertId, nombre, edad, comunidad_id }
    } catch (error) {
        console.error('Error al crear el civil:', error)
        throw error
    }
}
/* Modelo para buscar un civil por su ID de comunidad */
export const buscarCivilPorComunidad = async (comunidad_id) => {
    try {
        const [rows] = await db.query('SELECT * FROM ciudadanos WHERE id_comunidad = ?', [comunidad_id])
        return rows
    } catch (error) {
        console.error('Error al buscar el civil por ID de comunidad:', error)
        throw error
    }
}