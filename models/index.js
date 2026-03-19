const Sequelize = require("sequelize");
const sequelize = require("../config/db");

const db = {};
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// MODELS
db.User = require("./user.model")(sequelize, Sequelize);
db.TradesmanProfile = require("./tradesmanProfile.model")(sequelize, Sequelize);
db.ServiceRequest = require("./serviceRequest.model")(sequelize, Sequelize);
db.RequestResponse = require("./requestResponse.model")(sequelize, Sequelize);
db.Booking = require("./booking.model")(sequelize, Sequelize);
db.Review = require("./review.model")(sequelize, Sequelize);
db.Notification = require("./notification.model")(sequelize, Sequelize);
db.Payment = require("./payment.model")(sequelize, Sequelize);



db.Product = require("./product.model")(sequelize, Sequelize);
db.Category = require("./category.model")(sequelize, Sequelize);
db.ProductPricing = require("./productPricing.model")(sequelize, Sequelize);
db.ProductInventory = require("./productInventory.model")(sequelize, Sequelize);
db.ProductImage = require("./productImages.model")(sequelize, Sequelize);
db.OrderItem = require("./orderItem.model")(sequelize, Sequelize);
db.Order = require("./order.model")(sequelize, Sequelize);
db.Rental = require("./rental.model")(sequelize, Sequelize);
db.ProductPayment = require("./productPayment.model")(sequelize, Sequelize);
db.Tools = require("./tools.model")(sequelize,Sequelize);
db.GestMessage = require("./gest_message.model")(sequelize,Sequelize);
// Call associate after all models are initialized
Object.values(db).forEach((model) => {
  if (typeof model.associate === "function") {
    model.associate(db);
  }
});

module.exports = db;
