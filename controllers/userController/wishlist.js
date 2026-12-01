import {

    loadWishlistService,
    addToWishlistService,
    removeWishlistItemService,
    removeFromWishlistService

} from "../../services/wishlist/wishlistService.js"

export const loadWishlist = async (req, res) => {
    try {

        const userId = req.session.user;

        const wishlist = await loadWishlistService(userId);

        const successMessage = req.session.wishlistSuccessMessage;
        const errorMessage = req.session.wishlistErrorMessage;

        // Clear messages after reading
        req.session.wishlistSuccessMessage = null;
        req.session.wishlistErrorMessage = null;

        res.render("user/wishlist/wishlist", {
            wishlist,
            successMessage,
            errorMessage
        });

    } catch (error) {

        console.error("Load wishlist error:", error);

        req.session.errorMessage = "Unable to load wishlist.";
        res.redirect("/user/shop");
    }
};

export const addToWishlist = async (req, res) => {
    try {

        const userId = req.session.user;

        const { productId, variantId } = req.params;

        const result = await addToWishlistService(
            userId,
            productId,
            variantId
        );

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: result.message
            });
        }

        return res.status(200).json({
            success: true,
            action: result.action,
            message: result.message
        });

    } catch (error) {

        console.error("Add wishlist error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update wishlist."
        });
    }
};

export const removeFromWishlist = async (req, res) => {
    try {

        const userId = req.session.user;

        const { productId, variantId } = req.params;

        const result = await removeFromWishlistService(
            userId,
            productId,
            variantId
        );

        if (!result.success) {
             req.session.errorMessage =
                result.message;

            return res.redirect("/user/wishlist");
        }

         req.session.wishlistSuccessMessage =
            result.message;

        return res.redirect("/user/wishlist");

    } catch (error) {

        console.error("Remove wishlist error:", error);

        req.session.errorMessage =
            "Unable to remove product from wishlist.";


        return res.redirect("/user/wishlist");
    }
};

export const removeWishlistItem = async (req, res) => {
    try {

        const userId = req.session.user;
        const { itemId } = req.params;

        const result = await removeWishlistItemService(
            userId,
            itemId
        );

        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect("/user/wishlist");
        }

        req.session.wishlistSuccessMessage = "Item removed from wishlist.";

        return res.redirect("/user/wishlist");


    } catch (error) {

        console.error("Remove wishlist item error:", error);

        req.session.errorMessage =
            error.message || "Unable to remove wishlist item.";

        res.redirect("/user/wishlist");
    }
};

