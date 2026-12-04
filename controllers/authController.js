const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const Usuario = require('../models/Usuario')

// Devuelve los datos públicos del usuario, sin la contraseña (ni encriptada)
const datosPublicos = (usuario) => ({
    _id: usuario._id,
    nombre: usuario.nombre,
    email: usuario.email
})

// Revisa que el valor sea un texto con contenido
const esTexto = (valor) => typeof valor === 'string' && valor.trim() !== ''

// POST /auth/registro - Registrar un usuario nuevo
const registro = async (req, res) => {
    try {
        const { nombre, email, password } = req.body

        // Validar que lleguen los tres campos obligatorios
        if (!esTexto(nombre) || !esTexto(email) || !esTexto(password)) {
            return res.status(400).json({ mensaje: 'Los campos nombre, email y password son obligatorios' })
        }

        // Si ya existe un usuario con ese email, responder 409 (conflicto)
        const correo = email.trim().toLowerCase()
        const existente = await Usuario.findOne({ email: correo })
        if (existente) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }

        // Encriptar la contraseña antes de guardarla (10 es el nivel de seguridad del hash)
        const passwordEncriptada = await bcrypt.hash(password, 10)

        const nuevoUsuario = await Usuario.create({
            nombre,
            email: correo,
            password: passwordEncriptada
        })

        res.status(201).json({
            mensaje: 'Usuario registrado',
            usuario: datosPublicos(nuevoUsuario)
        })
    } catch (error) {
        // Código 11000 de MongoDB: email duplicado (por si dos registros llegan al mismo tiempo)
        if (error.code === 11000) {
            return res.status(409).json({ mensaje: 'Ya existe un usuario con ese email' })
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ mensaje: 'Datos no validos: ' + error.message })
        }
        console.error(error)
        res.status(500).json({ mensaje: 'Error interno del servidor' })
    }
}

// POST /auth/login - Iniciar sesión y recibir el token
const login = async (req, res) => {
    try {
        const { email, password } = req.body

        // Validar que lleguen email y password
        if (!esTexto(email) || !esTexto(password)) {
            return res.status(400).json({ mensaje: 'Los campos email y password son obligatorios' })
        }

        // Buscar el usuario por su email
        const usuario = await Usuario.findOne({ email: email.trim().toLowerCase() })

        // Comparar la contraseña escrita con la encriptada que está guardada
        const passwordCorrecta = usuario ? await bcrypt.compare(password, usuario.password) : false

        // Mismo mensaje si el email no existe o la contraseña es incorrecta,
        // para no revelar si el correo está registrado
        if (!usuario || !passwordCorrecta) {
            return res.status(401).json({ mensaje: 'Credenciales invalidas' })
        }

        // Crear el token con el id del usuario, firmado con la clave del .env y que expira en 1 hora
        const token = jwt.sign(
            { id: usuario._id },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        )

        res.status(200).json({
            mensaje: 'Login exitoso',
            token,
            usuario: datosPublicos(usuario)
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ mensaje: 'Error interno del servidor' })
    }
}

module.exports = { registro, login }
