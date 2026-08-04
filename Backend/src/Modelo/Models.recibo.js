import db from '../conf/BD.js';

// 1. OBTENER DATOS EN BLANCO DEL CIUDADANO PARA EL RECIBO (POR CUENTA)
export const getHistorialRecibo = async(id_ciudadano)=>
    {
       try {
        const [rows] = await db.query(`
SELECT 
                rec.id_recibo,
                rec.numero_recibo,
                rec.fecha_pago,
                rec.mes_pagado,
                rec.anio,
                rec.contrato,
                rec.tipo_servicio,
                t.tipo_servicio AS nombre_servicio,
                rec.tomas_agua,
                rec.rezagos,
                rec.iva,
                rec.descuentos,
                rec.total,
                rec.importe_letra,
                rec.id_ciudadano,
                ciu.nombre,
                ciu.cuenta_no,
                rec.id_usuario,
                us.usuario,
                rec.fecha_registro
            FROM recibos rec 
            LEFT JOIN tarifas t ON rec.tipo_servicio = t.id_tarifa
            LEFT JOIN ciudadanos ciu ON rec.id_ciudadano = ciu.id_ciudadano
            LEFT JOIN usuarios us ON rec.id_usuario = us.id_usuario
            WHERE rec.id_ciudadano = ? 
            ORDER BY rec.id_recibo DESC;      
        `,[id_ciudadano]);
        
        return rows; 
    } catch (error) {
        console.error('Error al traer los datos del ciudadano para el recibo:', error);
        throw error;
    }  
}

export const getRecibos = async()=>
    {
       try {
        const [rows] = await db.query(`
SELECT 
rec.id_recibo,
rec.numero_recibo,
rec.fecha_pago,
rec.mes_pagado,
rec.anio,
rec.contrato,
rec.tipo_servicio,
t.tipo_servicio AS nombre_servicio,
rec.tomas_agua,
rec.rezagos,
rec.iva,
rec.descuentos,
rec.total,
rec.importe_letra,
rec.id_ciudadano,
ciu.nombre,
ciu.apellido_paterno,
ciu.apellido_materno,
ciu.id_comunidad,
com.nombre_comunidad,
ciu.id_domicilio,
doc.domicilio,
ciu.cuenta_no,
rec.id_usuario,
us.usuario,
rec.fecha_registro

FROM recibos rec 
INNER JOIN tarifas t  ON rec.tipo_servicio = t.tipo_servicio
INNER JOIN  ciudadanos ciu ON rec.id_ciudadano = ciu.id_ciudadano
INNER JOIN usuarios us ON rec.id_usuario = us.id_usuario
INNER JOIN comunidades com ON ciu.id_comunidad = com.id_comunidad
INNER JOIN cat_domicilios doc ON ciu.id_domicilio = doc.id_domicilio; `);
        
        return rows; 
    } catch (error) {
        console.error('Error al traer los datos del recibo:', error);
        throw error;
    }    
    }

