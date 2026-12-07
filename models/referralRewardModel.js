
import mongoose from "mongoose";

const referralRewardSchema = new mongoose.Schema(
    {
        referredUserId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        referrerUserId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        orderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Order",
            required: true
        },

        referrerReward: {
            type: Number,
            default: 100
        },

        referredReward: {
            type: Number,
            default: 50
        },

        status: {
            type: String,
            enum: ["PENDING", "SUCCESS", "FAILED"],
            default: "PENDING"
        }
    },
    {
        timestamps: true
    }
);

const ReferralReward = mongoose.model(
    "ReferralReward",
    referralRewardSchema
);

export default ReferralReward;
