const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const ProjectMember = sequelize.define(
  "ProjectMember",
  {
    projectId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      primaryKey: true
    }
  },
  {
    tableName: "project_members",
    underscored: true,
    timestamps: true
  }
);

module.exports = ProjectMember;
