const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  'fashionflow_new',
  'Isai-huisa_SQLLogin_1',
  '1gmq2ixp9u',
  {
    host: 'fashionflow_new.mssql.somee.com',
    port: 1433,
    dialect: 'mssql',
    dialectModule: require('tedious'),
    dialectOptions: {
      options: {
        encrypt: true,
        trustServerCertificate: true
      }
    },
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

module.exports = { sequelize };
