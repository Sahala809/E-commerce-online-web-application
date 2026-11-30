
import { 
    signupService,
    verifySignupOtpService,
    resendSignupOtpService
} from "../../services/authentication/signupService.js"

export const loadSignup = (req, res) => {
    
    if (req.session.user) {
        return res.redirect("/");
    }

    res.render("user/auth/signup",{
        formData:{},                 
        errors: {},
        errorMessage: null
    });
};


export const signup = async (req, res) => {

    try {

        const result = await signupService(req, res);

        if(!result.success){

            return res.render("user/auth/signup", {
                formData: req.body,
                errors: result.errors,
                errorMessage: null
            })
        }
        
        return res.redirect("/user/verify-otp")

    } catch (error) {

        console.log("SIGNUP ERROR: ",error);

        const errorMessage = "Something went wrong. Please try again."

        return res.render("user/auth/signup",{
        
            formData: req.body,
            errorMessage,
            errors: {}
        })
    }

};
export const loadVerifyOtp = (req, res) => {

    return res.render("user/auth/verifyOtp", {
        errorMessage: null,
        otpExpired: false,
        expiresAt: req.session.signupOtpExpires
    });
};

export const verifyOtp = async (req, res) => {

    try {

       const result = await verifySignupOtpService(req, res);

       const errorMessage = req.session.errorMessage || null
       delete req.session.errorMessage

       await req.session.save()

       if(!result.success){
        return res.render("user/auth/verifyOtp", {
            errorMessage,
            otpExpired: result.otpExpired || false,
            expiresAt: req.session.signupOtpExpires
        })
       }

       return res.redirect("/user/login")

    } catch (error) {
        console.error("VERIFY OTP ERROR:", error);

        const errorMessage = "Something went wrong. Please try again."
        return res.render("user/auth/verifyOtp", {
            errorMessage,
            otpExpired: false,
            expiresAt: req.session.signupOtpExpires
        });

    }

};

export const resendOtp = async (req, res) => {

    try {

        const result = await resendSignupOtpService(req, res);

        const errorMessage = req.session.errorMessage || null

        delete req.session.errorMessage

        await req.session.save()

        if(!result.success){
            return res.render("user/auth/verifyOtp", {
                errorMessage,
                otpExpired: false,
                expiresAt: req.session.signupOtpExpires
            })
        }

        return res.render("user/auth/verifyOtp", {
            errorMessage: null,
            otpExpired:false,
            expiresAt: req.session.signupOtpExpires
        })
    } catch (error) {

        console.log("RESEND OTP ERROR:", error);

        errorMessage = "Something went wrong. Please try again.";
        return res.render("user/auth/verifyOtp", {
            errorMessage,
            otpExpired: false,
            expiresAt: req.session.signupOtpExpires
        });

    }

};




export const googleCallback = async (req, res) => {
    try {
        const user = req.user;

        if (!user) {
            return res.redirect("/user/login");
        }

        if (user.isBlocked) {
            return res.render("user/auth/login", {
                successMessage: "",
                errorMessage: "Your account has been blocked.",
                formData: {},
                errors: {}
            });
        }

        req.session.user = user._id;
        await req.session.save();

        return res.redirect("/user/home");

    } catch (err) {
        console.log("GOOGLE LOGIN ERROR:", err);

        return res.render("user/auth/login", {
            successMessage: "",
            errorMessage: "Google login failed. Please try again.",
            formData: {},
            errors: {}
        });
    }
};

