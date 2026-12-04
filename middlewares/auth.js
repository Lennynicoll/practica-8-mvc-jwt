const jwt = require('jsonwebtoken')

// Middleware que protege las rutas: solo deja pasar peticiones con un token JWT válido
const verificarToken = (req, res, next) => {
    // El token viaja en el encabezado: Authorization: Bearer TU_TOKEN
    const encabezado = req.headers.authorization

    // Si no existe el encabezado o no empieza con 'Bearer ', falta el token
    if (!encabezado || !encabezado.startsWith('Bearer ')) {
        return res.status(401).json({ mensaje: 'Falta el token de autenticacion' })
    }

    // Se quita la palabra 'Bearer ' para quedarse solo con el token
    const token = encabezado.split(' ')[1]

    if (!token) {
        return res.status(401).json({ mensaje: 'Falta el token de autenticacion' })
    }

    try {
        // Verifica la firma y la expiración del token con la clave secreta del .env
        const datos = jwt.verify(token, process.env.JWT_SECRET)

        // Se guardan los datos del token (el id del usuario) para usarlos después
        req.usuario = datos
        next() // continúa hacia el controlador
    } catch (error) {
        // El token fue alterado, está mal formado o ya expiró
        return res.status(401).json({ mensaje: 'Token invalido o expirado' })
    }
}

module.exports = verificarToken
