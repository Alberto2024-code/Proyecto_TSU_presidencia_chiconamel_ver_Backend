import { Router } from 'express'
import * as ctrl from '../Controlador/Controllers.recibo.js'
const router = Router()

router.get('/pagos_anuales_civiles', ctrl.civilesDescuentosAnuales);
router.get('/reporte/cortes-mes', ctrl.generarYGuardarCorteMensual);
router.get('/historial/:id', ctrl.obtenerHistorial);

router.get('/get/:id', ctrl.obtenerReciboPorId);
router.get('/recibos-anuales/:cuenta_no', ctrl.getResivoanual);
router.post('/guardar-individual', ctrl.guardarReciboIndividual);
router.post('/generar-mensualidad', ctrl.GenerarRecibos);
router.post('/liquidar_rezago', ctrl.guardarReciboRezagoLiquidar);
router.get('/corte-diario', ctrl.obtenerCorteDiario);
router.get('/', ctrl.getRecibo); 
router.get('/:id', ctrl.getResivo); 
//--------------------------------//




export default router