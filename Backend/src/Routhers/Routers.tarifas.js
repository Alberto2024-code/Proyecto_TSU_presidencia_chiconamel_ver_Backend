import { Router } from 'express'
import * as ctrl from '../Controlador/Controllers.tarifas.js'
const router = Router()

router.get('/',ctrl.getTarifas);
router.get('/:id' , ctrl.buscarTarifaPorId);
router.put('/Update/:id' , ctrl.UpdateTarifas);
export default router