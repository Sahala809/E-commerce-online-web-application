
import Category from "../../models/categoryModel.js"
import Product from "../../models/productModel.js"
import Variant from "../../models/variantModel.js"
import Brand from "../../models/brandModel.js"



import { 
    validateAddProduct,
    validateAddVariant,
    validateEditVariant
} from "./validationService.js"


export const loadProductService = async (page, search) => {

    const limit = 5;
    const skip = (page - 1) * limit

    const filter = {}

    if(search){
        filter.productName = {
            $regex: search,
            $options: "i"
        }
    }
    const products = await Product.find(filter)
        .populate("categoryId")
        .populate("brandId")
        .sort({createdAt: -1})
        .skip(skip)
        .limit(limit)
    
    for (const product of products) {

        const firstVariant = await Variant.findOne({
            productId: product._id
        });

        product.firstVariant = firstVariant;
    }


    const totalProducts = await Product.countDocuments(filter)

    const activeProducts = await Product.countDocuments({
        isActive:true
    })
    const inactiveProducts = await Product.countDocuments({
        isActive: false
    })

    const totalPages = Math.ceil(totalProducts / limit)

    return {
        products,
        totalProducts,
        activeProducts,
        inactiveProducts,
        totalPages,
        skip,
        limit
    }
}


export const loadAddProductService = async () => {

    
    const categories = await Category.find({
        isActive: true
    });

    
    const brands = await Brand.find({
        isActive: true
    }).sort({ brandName: 1 });

    
    return {
        categories,
        brands
    };
};



export const addProductService = async (body) => {

    const {
        productName,
        description,
        categoryId,
        brandId,
        isActive
    } = body

    const errors = validateAddProduct(body)

    if (Object.keys(errors).length > 0) {
        return {
            success: false,
            errors
        };
    }

    const name = productName?.trim();

    const existingProduct = await Product.findOne({
        productName: {
            $regex: `^${name}$`,
            $options: "i"
        }
    })

    if (existingProduct) {
        errors.productName = "Product name already exists.";
    }

    if (Object.keys(errors).length > 0) {
        return {
            success: false,
            errors
        };
    }

    

    const product = await Product.create({
        productName: name,
        description: description.trim(),
        brandId: brandId || null,
        categoryId,
        isActive
    })

    return{
        success: true,
        product
    }
}



