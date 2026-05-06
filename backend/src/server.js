require("dotenv").config();
const app = require("./app");
const { initDb } = require("./models");

const port = process.env.PORT || 5000;

async function start() {
  try {
    await initDb();
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

start();
