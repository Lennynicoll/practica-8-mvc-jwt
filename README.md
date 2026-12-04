# Práctica 8 - API de productos con MVC y autenticación JWT

API REST de productos hecha con Node.js, Express y Mongoose. El proyecto sigue la arquitectura MVC y tiene registro e inicio de sesión de usuarios. Las rutas que modifican productos requieren un token JWT.

## Requisitos

- Node.js
- Una base de datos MongoDB (MongoDB Atlas o MongoDB Community)

## Cómo ejecutar

1. Instalar las dependencias:

```bash
npm install
```

2. Crear un archivo `.env` en la raíz del proyecto con estas variables:

```
MONGODB_URI=tu_cadena_de_conexion_de_mongodb/tienda
PORT=3000
JWT_SECRET=una_clave_larga_y_dificil_de_adivinar
```

3. Iniciar el servidor:

```bash
npm run dev
```

El servidor corre en http://localhost:3000 y en la terminal debe aparecer "Conectado a MongoDB".

> El archivo `.env` contiene la contraseña de la base de datos y la clave del token, por eso no se sube a GitHub.

## Estructura (MVC)

```
├── app.js                       Configura Express, conecta a MongoDB y monta las rutas
├── models/
│   ├── Producto.js              Schema de producto
│   └── Usuario.js               Schema de usuario
├── controllers/
│   ├── productoController.js    Lógica de las operaciones de productos
│   └── authController.js        Lógica de registro y login
├── routes/
│   ├── productoRoutes.js        Rutas de /productos
│   └── authRoutes.js            Rutas de /auth
└── middlewares/
    └── auth.js                  Verifica el token JWT
```

## Endpoints

| Método | Ruta              | Acción                          | Acceso         |
|--------|-------------------|---------------------------------|----------------|
| POST   | /auth/registro    | Registrar un usuario            | Público        |
| POST   | /auth/login       | Iniciar sesión y recibir token  | Público        |
| GET    | /productos        | Listar todos los productos      | Público        |
| GET    | /productos/:id    | Obtener un producto por id      | Público        |
| POST   | /productos        | Crear un producto               | Requiere token |
| PUT    | /productos/:id    | Actualizar un producto          | Requiere token |
| DELETE | /productos/:id    | Eliminar un producto            | Requiere token |

## Cómo usar el token

1. Registrar un usuario con `POST /auth/registro` (nombre, email y password).
2. Iniciar sesión con `POST /auth/login` (email y password). La respuesta incluye el token, que expira en 1 hora.
3. En las rutas protegidas, enviar el encabezado:

```
Authorization: Bearer TU_TOKEN
```

## Códigos de respuesta

| Caso                                              | Código |
|---------------------------------------------------|--------|
| Usuario registrado                                | 201    |
| Falta un campo en registro o login                | 400    |
| Email ya registrado                               | 409    |
| Login correcto                                    | 200    |
| Credenciales incorrectas                          | 401    |
| Falta el token, o es inválido o expiró            | 401    |
| Producto no encontrado                            | 404    |
