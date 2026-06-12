import express from 'express'
import cors from 'cors'

import comunidadesRouter from './Routhers/Controllers.comunidades.js'
import civilesRouter from './Routhers/Routhers.civiles.js'
import usuariosRouter from './Routhers/Routhers.usuarios.js'
const app = express()

// middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }));
// rutas
app.use('/api/comunidades', comunidadesRouter)
app.use('/api/civiles', civilesRouter)
app.use('/api/usuarios', usuariosRouter)
app.get('/', (req, res) => {
  res.send('API de aguas funcionando correctamente ')
})

app.listen(3000, () => {
  console.log('Servidor corriendo en puerto 3000')
})

export default app;
