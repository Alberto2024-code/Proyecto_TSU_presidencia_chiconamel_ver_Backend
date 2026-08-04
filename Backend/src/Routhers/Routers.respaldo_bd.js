import { Router } from 'express';
import * as ctrl from '../Controlador/controllers.respaldo_bd.js';
const router = Router()



router.get('/descargar', ctrl.generarRespaldo);

export default router;