export const getCorteDiario = async () => {
    try {
        const [rows] = await db.query(`
SELECT 
                rec.id_recibo,
                rec.numero_recibo,
                rec.fecha_pago,
                rec.mes_pagado,
                rec.anio,
                rec.contrato,
                rec.tipo_servicio,
                t.tipo_servicio AS nombre_servicio,
                rec.tomas_agua,
                rec.rezagos,
                rec.iva,
                rec.descuentos,
                rec.total,
                rec.importe_letra,
                rec.id_ciudadano,
                ciu.nombre,
                ciu.apellido_paterno,
                ciu.apellido_materno,
                ciu.id_comunidad,
                com.nombre_comunidad,
                ciu.id_domicilio,
                doc.domicilio,
                ciu.cuenta_no,
                rec.id_usuario,
                us.usuario,
                rec.fecha_registro
            FROM recibos rec 
            LEFT JOIN tarifas t ON rec.tipo_servicio = t.id_tarifa
            LEFT JOIN ciudadanos ciu ON rec.id_ciudadano = ciu.id_ciudadano
            LEFT JOIN usuarios us ON rec.id_usuario = us.id_usuario
            LEFT JOIN comunidades com ON ciu.id_comunidad = com.id_comunidad
            LEFT JOIN cat_domicilios doc ON ciu.id_domicilio = doc.id_domicilio
            ORDER BY rec.id_recibo DESC;
        `);
        
        return rows; 
    } catch (error) {
        console.error('Error al traer los datos del corte diario:', error);
        throw error;
    }    
};
// Función que permite acumular a las personas que pagan lo de un año actual (12 meses sin rezagos)
export const civilesConPagosAnualesActuales = async () => {
    try {
        const [rows] = await db.query(`
            SELECT 
                r.id_ciudadano,
                c.cuenta_no,
                c.nombre,
                c.apellido_paterno,
                c.apellido_materno,
                com.nombre_comunidad,
                c.id_domicilio,
                d.domicilio,
                r.tipo_servicio,
                t.tipo_servicio,
                SUM(r.total) AS totalAcumulado,
                SUM(r.descuentos) AS descuentoAcumulado,
                COUNT(DISTINCT r.mes_pagado) AS total_meses,
                MIN(r.mes_pagado) AS primer_mes,
                MAX(r.mes_pagado) AS ultimo_mes,
                MIN(r.anio) AS anio_inicio,
                MAX(r.anio) AS anio_fin
            FROM recibos r
            INNER JOIN ciudadanos c ON r.id_ciudadano = c.id_ciudadano
            LEFT JOIN comunidades com ON c.id_comunidad = com.id_comunidad
            LEFT JOIN cat_domicilios d ON c.id_domicilio = d.id_domicilio
            LEFT JOIN tarifas t ON c.tipo_servicio = t.id_tarifa
            WHERE 
                r.anio >= YEAR(CURRENT_DATE())             /* Del año actual en adelante */
                AND (r.rezagos IS NULL OR r.rezagos = 0)    /* Sin deudas ni rezagos atrasados */
            GROUP BY 
                r.id_ciudadano, 
                c.cuenta_no,
                c.nombre,
                c.apellido_paterno,
                c.apellido_materno,
                com.nombre_comunidad,
                c.id_domicilio,
                d.domicilio,
                r.tipo_servicio
            HAVING total_meses >= 12;                      /* Debe cubrir los 12 meses */
        `);

        return rows;
    } catch (error) {
        console.error('Error al traer los datos de pagos anuales en el modelo:', error);
        throw error;
    }
};

export const getResivo = async (cuenta) => {
    try {
        const [rows] = await db.query(`
            SELECT 
    ciu.id_ciudadano, 
    ciu.nombre,
    ciu.apellido_paterno,
    ciu.apellido_materno,
    ciu.cuenta_no, 
    ciu.tipo_servicio, 
    ciu.estado, 
    ciu.id_comunidad,
    com.nombre_comunidad,
    cat.domicilio AS domicilio,
    ta.monto,
    ta.tipo_servicio AS nombre_servicio 
FROM ciudadanos ciu
INNER JOIN comunidades com ON ciu.id_comunidad = com.id_comunidad 
LEFT JOIN cat_domicilios cat ON ciu.id_domicilio = cat.id_domicilio
LEFT JOIN tarifas ta ON ciu.tipo_servicio = ta.id_tarifa  -- 🎯 AQUÍ EL CAMBIO: Relacionar con id_tarifa
WHERE ciu.cuenta_no = ?;
        `, [cuenta]);
        
        return rows; 
    } catch (error) {
        console.error('Error al traer los datos del ciudadano para el recibo:', error);
        throw error;
    }
};

// funcion que permite todos lo recivos anuales que se han generado y guardado en la base de datos
export const getRecibosAnuales = async (cuenta_no) => 
    {
        try
        {
            const[rows] = await db.query(`
SELECT 
    ciu.cuenta_no,
    ciu.nombre,
    ciu.apellido_paterno,
    ciu.apellido_materno,
    catD.domicilio,
    com.nombre_comunidad AS comunidad,
    r.anio,
    -- 🔹 Junta TODOS los meses que el ciudadano pagó en ese año (ej: "ENERO, FEBRERO, MARZO, ABRIL")
    GROUP_CONCAT(r.mes_pagado ORDER BY r.id_recibo SEPARATOR ', ') AS meses_pagados,
    -- 🔹 Cuenta cuántos meses pagó en total
    COUNT(r.id_recibo) AS total_meses_pagados,
    t.tipo_servicio AS nombre_tipo_servicio,
    SUM(r.rezagos) AS total_rezagos,
    SUM(r.recargos) AS total_recargos,
    SUM(r.iva) AS total_iva,
    SUM(r.descuentos) AS total_descuentos,
    -- 🔹 Suma todo el dinero que dio el ciudadano en ese año
    SUM(r.total) AS total_anual_pagado
FROM recibos r
INNER JOIN ciudadanos ciu ON r.id_ciudadano = ciu.id_ciudadano
LEFT JOIN tarifas t ON ciu.tipo_servicio = t.id_tarifa
LEFT JOIN comunidades com ON ciu.id_comunidad = com.id_comunidad
LEFT JOIN cat_domicilios catD ON ciu.id_domicilio = catD.id_domicilio
WHERE ciu.cuenta_no = ?  
GROUP BY ciu.id_ciudadano, r.anio;`, [cuenta_no]);
return rows;
        }
        catch(error)
        {
            console.error('Error al traer los recibos anuales del ciudadano:', error);
            throw error;
        }
    }
