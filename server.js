
require("dotenv").config();

const app = require("./app");
const sequelize = require("./config/database");

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("Database connected successfully!");

    await sequelize.sync();
    console.log("All six database tables created successfully!");

    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port 5000");
    });

  } catch (error) {
    console.error("Error:", error);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;
