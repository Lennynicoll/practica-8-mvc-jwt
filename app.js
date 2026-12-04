// Cargar las variables de entorno del archivo .env
require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')

const app = express()
const PORT = process.env.PORT || 3000

// Las variables obligatorias deben estar en el .env
if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) {
    console.error('Falta MONGODB_URI o JWT_SECRET en el archivo .env')
    process.exit(1)
}

// Interpretar el cuerpo de las peticiones como JSON
app.use(express.json())

// Montar las rutas: cada archivo de routes maneja un grupo de rutas
app.use('/productos', require('./routes/productoRoutes'))
app.use('/auth', require('./routes/authRoutes'))

// Si el JSON de la petición está mal escrito, responder 400 en formato JSON
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ mensaje: 'El cuerpo de la peticion no es un JSON valido' })
    }
    next(error)
})

// Conectar a MongoDB y, si la conexión es exitosa, levantar el servidor
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Conectado a MongoDB')
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`)
        })
    })
    .catch((error) => {
        console.error('Error al conectar a MongoDB:', error.message)
    })
