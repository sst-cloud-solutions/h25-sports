const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(
            process.env.MONGO_URL || "mongodb://127.0.0.1:27017/h25-sports"
        );
        console.log("✔ MongoDB connected");
    } catch (error) {
        console.error("❌ MongoDB error:", error);
        process.exit(1);
    }
};

module.exports = connectDB;
