import { getReferralDetailsService } from "../../services/referralCode/referralService.js";

export const loadReferralPage = async (req, res) => {
    try {
        const referralDetails = await getReferralDetailsService(
            req.session.user
        );

        res.render("user/referral/referral", {
            referralDetails,
            pageTitle: "Refer & Earn",
            activePage: "referral"
        });

    } catch (error) {
        console.error("Referral page error:", error);
        res.redirect("/home");
    }
};
