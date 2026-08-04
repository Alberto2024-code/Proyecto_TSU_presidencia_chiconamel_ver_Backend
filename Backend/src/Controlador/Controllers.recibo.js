
import * as Models_resivo from '../Modelo/Models.recibo.js';

// Función que permite traer todos los datos del ciudadano para el recibo preliminar
export const getResivo = async (req, res) => {
    try {
        const { id } = req.params; // Esto recibe el parámetro cuenta_no desde la URL

        const ciudadano = await Models_resivo.getResivo(id);

        if (!ciudadano || ciudadano.length === 0) {
            return res.status(404).json({ message: "No se encontró ningún ciudadano con ese número de cuenta." });
        }

        
        res.json(ciudadano[0]);
    } catch (error) {
        console.error('Error en getResivo (Controlador):', error);
        res.status(500).json({ message: "Error interno al obtener los datos del ciudadano." });
    }
};
export const obtenerCorteDiario = async (req, res) => {
    try {
        const reportes = await Models_resivo.getCorteDiario();
        res.status(200).json(reportes);
    } catch (error) {
        console.error('Error en controlador obtenerCorteDiario:', error);
        res.status(500).json({ 
            mensaje: 'Error interno al consultar el reporte diario',
            error: error.message 
        });
    }
};
//funcion que permite traer todos los recibos anuales generados por el personal
export const getResivoanual = async (req, res) => {
    try {
        const { cuenta_no } = req.params; // 1. Solo capturamos la cuenta

        // 2. Traemos la lista completa de años
        const recibosAnuales = await Models_resivo.getRecibosAnuales(cuenta_no);

        if (!recibosAnuales || recibosAnuales.length === 0) {
            return res.status(404).json({ message: "No se encontraron recibos anuales para este número de cuenta." });
        }

        // 3. 🚨 CLAVE: Enviamos todo el arreglo (recibosAnuales) sin el [0]
        res.json(recibosAnuales);

    } catch (error) {
        console.error('Error en getResivoanual (Controlador):', error);
        res.status(500).json({ message: "Error interno al obtener los datos del ciudadano." });
    }
};
//Funcion que permite Traer todos los recibos generados por el personal 
export const obtenerHistorial = async (req, res) => {
    try {
        const { id } = req.params; // Si tu ruta es /api/recibos/:id
        const historial = await Models_resivo.getHistorialRecibo(id);
        res.json(historial);
    } catch (error) {
        res.status(500).json({ message: "Error en el servidor" });
    }
};
// funcion que permite traer todos los recibos
export const getRecibo = async (req, res) => {
    try {
        
        const recibos = await Models_resivo.getRecibos();
        res.json(recibos);
    } catch (error) {
        res.status(500).json({ message: "Error en el servidor" });
    }
};
//funcion que permite acumular a las personas que pagan lo de un año actual
export const civilesDescuentosAnuales = async(req,res)=>
    {
        try
        {
        const descuentosAnuales = await Models_resivo.civilesConPagosAnualesActuales();
        res.json(descuentosAnuales);
        }
        catch(error)
        {
        console.error('Error en getResivoanual (Controlador):', error);
        res.status(500).json({ message: "Error interno al obtener los datos del ciudadano." });
        }
    } 
/// Guardar recibos (soporta uno o múltiples meses seleccionados)

