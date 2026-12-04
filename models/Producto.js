const mongoose = require('mongoose')

// Schema del producto: define los campos y sus validaciones
const productoSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, required: true, trim: true },
    precio: { type: Number, required: true, min: 0 } // obligatorio y no negativo
})

module.exports = mongoose.model('Producto', productoSchema)
