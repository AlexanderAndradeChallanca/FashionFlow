const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Producto = sequelize.define('Producto', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true
  },
  nombre: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  categoria: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  talla: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  stockActual: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0
  },
  stockMinimo: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 5
  },
  precioCompra: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  precioVenta: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  urlImagen: {
    type: DataTypes.STRING(500),
    allowNull: true,
    defaultValue: null
  }
}, {
  tableName: 'Productos',
  timestamps: true
});

module.exports = Producto;
