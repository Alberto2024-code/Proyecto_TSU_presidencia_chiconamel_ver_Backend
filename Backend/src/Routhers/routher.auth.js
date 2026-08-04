import { Router } from 'express';
import * as authCtrl from '../Controlador/Controllers.auth.js';

const router = Router();

router.post('/login', authCtrl.login);

export default router;