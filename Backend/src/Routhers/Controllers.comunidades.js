import { Router } from 'express'
import * as ctrl from '../Controlador/Controllers.comunidades.js'
const router = Router()

// rutas publicas 
router.get('/comunidades', ctrl.getComunidades);
router.post('/comunidades', ctrl.createComunidad);


export default router