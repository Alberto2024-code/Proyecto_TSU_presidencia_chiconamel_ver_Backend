import db from '../conf/BD.js'

export const getbarrios = async () => {
    try {
        const [rows] = await db.query('SELECT * FROM `comunidades`')
        return rows}
    catch (error) {
        console.error('Error al obtener las comunidades:', error)
        throw error
    }
}
export const getComunidades = async () => {
    try {
        const [rows] = await db.query('SELECT * FROM `comunidades` WHERE comunidades.id_comunidad > 9')
        return rows}
    catch (error) {
        console.error('Error al obtener las comunidades:', error)
        throw error
    }
}
export const createComunidad = async (nombre_comunidad) => {
    try {
        const [result] = await db.query('INSERT INTO comunidades (nombre_comunidad) VALUES (?)', [nombre_comunidad])
        return { id: result.insertId, nombre_comunidad }
    } catch (error) {
        console.error('Error al crear la comunidad:', error)
        throw error
    }
}
//Funcion que permite actualizar los datos de una comunidad
export const UpdateComunidad = async (id_comunidad,nombre_comunidad)=>
    {
     
        try
        {
            const [result] = await db.query('UPDATE comunidades SET  nombre_comunidad=?  WHERE id_comunidad = ?', [nombre_comunidad,id_comunidad]);
            if (result.affectedRows === 0) return null;
            return {id_comunidad,nombre_comunidad}
        }catch(error)
        {
            console.error('Error al traer los datos del models', error);
            throw error
        }
    } 
//---------------------------------------------------------------------------------//
//funcion que permite agregar un nuevo domicilio a la base de datos

export const createDomicilio = async (domicilio) => {
    try {
        const [result] = await db.query('INSERT INTO cat_domicilios (domicilio) VALUES (?)', [domicilio]);
        return { id: result.insertId, domicilio };
    } catch (error) {
        console.error('Error al crear el domicilio:', error);
        throw error;
    }
};
