import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import comunidadesRouter from './Routhers/Routers.comunidades.js'
import civilesRouter from './Routhers/Routhers.civiles.js'
import usuariosRouter from './Routhers/Routhers.usuarios.js'
import tarifasRouter from './Routhers/Routers.tarifas.js' 
import reciboRouther from './Routhers/Routhers.Recibo.js'
import authRouter from './Routhers/routher.auth.js'
import adeudosRouter from './Routhers/Routher.adeudos.js'
import respaldoRouther from './Routhers/Routers.respaldo_bd.js'
dotenv.config()
const app = express()

// middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }));
// rutas
app.use('/api/comunidades', comunidadesRouter)
app.use('/api/civiles', civilesRouter)
app.use('/api/usuarios', usuariosRouter)
app.use('/api/tarifas',tarifasRouter)
app.use('/api/recibo',reciboRouther)
app.use('/api/auth', authRouter)
app.use('/api/adeudos', adeudosRouter)
app.use('/api/respaldo', respaldoRouther)
app.get('/', (req, res) => {
  res.send('API de aguas funcionando correctamente ')
})

app.listen(3000, () => {
  console.log('Servidor corriendo en puerto 3000')
})

export default app;
