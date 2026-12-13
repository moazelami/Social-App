import mongoose from "mongoose";
import { env } from "../config/env.js";

export const connectDB = async () => {
    try {
        await mongoose.connect(env.db.url);
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        throw error;
    }
};