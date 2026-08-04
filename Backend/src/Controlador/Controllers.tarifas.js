import { json } from 'express';
import * as Models_tarifas from '../Modelo/Models.tarifas.js'

export const getTarifas = async (req,res)=>{

    try
    {
      const tarifas = await Models_tarifas.getTarifas();
      res.json(tarifas);
    }
    catch(error)
    {
     res.status('Error al traer los datos')
    }
}
//Funcion para actualizar los datos de tarifas
export const UpdateTarifas = async (req, res) => {
    const { id } = req.params;
    const { tipo_servicio, monto, anio, monto_descuento, fecha_inicio, fecha_termino, promocion_nombre } = req.body;

    try {
       
        const tarifasActualizado = await Models_tarifas.UpdateTarifas(
            id,
            tipo_servicio,
            monto,
            anio,
            monto_descuento,
            fecha_inicio,
            fecha_termino,
            promocion_nombre
        );

        if (!tarifasActualizado) {
            return res.status(404).json({ message: 'tarifa no encontrada en la base de datos' });
        }

        return res.status(200).json({ 
            message: 'Tarifa actualizada con éxito', 
            tarifa: tarifasActualizado 
        });
    } catch (error) {
        console.error('Error detallado en el controlador (Update):', error);
        return res.status(500).json({ message: 'Error interno al actualizar la tarifa' });
    }
};

// Funcion para buscar tarifa por id
export const buscarTarifaPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const tarifa = await Models_tarifas.buscarTarifaPorId(id);
        
        if (tarifa) {
            return res.json(tarifa);
        } else {
            return res.status(404).json({ error: 'tarifa no encontrado' });
        }
    } catch (error) {
        console.error('Error al buscar la tarifa por ID:', error);
        return res.status(500).json({ error: 'Error al buscar la tarifa por ID' });
    }
};