// 2. INSERTAR EL RECIBO GENERADO INDIVIDUALMENTE EN LA BASE DE DATOS
export const crearReciboEnBD = async (datos) => {
    try {
        const maxRows = await db.query('SELECT MAX(numero_recibo) AS maximo FROM recibos');
        const filas = maxRows[0];
        const siguienteNumero = (filas[0] && filas[0].maximo ? filas[0].maximo : 0) + 1;
        const fechaPago = datos.fecha_pago ? new Date(datos.fecha_pago) : new Date();
        const idCiudadano = parseInt(datos.id_ciudadano) || null;

        let idUsuario = parseInt(datos.id_usuario);
        if (isNaN(idUsuario) || !idUsuario) {
            idUsuario = 1; 
        }

        const [result] = await db.query(`
            INSERT INTO recibos (
                id_recibo, 
                numero_recibo, 
                fecha_pago, 
                mes_pagado, 
                anio, 
                contrato, 
                tipo_servicio, 
                tomas_agua, 
                rezagos, 
                recargos, 
                iva, 
                descuentos, 
                total, 
                importe_letra, 
                id_ciudadano, 
                id_usuario, 
                fecha_registro
            ) VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `, [
            siguienteNumero,                
            fechaPago,                      
            datos.mes_pagado,               
            datos.anio || new Date().getFullYear(), 
            datos.contrato || 0,                 
            parseInt(datos.tipo_servicio || 1), 
            parseFloat(datos.tomas_agua || 0),  
            parseFloat(datos.rezagos || 0),    
            parseFloat(datos.recargos || 0),    
            parseFloat(datos.iva || 0),         
            parseFloat(datos.descuentos || 0),  
            parseFloat(datos.total || 0),      
            datos.importe_letra || null,    
            idCiudadano,   
            idUsuario
        ]);
        
        return { insertId: result.insertId, numero_recibo: siguienteNumero };
    } catch (error) {
        console.error('Error al insertar el registro en la tabla recibos:', error);
        throw error;
    }
};

// Funcion que permite validar si ya existe un recibo para el mismo mes y año, para evitar duplicados 
export const existeReciboBD = async (idCiudadano, mesPagado, anio) => {
    try {
        const [rows] = await db.query(`
            SELECT id_recibo 
            FROM recibos 
            WHERE id_ciudadano = ? 
              AND UPPER(mes_pagado) = UPPER(?) 
              AND anio = ?
            LIMIT 1
        `, [
            parseInt(idCiudadano), 
            String(mesPagado).toUpperCase(), 
            parseInt(anio || new Date().getFullYear())
        ]);

        // Retorna TRUE si encontró al menos un registro, FALSE si no
        return rows.length > 0;
    } catch (error) {
        console.error('Error al verificar existencia de recibo en BD:', error);
        throw error;
    }
};

