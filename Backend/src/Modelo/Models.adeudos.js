import db from '../conf/BD.js'

//funcion que permite traer todos los datos de adeudos

export const getAdeudos = async()=>
    {
        try
        {
            const [rows] = await db.query(`
              SELECT 
    a.id_adeudo,
    a.mes AS mes_adeudo,
    a.anio AS anio_adeudo,
    a.monto AS monto_debe,
    a.estado,
    c.nombre,
    c.apellido_paterno,
    c.apellido_materno,
    c.cuenta_no,
    c.id_domicilio,
    rec.iva,
    MAX(rec.tomas_agua) AS tomas_agua, -- O usar SUM() según tu lógica
    dm.domicilio,
    com.nombre_comunidad AS comunidad,
    s.tipo_servicio AS tipo_servicio
FROM adeudos a
INNER JOIN ciudadanos c ON a.id_ciudadano = c.id_ciudadano
LEFT JOIN recibos rec ON c.id_ciudadano = rec.id_ciudadano
LEFT JOIN comunidades com ON c.id_comunidad = com.id_comunidad
LEFT JOIN tarifas s ON c.tipo_servicio = s.tipo_servicio
LEFT JOIN cat_domicilios dm ON c.id_domicilio = dm.id_domicilio
WHERE a.estado != 'pagado'
GROUP BY a.id_adeudo, c.id_ciudadano, dm.id_domicilio, com.id_comunidad, s.tipo_servicio -- Agrupa por las llaves primarias necesarias
ORDER BY a.anio DESC, a.mes DESC;
                `)
                return rows
        }
        catch(error)
        {

            console.error('Error en el modelo obtenerTodosLosRezagadosBD:', error);
            throw error;
            
        }
    }