import { Router } from 'express'
import * as ctrl from '../Controlador/Controllers.civiles.js'
const router = Router()

router.get('/civiles/comunidad/:comunidad_id', ctrl.getCiviles);
router.get('/civiles/:id', ctrl.buscarCivilPorId);
router.post('/Incert', ctrl.createCivil);
router.get('/comunidad/:comunidad_id', ctrl.buscarCivilPorComunidad);
router.put('/Update/:id',ctrl.UpdateCivil);
router.delete('/Delete/:id', ctrl.deleteCivil);
router.get('/domicilios', ctrl.obtenerDomicilios);
router.get('/domesticos',ctrl.getServiciosDomesticos);
router.get('/comerciales', ctrl.buscarServiciosComerciales);
export default router