/// NUEVA FUNCIÓN: INSERTAR RECIBO DE REZAGADO Y LIQUIDAR SU ADEUDO
export const crearReciboDeRezagoEnBD = async (datos) => {
    try {
        const fechaPago = datos.fecha_pago ? new Date(datos.fecha_pago) : new Date();
        const idCiudadano = parseInt(datos.id_ciudadano) || null;

        let idUsuario = parseInt(datos.id_usuario);
        if (isNaN(idUsuario) || !idUsuario) {
            idUsuario = 1; 
        }

        // 1. Obtener la lista de meses a procesar
        let listaMeses = [];
        if (Array.isArray(datos.meses) && datos.meses.length > 0) {
            listaMeses = datos.meses;
        } else if (typeof datos.mes_pagado === 'string' && datos.mes_pagado.includes(',')) {
            listaMeses = datos.mes_pagado.split(',').map(m => m.trim());
        } else {
            listaMeses = [datos.mes_pagado || 'JULIO'];
        }

        // 2. Obtener los IDs de adeudos a liquidar y asegurar que sean números enteros
        let idsAdeudos = [];
        if (Array.isArray(datos.ids_adeudos) && datos.ids_adeudos.length > 0) {
            idsAdeudos = datos.ids_adeudos.map(id => parseInt(id));
        } else if (datos.id_adeudo) {
            idsAdeudos = [parseInt(datos.id_adeudo)];
        }

        // 3. Calcular el monto unitario por mes ($300 / 5 meses = $60)
        const totalGlobal = parseFloat(datos.total || 0);
        const montoPorMes = datos.total_por_mes 
            ? parseFloat(datos.total_por_mes) 
            : (totalGlobal / (listaMeses.length || 1));

        let ultimoInsertId = null;
        let ultimoNumeroRecibo = 0;

        // 4. ITERAR E INSERTAR UN RECIBO INDIVIDUAL POR CADA MES
        for (let i = 0; i < listaMeses.length; i++) {
            const mesActual = listaMeses[i].toUpperCase().trim();

            // Consultar el folio consecutivo más alto para no repetir número de recibo
            const [rowsMax] = await db.query('SELECT MAX(numero_recibo) AS maximo FROM recibos');
            const siguienteNumero = (rowsMax[0] && rowsMax[0].maximo ? rowsMax[0].maximo : 0) + 1;

            const [result] = await db.query(`
                INSERT INTO recibos (
                    id_recibo, numero_recibo, fecha_pago, mes_pagado, anio, 
                    contrato, tipo_servicio, tomas_agua, rezagos, recargos, 
                    iva, descuentos, total, importe_letra, id_ciudadano, 
                    id_usuario, fecha_registro
                ) VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
            `, [
                siguienteNumero, 
                fechaPago, 
                mesActual, 
                datos.anio || new Date().getFullYear(), 
                datos.contrato || 0,                 
                parseInt(datos.tipo_servicio || 1), 
                parseFloat(datos.tomas_agua || 0),  
                parseFloat(datos.rezagos || 0), 
                parseFloat(datos.recargos || 0),    
                parseFloat(datos.iva || 0), 
                parseFloat(datos.descuentos || 0),  
                montoPorMes, 
                datos.importe_letra || null,    
                idCiudadano, 
                idUsuario
            ]);

            ultimoInsertId = result.insertId;
            ultimoNumeroRecibo = siguienteNumero;
        }

        // 5. LIQUIDAR/ELIMINAR TODOS LOS ADEUDOS PROCESADOS
        if (idsAdeudos.length > 0) {
            console.log(`[Base de Datos] Liquidando adeudos históricos Nos: ${idsAdeudos.join(', ')}`);
            
            await db.query(`
                UPDATE adeudos 
                SET estado = 'Pagado' 
                WHERE id_adeudo IN (?)
            `, [idsAdeudos]);
        }
        
        return { insertId: ultimoInsertId, numero_recibo: ultimoNumeroRecibo };

    } catch (error) {
        console.error('Error crítico en la función crearReciboDeRezagoEnBD:', error);
        throw error;
    }
};
//Funcion para traer los recibos del civil que ya fue pagado y guardado, usando su ID único
export const obtenerReciboPorId = async (id_recibo) => {
    try {
        const [rows] = await db.query(`
           SELECT 
    rec.id_recibo, 
    rec.numero_recibo, 
    rec.fecha_pago, 
    rec.mes_pagado, 
    rec.anio, 
    rec.contrato, 
    rec.tipo_servicio,
    t.tipo_servicio AS nombre_servicio, 
    t.monto, 
    rec.tomas_agua, 
    rec.rezagos, 
    rec.iva, 
    rec.descuentos, 
    rec.total, 
    rec.importe_letra,
    rec.id_ciudadano, 
    ciu.nombre, 
    ciu.apellido_paterno, 
    ciu.apellido_materno, 
    ciu.id_domicilio, 
    d.domicilio, 
    com.nombre_comunidad,
    ciu.cuenta_no, 
    rec.id_usuario, 
    us.usuario, 
    rec.fecha_registro 
FROM recibos rec 
LEFT JOIN ciudadanos ciu ON rec.id_ciudadano = ciu.id_ciudadano
LEFT JOIN comunidades com ON ciu.id_comunidad = com.id_comunidad
LEFT JOIN tarifas t ON rec.tipo_servicio = t.id_tarifa OR rec.tipo_servicio = t.tipo_servicio
LEFT JOIN usuarios us ON rec.id_usuario = us.id_usuario 
LEFT JOIN cat_domicilios d ON ciu.id_domicilio = d.id_domicilio
WHERE rec.id_recibo = ?;
        `, [id_recibo]);

        return rows[0]; 
    } catch (error) {
        console.error('Error en modelo obtenerReciboPorId:', error);
        throw error;
    }
};
//funcion para hacer que en caso el civil no haya pagado se vaya a rezagados
export const crearAdeudoAutomaticoBD = async (mes, anio, monto, id_ciudadano) => {
    try {
        const [result] = await db.query(`
            INSERT INTO adeudos (
                mes, anio, monto, estado, id_ciudadano
            ) VALUES (?, ?, ?, 'Pendiente', ?)
        `, [mes, anio, monto, id_ciudadano]);
        return result;
    } catch (error) {
        console.error('Error al insertar adeudo automático:', error);
        throw error;
    }
};

