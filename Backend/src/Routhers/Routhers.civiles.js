import { Router } from 'express'
import * as ctrl from '../Controlador/Controllers.civiles.js'
const router = Router()

router.get('/civiles', ctrl.getCiviles);
router.get('/civiles/:id', ctrl.buscarCivilPorId);
router.post('/civiles', ctrl.crearCivil);
router.get('/civiles/comunidad/:comunidad_id', ctrl.buscarCivilPorComunidad);
export default router