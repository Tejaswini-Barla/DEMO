const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Task = sequelize.define(
  "Task",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    title: {
      type: DataTypes.STRING(160),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM("Todo", "InProgress", "Done"),
      allowNull: false,
      defaultValue: "Todo"
    },
    priority: {
      type: DataTypes.ENUM("Low", "Medium", "High"),
      allowNull: false,
      defaultValue: "Medium"
    },
    dueDate: {
      type: DataTypes.DATEONLY,
      allowNull: true
    }
  },
  {
    tableName: "tasks",
    underscored: true
  }
);

module.exports = Task;