export const loadAddVariantService = async (productId, page) => {

    
    const limit = 5;
    const skip = (page - 1) * limit;

    
    const product = await Product.findById(productId)
        .populate("categoryId");

    if (!product) {
    return {
        success: false,
        message: "Product not found."
    };
}

    
    const variants = await Variant.find({ productId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    
    const totalVariants = await Variant.countDocuments({
        productId
    });

   
    const totalPages = Math.ceil(totalVariants / limit);

    return {
        success:true,
        product,
        variants,
        totalVariants,
        totalPages,
        limit,
        skip
    };
};


export const addVariantService = async (productId,body,files) => {
   

    const { 
        color,
        stock,
        price,
        offerPrice,
        description,
        isActive,
        existingImages
    } = body

const errors = {};

    if (!color || !color.trim()) {

        errors.color = "Color is required.";

    }

    else if (!/^[A-Za-z\s]+$/.test(color.trim())) {

        errors.color =
            "Color must contain letters only.";

    }


     if (!errors.color) {

        const normalizedColor =
            color.trim().toLowerCase();

        const existingVariant =
            await Variant.findOne({
                productId,
                color: {
                    $regex: `^${normalizedColor}$`,
                    $options: "i"
                }
            });

        if (existingVariant) {

            errors.color =
                "This color already exists for this product.";
        }
    }

    // --------------------------------
    // OTHER VALIDATION
    // --------------------------------

    const validationErrors =
        validateAddVariant(body, files);

    // Color is already handled above
    delete validationErrors.color;

    Object.assign(errors, validationErrors);

    if (Object.keys(errors).length > 0) {
        return {
            success: false,
            errors,
            uploadedImages: files || [],
            existingImages: existingImages
                ? Array.isArray(existingImages)
                    ? existingImages
                    : [existingImages]
                : []
        };
    }

    
    // Start with existing images if any
    let images = existingImages
        ? Array.isArray(existingImages)
            ? [...existingImages]
            : [existingImages]
        : [];

    // Newly uploaded images
    if (files && files.length > 0) {

        const newImages = files.map(
            file => file.filename
        );

        images.push(...newImages);

    }


    // Maximum 4 images
    images = images.slice(0, 4);

    const variant = await Variant.create({
        productId,
        color:color.trim(),
        stock,
        price,
        offerPrice,
        currentOfferPrice: offerPrice,
        description,
        images,
        isActive:isActive === "true"
    })

    return {
        success: true,
        variant
    }


}




export const loadEditProductService = async (productId) => {

    
    const product = await Product.findById(productId);

    if (!product) {
        return {
            success: false,
            message: "Product not found."
        };
    }

    
    const categories = await Category.find({
        isActive: true
    });

    return {
        success: true,
        product,
        categories
    };
};


export const editProductService = async(productId, body) => {
    
    const {
        productName,
        categoryId,
        brandId,
        description,
        isActive
    } = body

    const errors = validateAddProduct(body)

    const name = productName?.trim();

    const existingProduct = await Product.findOne({
        productName:  {
                $regex: `^${name}$`,
                $options: "i"
            },
        _id: {
            $ne: productId
        }
    })

    if (existingProduct) {
        errors.productName = "Product name already exists.";
    }

    if (Object.keys(errors).length > 0) {

        const product = await Product.findById(productId)
        const categories = await Category.find({ isActive: true });
    

        return {
            success: false,
            errors,
            product,
            categories
        };
    }

    const product = await Product.findByIdAndUpdate(productId, {
        productName: name,
        categoryId,
        brandId: brandId || null,
        description: description.trim(),
        isActive
    },
    {
        new: true
        
    });

    return {
        success: true,
        product
    };

}

export const deleteProductService = async (productId) => {


    const product = await Product.findById(productId);

    if (!product) {
        return {
            success: false,
            message: "Product not found."
        };
    }


    const variantExists = await Variant.findOne({
        productId: productId
    });

    if (variantExists) {
        return {
            success: false,
            message: "Cannot delete product. Delete its variants first."
        };
    }

    await Product.findByIdAndDelete(productId);

    return {
        success: true
    };
};

export const loadEditVariantService = async (productId, variantId) => { // CHANGED

    const product = await Product.findById(productId);
    const variant = await Variant.findById(variantId);

    if (!product || !variant) {
        return {
            success: false,
            message: "Variant not found."
        };
    }

    return {
        success: true,
        product,
        variant
    };
};


export const editVariantService = async (
    productId,
    variantId,
    body,
    files
) => {
    
    const {
        color,
        stock,
        price,
        offerPrice,
        description,
        isActive
    } = body;

    const errors = validateEditVariant(body);

    const variant = await Variant.findById(variantId);
    const product = await Product.findById(productId);


    if (!product || !variant || variant.productId.toString() !== productId) { 
        return {
            success: false,
            message: "Variant not found."
        };
    }

    if (Object.keys(errors).length > 0) {

        return {
            success: false,
            errors,
            variant,
            product
        };
    }
    const currentOfferPrice = offerPrice;

    const updateData = {
        color,
        stock,
        price,
        offerPrice,
        currentOfferPrice,
        description,
        isActive: isActive === "true"
    };

    if (files && files.length > 0) {
        updateData.images = files.map(file => file.filename);
    }

    await Variant.findByIdAndUpdate(variantId, updateData);

    return {
        success: true
    };
};



export const deleteVariantService = async (variantId) => {

    const variant = await Variant.findById(variantId);

    if (!variant) {
        return {
            success: false,
            message: "Variant not found"
        };
    }


    await Variant.findByIdAndDelete(variantId);


    return {
        success: true
    };
};