const mongoose = require('mongoose');
mongoose.connect('mongodb://Tecnolucho:LuchoDev2026!@ac-9yttol4-shard-00-00.dnqcjc7.mongodb.net:27017,ac-9yttol4-shard-00-01.dnqcjc7.mongodb.net:27017,ac-9yttol4-shard-00-02.dnqcjc7.mongodb.net:27017/?ssl=true&replicaSet=atlas-j821ow-shard-0&authSource=admin&appName=Cluster0')
  .then(() => console.log("🔥 Conectado a MongoDB"))
  .catch(err => console.log("Error:", err));

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const verificarToken = (req, res, next) => {
const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(403).json({ mensaje: 'Token requerido' });
  }

  const token = authHeader.split(' ')[1]; // 👈 CLAVE

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido' });
  }
};
const app = express();
app.use(cors());
app.use(express.json());
const SECRET = "secreto123"; // luego lo cambiamos por algo seguro
const PORT = 3000;

// Modelo de usuario
const admin = {
  email: "admin@admin.com",
  password: bcrypt.hashSync("123456", 10)
};

// Modelo de producto
const Producto = mongoose.model('Producto', {
  nombre: String,
  precio: Number,
  imagen: String,
  descripcion: String
});

// Ruta para agregar un producto a MongoDB
app.get('/agregar', async (req, res) => {
  await Producto.create({
    nombre: "Teclado gamer",
    precio: 120000,
    imagen: "https://cdn-icons-png.flaticon.com/512/1041/1041916.png",
    descripcion: "Teclado mecánico RGB"
  });

  res.send("Producto guardado");
});

app.post('/productos', verificarToken, async (req, res) => {
  try {
    const nuevoProducto = await Producto.create(req.body);
    res.json(nuevoProducto);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Ruta para borrar todos los productos de MongoDB
app.get('/borrar', async (req, res) => {
  await Producto.deleteMany({});
  res.send("Productos eliminados");
});

// Ruta para obtener productos desde MongoDB
app.get('/productos', async (req, res) => {
  const productos = await Producto.find();
  res.json(productos);
});

// Ruta para borrar un producto específico de MongoDB
app.delete('/productos/:id', verificarToken, async (req, res) => {
  try {
    await Producto.findByIdAndDelete(req.params.id);
    res.json({ mensaje: "Producto eliminado" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Ruta para actualizar un producto específico de MongoDB

app.put('/productos/:id', verificarToken, async (req, res) => {
  try {
    const actualizado = await Producto.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(actualizado);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Ruta para iniciar sesión
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (email !== admin.email) {
    return res.status(401).json({ error: "Usuario no existe" });
  }

  const valido = await bcrypt.compare(password, admin.password);

  if (!valido) {
    return res.status(401).json({ error: "Contraseña incorrecta" });
  }

  const token = jwt.sign({ email }, SECRET, { expiresIn: '2h' });

  res.json({ token });
});

// Encender servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

