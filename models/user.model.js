module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define("users", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    name: {
      type: DataTypes.STRING,
    },

    email: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },

    phone_number: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    role: {
      type: DataTypes.ENUM("admin", "supplier", "tradesman", "customer"),
      defaultValue: "customer",
    },

    profile_image: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    login_failed_attempts: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    status: {
      type: DataTypes.ENUM("active", "blocked"),
      defaultValue: "active",
    },

    reset_otp: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    reset_otp_expires: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  });

  User.associate = (models) => {
    User.hasOne(models.TradesmanProfile, {
      foreignKey: "user_id",
      as: "tradesmanProfile",
    });
  };

  return User;
};
