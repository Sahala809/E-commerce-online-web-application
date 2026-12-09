
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import connectDB from "../config/db.js";
import Admin from "../models/adminModel.js";

const createAdmin = async () => {
    try {
        await connectDB();

        const email = "admin@chronix.com.com";
        const password = "admin@123";

        const existingAdmin = await Admin.findOne({ email });

        const hashedPassword = await bcrypt.hash(password, 10);

if (existingAdmin) {

    existingAdmin.password = hashedPassword;
    await existingAdmin.save();

    console.log("Existing admin password updated successfully.");

} else {

    await Admin.create({
        email,
        password: hashedPassword
    });

    console.log("Admin created successfully.");

}

    } catch (error) {
        console.error("Admin creation failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
