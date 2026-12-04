const mongoose = require('mongoose')

// Schema del usuario: define los campos y sus validaciones
const usuarioSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    // El email es único: MongoDB no permite dos usuarios con el mismo correo
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Aquí se guarda la contraseña ya encriptada con bcrypt, nunca en texto plano
    password: { type: String, required: true }
})

module.exports = mongoose.model('Usuario', usuarioSchema)
