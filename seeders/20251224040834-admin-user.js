const bcrypt = require("bcrypt");

module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert("Users", [
      {
        name: "Admin",
        email: "admin@buildconnect.com",
        password: await bcrypt.hash("admin123", 10),
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete("Users", null, {});
  }
};