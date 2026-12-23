require("dotenv").config();
const app = require("./app");

const connectDB = require("./config/db");

const port = process.env.PORT || 5000;

connectDB()
    .then(() =>
        app.listen(port, () => console.log(`CloudPulse API listening on ${port}`))
    )
    .then(() => {
        console.log(`Database connected successfully`);
    })
    .catch((err) => {
        console.error("Database connection failed:", err.message);
        process.exit(1);
    });
