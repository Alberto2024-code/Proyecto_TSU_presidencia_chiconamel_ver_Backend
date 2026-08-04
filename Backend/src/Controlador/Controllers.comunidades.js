import * as comunidades from '../Modelo/Models.comunidades.js';

export const getComunidades = async (req, res) => {
    try {
        const comunidadesData = await comunidades.getbarrios();
        res.json(comunidadesData);
    } catch (error) {
        console.error('Error al obtener las comunidades:', error);
        res.status(500).json({ error: 'Error al obtener las comunidades' });
    }
};
export const getcomunidad = async (req, res) => {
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
        const { nombre_comunidad } = req.body;
        const newComunidad = await comunidades.createComunidad(nombre_comunidad);
        res.status(201).json(newComunidad);
    } catch (error) {
        console.error('Error al crear la comunidad:', error);
        res.status(500).json({ error: 'Error al crear la comunidad' });
    }   
};
// Función que permite agregar un nuevo domicilio a la base de datos
export const createDomicilio = async (req, res) => {
    try {
        const { domicilio } = req.body;

        // Validación por si mandan el campo vacío
        if (!domicilio) {
            return res.status(400).json({ error: 'El nombre del domicilio es requerido.' });
        }

        const newDomicilio = await comunidades.createDomicilio(domicilio);
        res.status(201).json(newDomicilio);
    } 
    catch (error) {
        console.error('Error al crear el domicilio:', error);
        res.status(500).json({ error: 'Error al crear el domicilio' });
    }
}