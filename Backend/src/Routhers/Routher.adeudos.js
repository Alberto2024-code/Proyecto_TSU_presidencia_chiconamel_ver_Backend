import { Router } from 'express'
import * as ctrl from '../Controlador/Controllers.adeudos.js'
const router = Router()

router.get('/', ctrl.getAdeudos);

export default router