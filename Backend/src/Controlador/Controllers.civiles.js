import * as civiles from '../Modelo/Models.civiles.js';

export const getCiviles = async (req, res) => {
    try {
        const { comunidad_id } = req.params;
        const civilesData = await civiles.getCiviles(comunidad_id);
        res.json(civilesData);
    }
    catch (error) {
        console.error('Error al buscar civiles por comunidad:', error);
        res.status(500).json({ error: 'Error al buscar civiles por comunidad' });
    }
};
export const buscarCivilPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const civil = await civiles.buscarCivilPorId(id);
        if (civil) {
            res.json(civil);
        } else {
            res.status(404).json({ error: 'Civil no encontrado' });
        }
    } catch (error) {
        console.error('Error al buscar el civil por ID:', error);
        res.status(500).json({ error: 'Error al buscar el civil por ID' });
    }
};

export const createCivil = async (req, res) => {
   const { nombre, apellido_paterno, apellido_materno, domicilio: id_domicilio, cuenta_no, tipo_servicio, estado, id_comunidad } = req.body;
    
    try {
        const nuevoCivil = await civiles.crearCivil(
            nombre.toUpperCase(), 
            apellido_paterno.toUpperCase(), 
            apellido_materno.toUpperCase(), 
            id_domicilio, 
            cuenta_no, 
            tipo_servicio, 
            estado, 
            id_comunidad
        );
        
        res.status(201).json({
            success: true,
            message: 'Ciudadano registrado con éxito.',
            data: nuevoCivil
        });
    } catch (error) {
        console.error('Error en controlador createCivil:', error);
        res.status(500).json({ success: false, message: 'Error al registrar al ciudadano.' });
    }
};
export const buscarCivilPorComunidad = async (req, res) => {
    try {
        const { comunidad_id } = req.params;
        const civilesData = await civiles.buscarCivilPorComunidad(comunidad_id);
        res.json(civilesData);
    }
    catch (error) {
        console.error('Error al buscar civiles por comunidad:', error);
        res.status(500).json({ error: 'Error al buscar civiles por comunidad' });
    }

};
export const UpdateCivil = async (req, res) => {
    const { id } = req.params; 
   const { nombre, apellido_paterno, apellido_materno, domicilio: id_domicilio, cuenta_no, tipo_servicio, estado, id_comunidad } = req.body;
    
    try {
        const civilActualizado = await civiles.UpdateCivil(
            id,
            nombre.toUpperCase(), 
            apellido_paterno.toUpperCase(), 
            apellido_materno.toUpperCase(), 
            id_domicilio, 
            cuenta_no, 
            tipo_servicio, 
            estado, 
            id_comunidad
        );
        
        if (!civilActualizado) {
            return res.status(404).json({ success: false, message: 'Ciudadano no encontrado para actualizar.' });
        }
        
        res.status(200).json({ 
            success: true,
            message: 'Ciudadano actualizado con éxito.', 
            data: civilActualizado 
        });
    } catch (error) {
        console.error('Error en updateCivil:', error);
        res.status(500).json({ success: false, message: 'Error interno al actualizar el ciudadano.' });
    }
};
//
export const deleteCivil = async (req, res) => {
    const { id } = req.params;

    try {
        const resultado = await civiles.eliminarCivil(id); 
        if (!resultado) {
            return res.status(404).json({ 
                success: false, 
                message: 'Ciudadano no encontrado o ya fue eliminado.' 
            });
        }

        res.status(200).json({
            success: true,
            message: 'Ciudadano eliminado con éxito de la base de datos.'
        });
    } catch (error) {
        console.error('Error en controlador deleteCivil:', error);
        
      if (error.errno === 1451) {
            return res.status(400).json({ 
                success: false, 
                message: 'No se puede eliminar este ciudadano porque tiene historial de recibos o pagos registrados.' 
            });
        }

        res.status(500).json({ 
            success: false, 
            message: 'Error interno al intentar eliminar al ciudadano.' 
            });
    }
};

export const obtenerDomicilios = async (req, res) => {
    try {
        const domicilios = await civiles.getDomicilios(); 
        res.json(domicilios);
    } catch (error) {
        console.error('Error en controlador obtenerDomicilios:', error);
        res.status(500).json({ success: false, message: 'Error al obtener los domicilios.' });
    }
};
// Función para obtener los servicios domésticos
export const getServiciosDomesticos = async (req, res) => {
    try {
        const ciudadanos = await civiles.obtenerServiciosDomesticosBD();
        return res.json(ciudadanos);
    } catch (error) {
        return res.status(500).json({ message: "Error al obtener los registros domésticos", error: error.message });
    }
};
export const buscarServiciosComerciales = async (req, res) => {
    try
     {
        const ciudadanos_comercial = await civiles.obtenerServiciosComercialesBD();
        return res.json(ciudadanos_comercial);

     }
     catch (error)
     {
        return res.status(500).json({ message: " Error al ontener los datos de los registros comerciales", error: error.message });
     }
}
