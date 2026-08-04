import bd from '../conf/BD.js'

export const getTarifas = async () => {
    try {
        const [rows] = await bd.query(`SELECT * FROM tarifas`);
        return rows;
    } catch (error) {
        console.error('Hubo un problema al traer los datos', error);
    }
}
//Funcion para actualizar los datos de tarifas
export const UpdateTarifas = async(id_tarifa,tipo_servicio,monto,anio,monto_descuento,fecha_inicio,fecha_termino,promocion_nombre)=>{
 
    try
    {
     const [result] = await bd.query(`
        UPDATE tarifas
             SET tipo_servicio = ?, monto = ?, anio = ?, monto_descuento = ?, fecha_inicio = ?, fecha_termino = ?, promocion_nombre = ? WHERE id_tarifa = ? `
            ,[tipo_servicio,monto,anio,monto_descuento,fecha_inicio,fecha_termino,promocion_nombre,id_tarifa]);

            if(result.affectedRows === 0) return null;

     return {id_tarifa,tipo_servicio,monto,anio,monto_descuento,fecha_inicio,fecha_termino,promocion_nombre};
    }
    catch(error)
    {
   console.error('Error en Actualizar los datos  los datos  en la base de datos', error);
   throw error;
    }
};
//Funcion para buscar tarifa por id
export const buscarTarifaPorId = async (id) => {
    try {
        const [rows] = await bd.query('SELECT * FROM tarifas WHERE id_tarifa = ?', [id])
        return rows[0]
    } catch (error) {
        console.error('Error al buscar el tarifa por ID:', error)
        throw error
    }
}