export const guardarReciboIndividual = async (req, res) => {
    try {
        const {
            fecha_pago,
            meses,           
            mes_pagado,      
            anio,
            contrato,
            tipo_servicio,
            tomas_agua,
            rezagos,
            recargos,
            iva,
            descuentos,
            total_por_mes,   
            total,           
            importe_letra,
            id_ciudadano,
            id_usuario,
            estado_recibo,
            tipo_pago
        } = req.body;

        if (!id_ciudadano || (!total_por_mes && !total)) {
            return res.status(400).json({ message: "Faltan datos obligatorios (id_ciudadano o total)." });
        }

        // 1. Convertimos la lista de meses en un Arreglo Unificado
        let listaMeses = [];
        if (Array.isArray(meses) && meses.length > 0) {
            listaMeses = meses;
        } else if (mes_pagado) {
            listaMeses = [mes_pagado];
        } else {
            return res.status(400).json({ message: "Debes especificar al menos un mes a pagar." });
        }

        const montoUnitario = parseFloat(total_por_mes || total) || 0;
        const anioFinal = parseInt(anio || new Date().getFullYear());
        const recibosProcesados = [];

        for (const mes of listaMeses) {
            const mesFormateado = mes.toUpperCase();

          if (typeof Models_resivo.existeReciboBD === 'function') {
                const yaExiste = await Models_resivo.existeReciboBD(id_ciudadano, mesFormateado, anioFinal);

                if (yaExiste) {
                    // Si la petición es para un solo mes, enviamos el error 400 que bloqueará la alerta en el frontend
                    if (listaMeses.length === 1) {
                        return res.status(400).json({
                            success: false,
                            message: `Ya existe un recibo generado para este ciudadano en el mes de ${mesFormateado} del ${anioFinal}. No se puede duplicar .`
                        });
                    }

                   console.log(`[Omisión] El recibo para ${mesFormateado} - ${anioFinal} (Ciudadano ID: ${id_ciudadano}) ya existe.`);
                    continue;
                }
            }

           const datosUnRecibo = {
                fecha_pago,
                mes_pagado: mesFormateado,
                anio: anioFinal,
                contrato,
                tipo_servicio,
                tomas_agua,
                rezagos,
                recargos,
                iva,
                descuentos,
                total: montoUnitario,
                importe_letra,
                id_ciudadano,
                id_usuario,
                estado_recibo,
                tipo_pago: tipo_pago || "Normal"
            };

            const resultado = await Models_resivo.crearReciboEnBD(datosUnRecibo);

           
            if (estado_recibo === 'Pendiente') {
                console.log(`[Adeudo] Procesando rezago para el ciudadano ID: ${id_ciudadano} - Mes: ${mes}`);

                if (typeof Models_resivo.verificarYAcumularAdeudoBD === 'function') {
                    const resultadoAcumulado = await Models_resivo.verificarYAcumularAdeudoBD(
                        id_ciudadano,
                        datosUnRecibo.mes_pagado,
                        anioFinal,
                        montoUnitario
                    );

                    if (resultadoAcumulado && resultadoAcumulado.yaExistia) {
                        recibosProcesados.push({
                            mes: datosUnRecibo.mes_pagado,
                            id_recibo: resultado.insertId,
                            numero_recibo: resultado.numero_recibo,
                            estadoAdeudo: 'Acumulado a existente'
                        });
                        continue; 
                    }
                }

                await Models_resivo.crearAdeudoAutomaticoBD(
                    datosUnRecibo.mes_pagado,
                    anioFinal,
                    montoUnitario,
                    id_ciudadano
                );

                recibosProcesados.push({
                    mes: datosUnRecibo.mes_pagado,
                    id_recibo: resultado.insertId,
                    numero_recibo: resultado.numero_recibo,
                    estadoAdeudo: 'Nuevo adeudo creado'
                });

            } else {
                // Si el recibo se liquidó (PAGADO)
                recibosProcesados.push({
                    mes: datosUnRecibo.mes_pagado,
                    id_recibo: resultado.insertId,
                    numero_recibo: resultado.numero_recibo,
                    estado: 'Pagado'
                });
            }
        }

        // Si se omitieron todos los meses por estar duplicados
        if (recibosProcesados.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No se generó ningún recibo porque el o los meses seleccionados ya tienen un registro en la base de datos."
            });
        }

        // 3. Respuesta final acumulada de todos los meses procesados
        const primerFolio = recibosProcesados[0]?.numero_recibo;

        return res.status(201).json({
            success: true,
            message: `¡Se generaron ${recibosProcesados.length} recibo(s) exitosamente! `,
            numero_recibo: primerFolio, // Mantiene la referencia del primer folio para el frontend
            detalles: recibosProcesados
        });

    } catch (error) {
        console.error('Error en guardarReciboIndividual (Controlador):', error);
        res.status(500).json({ message: "Error interno en el servidor al guardar el/los recibo(s)." });
    }
};
export const GenerarRecibos = async (req, res) => {
    res.json({ message: "Generación masiva ejecutada." });
};
/*export const guardarReciboIndividual = async (req, res) => {
    try {
        const {
            fecha_pago,
            meses,           
            mes_pagado,      
            anio,
            contrato,
            tipo_servicio,
            tomas_agua,
            rezagos,
            recargos,
            iva,
            descuentos,
            total_por_mes,   
            total,           
            importe_letra,
            id_ciudadano,
            id_usuario,
            estado_recibo,
            tipo_pago
        } = req.body;

        if (!id_ciudadano || (!total_por_mes && !total)) {
            return res.status(400).json({ message: "Faltan datos obligatorios (id_ciudadano o total)." });
        }

        // 1. Convertimos la lista de meses en un Arreglo Unificado
        let listaMeses = [];
        if (Array.isArray(meses) && meses.length > 0) {
            listaMeses = meses;
        } else if (mes_pagado) {
            listaMeses = [mes_pagado];
        } else {
            return res.status(400).json({ message: "Debes especificar al menos un mes a pagar." });
        }

        const montoUnitario = parseFloat(total_por_mes || total) || 0;
        const anioFinal = parseInt(anio || new Date().getFullYear());
        const recibosProcesados = [];
        const mesesExitosos = []; // Guardará los nombres de los meses que sí se insertaron

        for (const mes of listaMeses) {
            const mesFormateado = mes.toUpperCase();

            if (typeof Models_resivo.existeReciboBD === 'function') {
                const yaExiste = await Models_resivo.existeReciboBD(id_ciudadano, mesFormateado, anioFinal);

                if (yaExiste) {
                    if (listaMeses.length === 1) {
                        return res.status(400).json({
                            success: false,
                            message: `Ya existe un recibo generado para este ciudadano en el mes de ${mesFormateado} del ${anioFinal}. No se puede duplicar.`
                        });
                    }

                    console.log(`[Omisión] El recibo para ${mesFormateado} - ${anioFinal} (Ciudadano ID: ${id_ciudadano}) ya existe.`);
                    continue;
                }
            }

            const datosUnRecibo = {
                fecha_pago,
                mes_pagado: mesFormateado,
                anio: anioFinal,
                contrato,
                tipo_servicio,
                tomas_agua,
                rezagos,
                recargos,
                iva,
                descuentos,
                total: montoUnitario,
                importe_letra,
                id_ciudadano,
                id_usuario,
                estado_recibo,
                tipo_pago: tipo_pago || "Normal"
            };

            const resultado = await Models_resivo.crearReciboEnBD(datosUnRecibo);

            if (estado_recibo === 'Pendiente') {
                console.log(`[Adeudo] Procesando rezago para el ciudadano ID: ${id_ciudadano} - Mes: ${mes}`);

                if (typeof Models_resivo.verificarYAcumularAdeudoBD === 'function') {
                    const resultadoAcumulado = await Models_resivo.verificarYAcumularAdeudoBD(
                        id_ciudadano,
                        datosUnRecibo.mes_pagado,
                        anioFinal,
                        montoUnitario
                    );

                    if (resultadoAcumulado && resultadoAcumulado.yaExistia) {
                        recibosProcesados.push({
                            mes: datosUnRecibo.mes_pagado,
                            id_recibo: resultado.insertId,
                            numero_recibo: resultado.numero_recibo,
                            estadoAdeudo: 'Acumulado a existente'
                        });
                        mesesExitosos.push(datosUnRecibo.mes_pagado);
                        continue; 
                    }
                }

                await Models_resivo.crearAdeudoAutomaticoBD(
                    datosUnRecibo.mes_pagado,
                    anioFinal,
                    montoUnitario,
                    id_ciudadano
                );

                recibosProcesados.push({
                    mes: datosUnRecibo.mes_pagado,
                    id_recibo: resultado.insertId,
                    numero_recibo: resultado.numero_recibo,
                    estadoAdeudo: 'Nuevo adeudo creado'
                });
                mesesExitosos.push(datosUnRecibo.mes_pagado);

            } else {
                // Si el recibo se liquidó (PAGADO)
                recibosProcesados.push({
                    mes: datosUnRecibo.mes_pagado,
                    id_recibo: resultado.insertId,
                    numero_recibo: resultado.numero_recibo,
                    estado: 'Pagado'
                });
                mesesExitosos.push(datosUnRecibo.mes_pagado);
            }
        }

        // Si se omitieron todos los meses por estar duplicados
        if (recibosProcesados.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No se generó ningún recibo porque el o los meses seleccionados ya tienen un registro en la base de datos."
            });
        }

        // =========================================================================
        // 🔹 INSERCIÓN EN LA TABLA RECIBOS_ANUALES (HOJA CONSOLIDADA MULTIMES)
        // =========================================================================
        let idReciboAnualGenerado = null;
        let numReciboAnualGenerado = null;

        // ⚡ SOLO SE EJECUTA SI: No es 'Pendiente' Y se pagaron MÁS DE 1 MES (2 o más)
        if (estado_recibo !== 'Pendiente' && mesesExitosos.length > 1) {
            try {
                const totalConsolidado = parseFloat(total) || (montoUnitario * mesesExitosos.length);
                const cadenaMeses = mesesExitosos.join(', '); // P. ej: "MAYO, JUNIO, JULIO"

                const datosAnual = {
                    fecha_pago,
                    meses_pagados: cadenaMeses,
                    anio: anioFinal,
                    contrato,
                    tipo_servicio,
                    tomas_agua,
                    rezagos,
                    recargos,
                    iva,
                    descuentos,
                    total: totalConsolidado,
                    importe_letra,
                    id_ciudadano,
                    id_usuario
                };

                // Asegúrate de usar el nombre correcto del objeto importado para tu Modelo
                const resultadoAnual = await Models_resivo.crearReciboAnual(datosAnual);
                idReciboAnualGenerado = resultadoAnual.insertId;
                numReciboAnualGenerado = resultadoAnual.numero_recibo;

            } catch (errorAnual) {
                // Atrapa cualquier falla en el registro anual sin tumbar la transacción individual
                console.error('⚠️ [Aviso Backend] Se guardaron los recibos individuales, pero falló la hoja anual:', errorAnual);
            }
        }

        // 3. Respuesta final acumulada
        const primerFolio = recibosProcesados[0]?.numero_recibo;

        return res.status(201).json({
            success: true,
            message: `¡Se generaron ${recibosProcesados.length} recibo(s) exitosamente!`,
            numero_recibo: primerFolio, 
            id_recibo_anual: idReciboAnualGenerado, 
            numero_recibo_anual: numReciboAnualGenerado,
            detalles: recibosProcesados
        });

    } catch (error) {
        console.error('Error en guardarReciboIndividual (Controlador):', error);
        res.status(500).json({ message: "Error interno en el servidor al guardar el/los recibo(s)." });
    }
};

export const GenerarRecibos = async (req, res) => {
    res.json({ message: "Generación masiva ejecutada." });
};*/