// AGREGAR AL FINAL DE TU ARCHIVO DE MODELOS
export const verificarYAcumularAdeudoBD = async (id_ciudadano, mes, anio, nuevoMonto) => {
    try {
        const [rows] = await db.query(`
            SELECT id_adeudo, monto FROM adeudos 
            WHERE id_ciudadano = ? AND mes = ? AND anio = ? AND estado != 'Pagado'
        `, [id_ciudadano, mes, anio]);

        if (rows.length > 0) {
            const idAdeudo = rows[0].id_adeudo;
            const montoAnterior = parseFloat(rows[0].monto || 0);
            const montoAcumuladoFinal = montoAnterior + parseFloat(nuevoMonto);

            await db.query(`
                UPDATE adeudos 
                SET monto = ? 
                WHERE id_adeudo = ?
            `, [montoAcumuladoFinal, idAdeudo]);

            return { yaExistia: true };
        }

        return { yaExistia: false };
    } catch (error) {
        console.error('Error en verificarYAcumularAdeudoBD:', error);
        throw error;
    }
};


// Funciion que permite hacer el corte que se reacudo por comunidad

export const queryCorteMensualAutomatico = async ( mes, anio) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                c.id_comunidad AS id,
                c.nombre_comunidad AS nombre_comunidad,
                IFNULL(SUM(CAST(r.total AS DECIMAL(10,2))), 0.00) AS total_recaudado,
                COUNT(DISTINCT r.id_ciudadano) AS usuarios_que_pagaron,
                (SELECT COUNT(*) FROM ciudadanos WHERE id_comunidad = c.id_comunidad) AS total_ciudadanos,
                DATE_FORMAT(NOW(), '%Y-%m-%d') AS fecha_corte
            FROM comunidades c
            LEFT JOIN ciudadanos ci ON c.id_comunidad = ci.id_comunidad
            LEFT JOIN recibos r ON ci.id_ciudadano = r.id_ciudadano 
                AND MONTH(r.fecha_pago) = ? 
                AND YEAR(r.fecha_pago) = ?
            GROUP BY c.id_comunidad, c.nombre_comunidad
            ORDER BY total_recaudado DESC
        `, [mes, anio]);

        return rows;
    } catch (error) {
        console.error('Error en queryCorteMensualAutomatico:', error);
        throw error;
    }
};

// 2. Inserta o ACTUALIZA la tabla 'corte_pagos' con lo nuevo que le va entrando
export const queryGuardarOActualizarCorteBD = async ( id_comunidad, monto_total, usuarios_pagados, mes, anio) => {
    try {
        // Buscamos si ya existe el registro de esta comunidad en el mes/año actual
        const [existe] = await db.query(`
            SELECT id_pago 
            FROM corte_pagos 
            WHERE id_comunidad = ? AND MONTH(fecha_corte) = ? AND YEAR(fecha_corte) = ?
            LIMIT 1
        `, [id_comunidad, mes, anio]);

        if (existe.length > 0) {
            // 🔄 SI YA EXISTE: Le actualizamos el monto total acumulado y los usuarios
            await db.query(`
                UPDATE corte_pagos 
                SET monto_total = ?, 
                    usuarios_pagados = ?, 
                    fecha_corte = NOW()
                WHERE id_pago = ?
            `, [monto_total, usuarios_pagados, existe[0].id_pago]);
        } else {
            // 🆕 SI NO EXISTE: Creamos el registro del mes desde cero
            await db.query(`
                INSERT INTO corte_pagos (id_comunidad, monto_total, usuarios_pagados, fecha_corte) 
                VALUES (?, ?, ?, NOW())
            `, [id_comunidad, monto_total, usuarios_pagados]);
        }
    } catch (error) {
        console.error('Error en queryGuardarOActualizarCorteBD:', error);
        throw error;
    }
};

// Función que permite insertar recibos anuales o consolidados (varios meses de un mismo año)
export const crearReciboAnual = async (datos) => {
    try {
        // 1. Obtener el número de recibo consecutivo
        const [maxRows] = await db.query('SELECT MAX(numero_recibo) AS maximo FROM recibos_anuales');
        const siguienteNumero = (maxRows[0] && maxRows[0].maximo ? maxRows[0].maximo : 0) + 1;

        // 2. Formatear fechas e IDs
        const fechaPago = datos.fecha_pago ? new Date(datos.fecha_pago) : new Date();
        const idCiudadano = parseInt(datos.id_ciudadano) || null;

        let idUsuario = parseInt(datos.id_usuario);
        if (isNaN(idUsuario) || !idUsuario) {
            idUsuario = 1; // Usuario por defecto si no viene en el payload
        }

        // 3. Convertir meses a cadena de texto si vienen como arreglo/Array
        let mesesTexto = datos.meses_pagados || datos.mes_pagado || '';
        if (Array.isArray(mesesTexto)) {
            mesesTexto = mesesTexto.join(', '); // Convertimos ['Ene', 'Feb'] -> "Ene, Feb"
        }

        // 4. Inserción en la tabla recibos_anuales
        const [result] = await db.query(`
            INSERT INTO recibos_anuales (
                numero_recibo, 
                fecha_pago, 
                meses_pagados, 
                anio, 
                contrato, 
                tipo_servicio, 
                tomas_agua, 
                rezagos, 
                recargos, 
                iva, 
                descuentos, 
                total, 
                importe_letra, 
                id_ciudadano, 
                id_usuario, 
                fecha_registro
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `, [
            siguienteNumero,                
            fechaPago,                      
            mesesTexto,               
            datos.anio || new Date().getFullYear(), 
            parseFloat(datos.contrato || 0),                 
            parseInt(datos.tipo_servicio || 1), 
            parseFloat(datos.tomas_agua || 1),  
            parseFloat(datos.rezagos || 0),    
            parseFloat(datos.recargos || 0),    
            parseFloat(datos.iva || 0),         
            parseFloat(datos.descuentos || 0),  
            parseFloat(datos.total || 0),      
            datos.importe_letra || null,    
            idCiudadano,   
            idUsuario
        ]);
        
        return { 
            insertId: result.insertId, 
            numero_recibo: siguienteNumero 
        };

    } catch (error) {
        console.error('Error al insertar el registro en la tabla recibos_anuales:', error);
        throw error;
    }
};


// Función para obtener los recibos anuales de un ciudadano específico
export const obtenerRecibosAnualesPorCiudadano = async (idCiudadano) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                id_recibo_anual,
                numero_recibo,
                fecha_pago,
                meses_pagados,
                anio,
                contrato,
                tipo_servicio,
                tomas_agua,
                rezagos,
                recargos,
                iva,
                descuentos,
                total,
                importe_letra,
                id_ciudadano,
                id_usuario,
                fecha_registro
            FROM recibos_anuales 
            WHERE id_ciudadano = ? 
            ORDER BY fecha_registro DESC
        `, [idCiudadano]);

        return rows;
    } catch (error) {
        console.error('Error al consultar recibos anuales por ciudadano:', error);
        throw error;
    }
};

// 🔹 Obtener un solo recibo anual por su ID (para abrirlo e imprimirlo)
export const obtenerReciboAnualPorId = async (idReciboAnual) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM recibos_anuales 
            WHERE id_recibo_anual = ?
        `, [idReciboAnual]);

        return rows[0] || null;
    } catch (error) {
        console.error('Error al consultar el recibo anual por ID:', error);
        throw error;
    }
};
