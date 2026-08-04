import * as Models_adeudos from '../Modelo/Models.adeudos.js';

// Controlador para obtener la lista de civiles con adeudos pendientes
export const  getAdeudos = async (req, res) => {
    try {
        const listaRezagados = await Models_adeudos.getAdeudos();
        res.json(listaRezagados);
      
    } catch (error) {
        console.error('Error en obtenerListaRezagados (Controlador):', error);
        res.status(500).json({ message: "Error interno en el servidor al consultar los rezagados." });
    }
};