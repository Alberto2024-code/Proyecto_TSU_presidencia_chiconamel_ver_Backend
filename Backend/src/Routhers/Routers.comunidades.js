import { Router } from 'express'
import * as ctrl from '../Controlador/Controllers.comunidades.js'
const router = Router()

// rutas publicas 
router.get('/comunidades', ctrl.getComunidades);
router.post('/create_comunidad', ctrl.createComunidad);
router.post('/create_domicilio', ctrl.createDomicilio);
router.get('/comunidad', ctrl.getcomunidad);
export default router