const express = require('express');
const router = express.Router();
const Producto = require('../models/Producto');
const Venta = require('../models/Venta');

const IMG_DEFAULT = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400';

router.get('/', async (req, res) => {
  try {
    const productos = await Producto.findAll({ order: [['createdAt', 'DESC']] });
    res.json(productos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.urlImagen || data.urlImagen.trim() === '') {
      data.urlImagen = IMG_DEFAULT;
    }
    const producto = await Producto.create(data);
    res.status(201).json(producto);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });

    const data = { ...req.body };
    if (data.urlImagen !== undefined && data.urlImagen.trim() === '') {
      data.urlImagen = IMG_DEFAULT;
    }
    await producto.update(data);
    res.json(producto);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });
    await Venta.destroy({ where: { productoId: req.params.id } });
    await producto.destroy();
    res.json({ mensaje: 'Producto eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/vender', async (req, res) => {
  try {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });

    const cantidad = req.body.cantidad || 1;
    if (producto.stockActual < cantidad) {
      return res.status(400).json({ error: 'Stock insuficiente para realizar la venta' });
    }

    const total = parseFloat(producto.precioVenta) * cantidad;
    await Venta.create({
      productoId: producto.id,
      cantidad,
      precioUnitario: producto.precioVenta,
      total
    });

    producto.stockActual -= cantidad;
    await producto.save();

    res.json({ mensaje: `Venta registrada: ${cantidad} unidad(es) de ${producto.nombre}`, producto });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
