
import { randomBytes } from "crypto";

const generateReferralCode = () => {
    return `CHRONIX${randomBytes(3).toString("hex").toUpperCase()}`;
};

export default generateReferralCode;
