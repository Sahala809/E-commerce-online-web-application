import express from "express";
import passport from "passport";
import nocache from "nocache";

import {
    loadSignup,
    signup,
    loadVerifyOtp,
    verifyOtp,
    resendOtp,
    googleCallback
} from "../controllers/userController/signUp.js";


import {
    loadLogin,
    login,
    logout,
    loadForgotPassword,
    forgotPassword,
    loadForgotPasswordVerifyOtp,
    verifyForgotPasswordOtp,
    resendForgotPasswordOtp,
    loadResetPassword,
    resetPassword
} from "../controllers/userController/login.js";


import {
    
    loadHome,
    loadNewArrivalsByCategory
    
} from "../controllers/userController/userHome.js";

import { isLogin } from "../middleware/userAuth.js";
import { noCache } from "../middleware/noCache.js";

import {
    loadProfile,
    editProfile,
    loadChangePassword,
    changePassword,
    loadChangeEmail,
    changeEmail,
    loadVerifyChangeEmailOtp,
    verifyChangeEmailOtp,
    resendChangeEmailOtp
} from "../controllers/userController/profile.js";

import {
    loadAddressList,
    loadAddAddress,
    addAddress,
    loadEditAddress,
    editAddress,
    deleteAddress,
    setDefaultAddress
} from "../controllers/userController/addressManagement.js"

import {
    loadShop,
    loadProductDetail,
} from "../controllers/userController/products.js";

import {
    
    addToCart,
    loadCart,
    updateCart,
    removeFromCart,
    removeUnavailableCartItem
} from "../controllers/userController/cart.js";

import {
    loadWishlist,
    addToWishlist,
    removeWishlistItem,
    removeFromWishlist
} from "../controllers/userController/wishlist.js";

import {
    loadCheckout,
    loadCheckoutAddresses,
    selectCheckoutAddress,
    addCheckoutAddress,
    createRazorpayOrder,
    verifyRazorpayPayment,
    placeOrder
} from "../controllers/userController/checkout.js";

import {
    loadOrderSuccess,
    loadOrderFailure,
    loadOrders,
    loadOrderDetails,
    cancelOrderItem,
    cancelOrder,
    requestReturn
} from "../controllers/userController/orderManagement.js";


import {
    loadMyCoupons,
    applyCoupon,
    removeCoupon
} from "../controllers/userController/checkout.js";

import {
    loadWallet
} from "../controllers/userController/wallet.js";

import {
    getUserInvoice
} from "../controllers/userController/wallet.js";

import {
    loadReferralPage
} from "../controllers/userController/referral.js";


const router = express.Router();



router.get(
    "/auth/google",
    passport.authenticate("google", {
        scope: ["profile", "email"]
    })
);

router.get(
    "/auth/google/callback",
    passport.authenticate("google", {
        failureRedirect: "/user/login",
        session: true
    }),
    googleCallback
); 


router.get("/signup", noCache, loadSignup);
router.post("/signup", signup);

router.get("/login" , noCache,(req, res, next) => {
    if (req.session?.user) {
        return res.redirect("/user/home");
    }

    next();
},  loadLogin)
router.post("/login", login);


router.get("/home",isLogin, noCache, loadHome)
router.get("/", noCache, loadHome);
router.get("/new-arrivals", loadNewArrivalsByCategory);


router.get("/logout" , logout)

router.get("/verify-otp", loadVerifyOtp);
router.post("/verify-otp", verifyOtp);
router.post("/resend-otp", resendOtp);

router.get("/forgot-password", loadForgotPassword);
router.patch("/forgot-password", forgotPassword);

router.get("/forgot-password/verify-otp", loadForgotPasswordVerifyOtp);
router.post("/forgot-password/verify-otp", verifyForgotPasswordOtp)
router.post("/forgot-password/resend-otp", resendForgotPasswordOtp)

router.get("/reset-password", loadResetPassword)
router.patch("/reset-password", resetPassword)

router.get("/profile", isLogin, noCache, loadProfile);
router.patch("/profile/edit", isLogin, editProfile);

router.get(
    "/profile/edit-password",
    (req, res, next) => {
        console.log("EDIT PASSWORD ROUTE REACHED");
        next();
    },
    isLogin,
    loadChangePassword
);
router.post("/profile/edit-password", isLogin, changePassword);

router.get("/profile/edit-email", isLogin, noCache, loadChangeEmail);
router.post("/profile/edit-email", isLogin, changeEmail);

router.get("/profile/verify-email-otp", isLogin, loadVerifyChangeEmailOtp);
router.post("/profile/verify-email-otp", isLogin, verifyChangeEmailOtp);
router.post("/profile/resend-email-otp", isLogin, resendChangeEmailOtp);

router.get("/address", isLogin,loadAddressList)

router.get("/address/add", isLogin , loadAddAddress)
router.post("/address/add", isLogin, addAddress)

router.get("/address/edit/:id", isLogin, loadEditAddress)
router.patch("/address/edit/:id", isLogin, editAddress)

router.delete("/address/delete/:id", isLogin, deleteAddress)
router.patch("/address/default/:id", isLogin, setDefaultAddress)

router.get("/shop",loadShop)
router.get("/product/:id", loadProductDetail);

router.post("/cart", addToCart);
router.get("/cart", loadCart);
router.patch("/cart", updateCart);
router.post(
    "/cart/remove/:productId/:variantId",
    removeFromCart
);
router.delete(
    "/cart/remove-item/:itemId",
    removeUnavailableCartItem
);

router.get("/wishlist", loadWishlist);
router.post("/wishlist/add/:productId/:variantId", addToWishlist);
router.delete(
    "/wishlist/remove/:productId/:variantId",
    removeFromWishlist
);
router.delete(
    "/wishlist/remove-item/:itemId",
    removeWishlistItem
);

router.get("/checkout", loadCheckout);

router.get("/checkout/address", isLogin, loadCheckoutAddresses);
router.post("/checkout/address/add", isLogin, addCheckoutAddress);

router.post("/checkout/address/select", isLogin, selectCheckoutAddress);

router.post("/order/razorpay/create", createRazorpayOrder);
router.post("/order/razorpay/verify", verifyRazorpayPayment);

router.post("/order/place", placeOrder);
router.get("/order-success",loadOrderSuccess);

router.get("/order-failure", loadOrderFailure);

router.get("/orders",isLogin, loadOrders)

router.get("/orders/:orderId", isLogin, loadOrderDetails);

router.post(
    "/orders/:orderId/cancel",
    isLogin,
    cancelOrder
);

router.post(
    "/orders/:orderId/items/:itemId/cancel",
    isLogin,
    cancelOrderItem
);


router.post(
    "/orders/:orderId/items/:orderItemId/return",
    isLogin,
    requestReturn
);


router.get("/coupons", isLogin, noCache, loadMyCoupons);

router.post("/checkout/apply-coupon", isLogin, applyCoupon);

router.post("/checkout/remove-coupon", isLogin, removeCoupon);

router.get("/wallet", isLogin, loadWallet);

router.get("/referral", isLogin, noCache, loadReferralPage);
router.get(
    "/orders/:orderId/invoice",
    getUserInvoice
);

export default router;