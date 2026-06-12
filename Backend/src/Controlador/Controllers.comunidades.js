import * as comunidades from '../Modelo/Models.comunidades.js';

export const getComunidades = async (req, res) => {
    try {
        const comunidadesData = await comunidades.getComunidades();
        res.json(comunidadesData);
    } catch (error) {
        console.error('Error al obtener las comunidades:', error);
        res.status(500).json({ error: 'Error al obtener las comunidades' });
    }
};
export const createComunidad = async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;
        const newComunidad = await comunidades.createComunidad(nombre, descripcion);
        res.status(201).json(newComunidad);
    } catch (error) {
        console.error('Error al crear la comunidad:', error);
        res.status(500).json({ error: 'Error al crear la comunidad' });
    }   
};