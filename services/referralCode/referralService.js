
import mongoose from "mongoose";
import User from "../../models/userModel.js";
import ReferralReward from "../../models/referralRewardModel.js";
import { creditWallet } from "../wallet/walletService.js"


export const processReferralReward = async (userId, orderId) => {
    const session = await mongoose.startSession();

    try {
        let rewardProcessed = false;

        await session.withTransaction(async () => {

            // Find the user who placed the order
            const referredUser = await User.findById(userId)
                .select("_id referredBy")
                .session(session);

            if (!referredUser) {
                console.log("REFERRAL DEBUG: Referred user not found");
                return;
            }

            console.log("REFERRAL DEBUG: User ID:", referredUser._id);
            console.log("REFERRAL DEBUG: Referred By:", referredUser.referredBy);

            if (!referredUser.referredBy) {
                console.log("REFERRAL DEBUG: No referrer linked to this user");
                return;
            }

            // Check whether this user already received referral reward
            const existingReward = await ReferralReward.findOne({
                referredUserId: referredUser._id
            }).session(session);

            if (existingReward) {
                console.log("REFERRAL DEBUG: Reward already exists");
                return;
            }

            // Create referral reward record
            await ReferralReward.create(
                [{
                    referredUserId: referredUser._id,
                    referrerUserId: referredUser.referredBy,
                    orderId,
                    referrerReward: 100,
                    referredReward: 50,
                    status: "PENDING"
                }],
                { session }
            );

            // Credit referrer's wallet ₹100
            await creditWallet(
                referredUser.referredBy,
                100,
                "Referral reward",
                session
            );

            // Credit referred user's wallet ₹50
            await creditWallet(
                referredUser._id,
                50,
                "Welcome referral reward",
                session
            );

            // Mark reward as successful
            await ReferralReward.updateOne(
                { referredUserId: referredUser._id },
                { $set: { status: "SUCCESS" } },
                { session }
            );

            rewardProcessed = true;
        });

        return {
            success: true,
            rewardProcessed
        };

    } catch (error) {
        console.error("REFERRAL REWARD ERROR:", error);

        return {
            success: false,
            message: "Failed to process referral reward"
        };

    } finally {
        await session.endSession();
    }
};


// GET REFERRAL DETAILS
export const getReferralDetailsService = async (userId) => {

    const user = await User.findById(userId)
        .select("referralCode");

    if (!user) {
        throw new Error("User not found");
    }

    // Count friends referred by this user
    const totalReferrals = await User.countDocuments({
        referredBy: userId
    });

    // Get referral reward history
    const rewards = await ReferralReward.find({
        $or: [
            { referrerUserId: userId },
            { referredUserId: userId }
        ],
        status: "SUCCESS"
    })
        .populate("referrerUserId", "name")
        .populate("referredUserId", "name")
        .sort({ createdAt: -1 });

    let totalRewardsEarned = 0;

    const referralHistory = rewards.map((reward) => {

        const isReferrer =
            reward.referrerUserId._id.toString() === userId.toString();

        const rewardAmount = isReferrer
            ? reward.referrerReward
            : reward.referredReward;

        totalRewardsEarned += rewardAmount;

        return {
            friendName: isReferrer
                ? reward.referredUserId.name
                : reward.referrerUserId.name,
            rewardAmount,
            role: isReferrer ? "REFERRER" : "REFERRED",
            date: reward.createdAt
        };
    });

    return {
        referralCode: user.referralCode,
        totalReferrals,
        totalRewardsEarned,
        referralHistory
    };
};