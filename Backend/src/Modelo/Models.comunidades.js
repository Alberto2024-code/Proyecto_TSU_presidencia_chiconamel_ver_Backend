import db from '../conf/BD.js'

export const getComunidades = async () => {
    try {
        const [rows] = await db.query('SELECT * FROM comunidades')
        return rows}
    catch (error) {
        console.error('Error al obtener las comunidades:', error)
        throw error
    }
}
export const createComunidad = async (nombre, descripcion) => {
    try {
        const [result] = await db.query('INSERT INTO comunidades (nombre, descripcion) VALUES (?, ?)', [nombre, descripcion])
        return { id: result.insertId, nombre, descripcion }
    } catch (error) {
        console.error('Error al crear la comunidad:', error)
        throw error
    }
}   
