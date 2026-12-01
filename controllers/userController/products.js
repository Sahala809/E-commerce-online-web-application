import Wishlist from "../../models/wishlistModel.js";

import {
    loadShopService,
} from "../../services/shop/shopService.js"

import {
    loadProductDetailService
} from "../../services/shop/productDetailService.js"


export const loadShop = async (req,res) => {
    try {
        const search = req.query.search?.trim() || "";

        const selectedCategories = req.query.category
    ? Array.isArray(req.query.category)
        ? req.query.category
        : [req.query.category]
    : [];

const selectedColors = req.query.color
    ? Array.isArray(req.query.color)
        ? req.query.color
        : [req.query.color]
    : [];

const maxPrice = Number(req.query.maxPrice) || 50000;

const queryParams = {
    ...req.query
};

delete queryParams.page;

        
        const result = await loadShopService(req.query)

        const successMessage = req.session.successMessage;
        const errorMessage = req.session.errorMessage;

        req.session.successMessage = null;
        req.session.errorMessage = null;

        let wishlist = null;

        if (req.session.user) {
            wishlist = await Wishlist.findOne({
                userId: req.session.user
            }).lean();
        }

        res.render("user/product/shop", {
            activePage:"shop",
            products: result.products,
            categories: result.categories,
            colors: result.colors,

            wishlist,

            selectedCategories,
            selectedColors,
            maxPrice,

            sort: req.query.sort || "",
            
            totalPages: result.totalPages,
            currentPage:result.currentPage,
            totalProducts: result.totalProducts,
            successMessage,
            errorMessage,
            search,
            queryParams
            
        })
    } catch (error) {
        console.log("LOAD SHOP ERROR", error);
        
        req.session.errorMessage = "Something went wrong";

        return res.redirect("/user/home");
    }

}


export const loadProductDetail = async (req, res) => {
    try {

        const productId = req.params.id;

        const result = await loadProductDetailService(productId);

        if (!result || !result.product) {
            req.session.errorMessage = "Product not found";
            return res.redirect("/user/shop");
        }

        // Get selected variant from URL
        const requestedVariantId = req.query.variantId;

        // Check whether the requested variant belongs to this product
        const selectedVariant = result.variants?.find(
            variant => variant._id.toString() === requestedVariantId
        );

        const selectedVariantId = selectedVariant
            ? selectedVariant._id.toString()
            : result.variants?.[0]?._id.toString() || "";

        const successMessage = req.session.successMessage;
        const errorMessage = req.session.errorMessage;

        delete req.session.successMessage;
        delete req.session.errorMessage;

        res.render("user/product/productDetail", {
            activePage: "shop",
            product: result.product,
            variants: result.variants || [],
            relatedProducts: result.relatedProducts || [],
            selectedVariantId,
            successMessage,
            errorMessage
        });

    } catch (error) {

        console.log("LOAD PRODUCT DETAIL ERROR:", error);

        req.session.errorMessage = "Something went wrong";

        return res.redirect("/user/shop");

    }
};