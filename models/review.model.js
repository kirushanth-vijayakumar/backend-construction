module.exports = (sequelize, DataTypes) => {
  const Review = sequelize.define("Review", {

    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },

    booking_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    reviewer_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    reviewee_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    reviewer_role: {
      type: DataTypes.ENUM("customer","tradesman"),
      allowNull: false
    },

    rating: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    comment: {
      type: DataTypes.TEXT,
      allowNull: true
    },

    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }

  },{
    tableName: "reviews",
    timestamps: false
  });

  return Review;
};