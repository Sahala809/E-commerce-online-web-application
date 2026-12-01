

import {
    addToCartService,
    loadCartService,
    updateCartService,
    removeFromCartService,
    removeUnavailableCartItemService
} from "../../services/cart/cartServices.js"

import {
    removeFromWishlistService
} from "../../services/wishlist/wishlistService.js"
export const addToCart = async (req, res) => {
    try {
        const { productId, variantId, quantity } = req.body;

        const userId = req.session.user;

        // User not logged in
        if (!userId) {
            req.session.errorMessage =
                "Please login to add products to cart";

            return res.redirect("/user/login");
        }

        const result = await addToCartService(
            userId,
            productId,
            variantId,
            quantity
        );

        // If adding to cart fails, keep wishlist item
        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect(`/user/product/${productId}`);
        }

        // Remove the same product and variant from wishlist
        try {
            await removeFromWishlistService(
                userId,
                productId,
                variantId
            );
        } catch (wishlistError) {
            console.log(
                "WISHLIST REMOVAL ERROR:",
                wishlistError
            );
        }

        req.session.successMessage = result.message;

        return res.redirect("/user/cart");

    } catch (error) {
        console.log("ADD TO CART ERROR:", error);

        req.session.errorMessage = "Something went wrong";

        return res.redirect(
            `/user/product/${req.body.productId}`
        );
    }
};

export const loadCart = async (req, res) => {
    try {
 
        const userId = req.session.user;

        const result = await loadCartService(userId);

        const successMessage = req.session.successMessage;
        const errorMessage = req.session.errorMessage;

        // Clear messages after reading them
        delete req.session.successMessage;
        delete req.session.errorMessage;

        res.render("user/cart/cart", {
            activePage: "cart",
            cart: result.cart,
            subtotal: result.subtotal,
            discount: result.discount,

            shippingCharge: result.shippingCharge,

            tax: result.tax,

            total: result.total,

            successMessage,
            errorMessage
        });

    } catch (error) {

        console.log("LOAD CART ERROR:", error);

        req.session.errorMessage = "Something went wrong";

        return res.redirect("/user/shop");
    }
};


export const updateCart = async (req, res) => {
    try {

        const userId = req.session.user;

        const { variantId, quantity } = req.body;

        const result = await updateCartService(
            userId,
            variantId,
            quantity
        );

        return res.json(result);

    } catch (error) {

        console.log("UPDATE CART ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
};



export const removeFromCart = async (req, res) => {
    try {

        const userId = req.session.user;

        const { productId, variantId } = req.params;

        const result = await removeFromCartService( 
            userId, 
            productId, 
            variantId 
        );

       if (!result.success) {
         req.session.errorMessage = result.message; 
         
         return res.redirect("/user/cart"); 
        
        }
        
        req.session.successMessage = result.message; 
        
        return res.redirect("/user/cart");

    } catch (error) {

        console.log("REMOVE CART ERROR:", error);

         req.session.errorMessage =
            error.message || "Unable to remove item from cart.";

        return res.redirect("/user/cart");
    }
};

export const removeUnavailableCartItem = async (req, res) => {
    try {

        const userId = req.session.user;

        const { itemId } = req.params;

        const result =
            await removeUnavailableCartItemService(
                userId,
                itemId
            );

        if (!result.success) { 
            return res.render("user/cart", { 
                message: result.message, 
                messageType: "error" 
            }); 
        } 
        return res.redirect(301, "/user/cart");

    } catch (error) {

        console.log(
            "REMOVE UNAVAILABLE CART ITEM ERROR:",
            error
        );

        return res.render("user/cart", { 
                message: "Unable to remove this item from your cart.", 
                messageType: "error" 
            }); 
        }
    
};


