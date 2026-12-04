const Producto = require('../models/Producto')

// Responde según el tipo de error que lanzó Mongoose
const manejarError = (error, res) => {
    // El id no tiene un formato válido de MongoDB
    if (error.name === 'CastError' && error.path === '_id') {
        return res.status(400).json({ mensaje: 'Id no valido' })
    }
    // Falló alguna validación del schema (campo faltante, precio negativo, etc.)
    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ mensaje: 'Datos no validos: ' + error.message })
    }
    // Cualquier otro error inesperado
    console.error(error)
    res.status(500).json({ mensaje: 'Error interno del servidor' })
}

// Revisa que el cuerpo de la petición traiga los tres campos obligatorios
const faltanCampos = ({ nombre, descripcion, precio }) => {
    return !nombre || !descripcion || precio === undefined || precio === null || precio === ''
}

// GET /productos - Listar todos los productos
const listarProductos = async (req, res) => {
    try {
        const productos = await Producto.find()
        res.json(productos)
    } catch (error) {
        manejarError(error, res)
    }
}

// GET /productos/:id - Obtener un producto por id
const obtenerProducto = async (req, res) => {
    try {
        const producto = await Producto.findById(req.params.id)

        if (!producto) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json(producto)
    } catch (error) {
        res.status(400).json({ mensaje: 'Id no valido' })
    }
}

// POST /productos - Crear un producto (requiere token)
const crearProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio } = req.body

        // Validar que lleguen los tres campos obligatorios
        if (faltanCampos(req.body)) {
            return res.status(400).json({ mensaje: 'Los campos nombre, descripcion y precio son obligatorios' })
        }

        // MongoDB genera el _id automáticamente
        const nuevoProducto = await Producto.create({ nombre, descripcion, precio })
        res.status(201).json(nuevoProducto)
    } catch (error) {
        manejarError(error, res)
    }
}

// PUT /productos/:id - Actualizar un producto (requiere token)
const actualizarProducto = async (req, res) => {
    try {
        const { nombre, descripcion, precio } = req.body

        // Validar que lleguen los tres campos obligatorios
        if (faltanCampos(req.body)) {
            return res.status(400).json({ mensaje: 'Los campos nombre, descripcion y precio son obligatorios' })
        }

        // new: true devuelve el producto ya actualizado; runValidators aplica las reglas del schema
        const productoActualizado = await Producto.findByIdAndUpdate(
            req.params.id,
            { nombre, descripcion, precio },
            { new: true, runValidators: true }
        )

        if (!productoActualizado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.status(200).json(productoActualizado)
    } catch (error) {
        manejarError(error, res)
    }
}

// DELETE /productos/:id - Eliminar un producto (requiere token)
const eliminarProducto = async (req, res) => {
    try {
        const productoEliminado = await Producto.findByIdAndDelete(req.params.id)

        if (!productoEliminado) {
            return res.status(404).json({ mensaje: 'Producto no encontrado' })
        }

        res.json({
            mensaje: 'Producto eliminado',
            producto: productoEliminado
        })
    } catch (error) {
        manejarError(error, res)
    }
}

module.exports = {
    listarProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
}
