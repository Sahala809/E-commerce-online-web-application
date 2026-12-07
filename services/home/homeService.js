
import Product from "../../models/productModel.js";
import Variant from "../../models/variantModel.js";
import Category from "../../models/categoryModel.js";


export const loadNewArrivalsService = async (categoryName = "latest") => {

    let productFilter = {
        isActive: true
    };


    if (categoryName !== "latest") {

        const category = await Category.findOne({
            categoryName: new RegExp(`^${categoryName}$`, "i"),
            isActive: true
        }).select("_id").lean();

        if (!category) return [];

        productFilter.categoryId = category._id;
    }

    const products = await Product.find(productFilter)
        .populate({
            path: "categoryId",
            match: { isActive: true },
            select: "categoryName"
        })
        .sort({ createdAt: -1 })
        .lean();

    const activeProducts = products.filter(
        product => product.categoryId
    );

    const productIds = activeProducts.map(
        product => product._id
    );

    const variants = await Variant.find({
        productId: { $in: productIds },
        isActive: true,
        stock: { $gt: 0 }
    }).lean();

    const newArrivals = activeProducts
        .map(product => {

            const variant = variants.find(
                item =>
                    item.productId.toString() ===
                    product._id.toString()
            );

            if (!variant) return null;

            return {
                ...product,
                variant
            };
        })
        .filter(Boolean)
        .slice(0, 4);

    return newArrivals;
};
