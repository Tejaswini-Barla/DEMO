const { Sequelize } = require("sequelize");

const databaseName =
  process.env.DATABASE_NAME || process.env.MYSQLDATABASE || process.env.DB_NAME;
const databaseUser =
  process.env.DATABASE_USER || process.env.MYSQLUSER || process.env.DB_USER;
const databasePassword =
  process.env.DATABASE_PASSWORD || process.env.MYSQLPASSWORD || process.env.DB_PASSWORD;
const databaseHost =
  process.env.DATABASE_HOST || process.env.MYSQLHOST || process.env.DB_HOST;
const databasePort =
  process.env.DATABASE_PORT || process.env.MYSQLPORT || process.env.DB_PORT || 3306;

const sequelize = new Sequelize(
  databaseName,
  databaseUser,
  databasePassword,
  {
    host: databaseHost,
    port: databasePort,
    dialect: "mysql",
    logging: false,
    timezone: "+05:30"
  }
);

module.exports = sequelize;
