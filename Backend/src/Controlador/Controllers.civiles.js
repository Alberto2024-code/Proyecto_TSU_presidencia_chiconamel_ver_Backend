import * as civiles from '../Modelo/Models.civiles.js';

export const getCiviles = async (req, res) => {
    try {
        const civilesData = await civiles.getCiviles();
        res.json(civilesData);
    } catch (error) {
        console.error('Error al obtener los civiles:', error);
        res.status(500).json({ error: 'Error al obtener los civiles' });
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
export const crearCivil = async (req, res) => {
    try {
        const { nombre, edad, comunidad_id } = req.body;
        const newCivil = await civiles.crearCivil(nombre, edad, comunidad_id);
        res.status(201).json(newCivil);
    } catch (error) {
        console.error('Error al crear el civil:', error);
        res.status(500).json({ error: 'Error al crear el civil' });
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