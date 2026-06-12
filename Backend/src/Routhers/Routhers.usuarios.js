import { Router } from 'express'
import * as ctrl from '../Controlador/Controllers.usuarios.js'
const router = Router()


router.get('/', ctrl.getUsuarios);
router.get('/usuarios/:id', ctrl.buscarUsuarioPorId);
router.post('/usuarios', ctrl.createUsuario);
export default router