//Funcion que permte traer el recibo por id de un civil que ya fue pagado
export const obtenerReciboPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const recibo = await Models_resivo.obtenerReciboPorId(id); 
        
        if (!recibo) {
            return res.status(404).json({ message: "El recibo no existe en el historial" });
        }
        res.json(recibo);
        
    } catch (error) {
        console.error("Error en el controlador getResivo:", error);
        res.status(500).json({ message: "Error interno del servidor" });
    }
};

//  CONTROLADOR EXCLUSIVO PARA COBRAR Y LIQUIDAR UN RECIBO DE REZAGADOS
// CONTROLADOR EXCLUSIVO PARA COBRAR Y LIQUIDAR UN RECIBO DE REZAGADOS
export const guardarReciboRezagoLiquidar = async (req, res) => {
    try {
        const datosRecibo = req.body;

        if (!datosRecibo.id_ciudadano || !datosRecibo.total) {
            return res.status(400).json({ 
                success: false, 
                message: "Faltan datos obligatorios para procesar el pago (id_ciudadano o total)." 
            });
        }

        // Validamos que venga al menos id_adeudo O el arreglo ids_adeudos
        const tieneAdeudos = datosRecibo.id_adeudo || (Array.isArray(datosRecibo.ids_adeudos) && datosRecibo.ids_adeudos.length > 0);

        if (!tieneAdeudos) {
            return res.status(400).json({ 
                success: false, 
                message: "Error: No se proporcionaron IDs de adeudo para poder liquidarlos." 
            });
        }

        console.log(`[Controlador] Iniciando proceso de liquidación de adeudos.`);

        const resultado = await Models_resivo.crearReciboDeRezagoEnBD(datosRecibo);

        // Respondemos al frontend con el folio generado
        return res.status(201).json({
            success: true,
            message: "¡Los adeudos históricos han sido LIQUIDADOS en la base de datos y los recibos oficiales se generaron con éxito! 📑💧",
            id_recibo: resultado.insertId,
            numero_recibo: resultado.numero_recibo
        });

    } catch (error) {
        console.error('Error crítico en el controlador guardarReciboRezagoLiquidar:', error);
        return res.status(500).json({ 
            success: false, 
            message: "Hubo un error interno en el servidor al intentar procesar el pago del rezago." 
        });
    }
};

//Funcion que permite hacer el corte que se reaudo por comunidad
export const generarYGuardarCorteMensual = async (req, res) => {
    try {
        const fechaActual = new Date();
        const mesActual = fechaActual.getMonth() + 1;
        const anioActual = fechaActual.getFullYear();

        // 1. Calculamos todo lo recaudado de los recibos al segundo
        const datosCorte = await Models_resivo.queryCorteMensualAutomatico( mesActual, anioActual);

        // 2. Recorremos cada comunidad para actualizar/insertar en la tabla 'corte_pagos'
        for (const comunidad of datosCorte) {
            await Models_resivo.queryGuardarOActualizarCorteBD(
                 
                comunidad.id, 
                comunidad.total_recaudado, 
                comunidad.usuarios_que_pagaron,
                mesActual,
                anioActual
            );
        }

        // 3. Enviamos los datos al frontend para pintar la tabla
        res.json(datosCorte);

    } catch (error) {
        console.error("Error en generarYGuardarCorteMensual:", error);
        res.status(500).json({ error: "Error interno al procesar y actualizar el corte en la BD." });
    }
};