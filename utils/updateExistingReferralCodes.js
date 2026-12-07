import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/userModel.js";
import generateReferralCode from "./generateReferralCode.js";

const updateExistingReferralCodes = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const users = await User.find({
            role: "user",
            $or: [
                { referralCode: { $exists: false } },
                { referralCode: null },
                { referralCode: "" }
            ]
        }).select("_id");

        let updatedCount = 0;

        for (const user of users) {
            let referralCode;

            do {
                referralCode = generateReferralCode();
            } while (await User.exists({ referralCode }));

            const result = await User.updateOne(
                { _id: user._id },
                { $set: { referralCode } }
            );

            if (result.modifiedCount > 0) {
                updatedCount++;
            }
        }

        console.log(`${updatedCount} users updated with referral codes`);

    } catch (error) {
        console.error("Referral code update failed:", error);
    } finally {
        await mongoose.disconnect();
    }
};

updateExistingReferralCodes();