import { Router } from 'express'
import * as ctrl from '../Controlador/Controllers.usuarios.js'
const router = Router()


router.get('/', ctrl.getUsuarios);
router.get('/:id', ctrl.buscarUsuarioPorId);
router.get('/login',ctrl.loginUsuario);
router.post('/incert', ctrl.createUsuario);
router.put('/Update/:id',ctrl.updateUsuarios);
router.delete('/Delete/:id',ctrl.deleteUsuario);
export default router