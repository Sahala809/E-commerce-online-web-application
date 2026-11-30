
import {
    loginService
} from "../../services/authentication/loginService.js";

import { 
    forgotPasswordService,
    verifyForgotPasswordOtpService,
    resendForgotPasswordOtpService,
    resetPasswordService
 } from "../../services/authentication/forgotPasswordService.js";

export const loadLogin = async(req, res) => {
    if (req.session.user) {
        return res.redirect("/user/home");
    }

    const successMessage = req.session.successMessage || null;
    delete req.session.successMessage;

    await req.session.save()

    res.render("user/auth/login", {
        errorMessage: null,
        successMessage,
        formData: {},
        errors: {}
    });
};

export const login = async (req, res) => {

    try {

        const result = await loginService(req, res)

        if(!result.success){
            const errorMessage = req.session.errorMessage || null

            delete req.session.errorMessage

            await req.session.save()

            return res.render("user/auth/login", {
                errors:result.errors,
                errorMessage,
                successMessage: null,
                formData: req.body
            })
        }

        return res.redirect(303, "/user/home")

    } catch (error) {

        console.log("LOGIN ERROR", error);

        return res.render("user/auth/login", {
            error: {},
            errorMessage: "Something went wrong. Please try again.",
            successMessage: null,
            formData: req.body
        });
    }

};

export const logout = (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);

        req.session.destroy((err) => {
            if (err) return next(err);

            res.clearCookie("connect.sid");
            res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");

            return res.redirect(303, "/user/home");
        });
    });
};


export const loadForgotPassword = (req, res) => {
    if(req.session.user){
        return res.redirect("/");
    }

    return res.render("user/auth/forgotPassword", {
        error: {},
        formData : {}
    });
};


export const forgotPassword = async (req, res) => {

    try {
    
        await forgotPasswordService(req, res)

    } catch (err) {

        console.log("FORGOT PASSWORD ERROR:",err);

        return res.render("user/auth/forgotPassword", {
            error: {
                general: "Something went wrong. Please try again."
            },
            formData: req.body
        });

    }

};

export const loadForgotPasswordVerifyOtp = (req, res) => {

    if (!req.session.resetEmail) {
        return res.redirect("/user/forgot-password");
    }

    return res.render("user/auth/verifyOtpForgotPassword", {
        error: null,
        otpExpired: false,
        expiresAt:req.session.resetOtpExpires 
    });

};

export const verifyForgotPasswordOtp = async (req, res) => {

    try {

        await verifyForgotPasswordOtpService(req, res);


    } catch (err) {

        console.log("VERIFY FORGOT PASSWORD OTP ERROR:",err);

        res.render("user/auth/verifyOtpForgotPassword", {
            error: "Something went wrong. Please try again",
            otpExpired: false,
            expiresAt:
                    req.session.resetOtpExpires || 0
        });

    }

};

export const resendForgotPasswordOtp = async (req, res) => {

    try {

        await resendForgotPasswordOtpService(req,res);

    } catch (err) {

        console.log("RESEND FORGOT PASSWORD OTP ERROR:", err);

        return res.render("user/auth/verifyOtpForgotPassword", {
            error: "Something went wrong. Please try again",
            otpExpired: false,
            expiresAt:
                    req.session.resetOtpExpires || 0
        });

    }

};

export const loadResetPassword = (req, res) => {

    if (!req.session.resetEmail) {
        return res.redirect("/user/forgot-password");
    }

    res.render("user/auth/resetPassword", {
        error: {},
        formData: {}
    });

};

export const resetPassword = async (req, res) => {

    try {
        await resetPasswordService(req, res)

    } catch (err) {

        console.log("RESET PASSWORD ERROR:", err);

        return res.render("user/auth/resetPassword", {
            error: {
                general: "Something went wrong. Please try again."
            },
            formData: {}
        });

    }

};

