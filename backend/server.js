const express = require('express');
const cors = require('cors');
const { sequelize } = require('./config/database');
const Producto = require('./models/Producto');
const Venta = require('./models/Venta');
const productosRouter = require('./routes/productos');
const iaRouter = require('./routes/ia');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/productos', productosRouter);
app.use('/api/ia', iaRouter);

app.get('/api/estadisticas', async (req, res) => {
  try {
    const totalProductos = await Producto.count();
    const stockBajo = await Producto.count({
      where: sequelize.where(
        sequelize.col('stockActual'),
        '<=',
        sequelize.col('stockMinimo')
      )
    });
    const productos = await Producto.findAll();
    const ganancias = productos.reduce(
      (sum, p) => sum + (parseFloat(p.precioVenta) - parseFloat(p.precioCompra)) * p.stockActual,
      0
    );
    res.json({ totalProductos, stockBajo, ganancias });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function seedProductos() {
  const count = await Producto.count();
  if (count === 0) {
    await Producto.bulkCreate([
      {
        codigo: 'CAS-001',
        nombre: 'Casaca Urbana Premium',
        categoria: 'Casacas',
        talla: 'M',
        stockActual: 25,
        stockMinimo: 5,
        precioCompra: 45.00,
        precioVenta: 89.90,
        urlImagen: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400'
      },
      {
        codigo: 'POL-001',
        nombre: 'Polo Algodón Slim Fit',
        categoria: 'Polos',
        talla: 'L',
        stockActual: 40,
        stockMinimo: 10,
        precioCompra: 18.00,
        precioVenta: 39.90,
        urlImagen: 'https://images.unsplash.com/photo-1598033129183-c4f50c736c10?w=400'
      },
      {
        codigo: 'PAN-001',
        nombre: 'Pantalón Jean Clásico',
        categoria: 'Pantalones',
        talla: '32',
        stockActual: 15,
        stockMinimo: 5,
        precioCompra: 35.00,
        precioVenta: 69.90,
        urlImagen: 'https://images.unsplash.com/photo-1542272454315-aea01e2f132e?w=400'
      }
    ]);
    console.log('>>> SEMILLERO: 3 productos de ejemplo insertados correctamente.');
  }
}

async function start() {
  try {
    await sequelize.authenticate();
    console.log('>>> Conexión exitosa a SQL Server (Somee).');
    await sequelize.sync({ alter: true });
    console.log('>>> Modelos sincronizados correctamente.');
    await seedProductos();
    app.listen(PORT, () => {
      console.log(`>>> Servidor FashionFlow corriendo en http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('>>> Error al conectar con la base de datos:', err.message);
    console.error(err);
    process.exit(1);
  }
}

start();
