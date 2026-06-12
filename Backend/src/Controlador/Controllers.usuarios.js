import * as Usuarios from '../Modelo/Models.usuarios.js'

export const getUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuarios.getUsuarios();
        res.json(usuarios);
    } catch (error) {
        res.status(500).json({ message: 'Error al obtener los usuarios' });
    }
};

export const buscarUsuarioPorId = async (req, res) => {
    const { id } = req.params;  
    try {
        const usuario = await Usuarios.buscarUsuarioPorId(id);
        if (usuario) {
            res.json(usuario);
        } else {
            res.status(404).json({ message: 'Usuario no encontrado' });
        }   
    } catch (error) {
        res.status(500).json({ message: 'Error al buscar el usuario' });
    }
};
export const createUsuario = async (req, res) => {
    const { nombre,usuario,password } = req.body;
    try {
        const nuevoUsuario = await Usuarios.createUsuario(nombre,usuario,password);
        res.status(201).json(nuevoUsuario);
    } catch (error) {
        res.status(500).json({ message: 'Error al crear el usuario' });
    }
};