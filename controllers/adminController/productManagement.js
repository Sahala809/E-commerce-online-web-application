
import {
    loadProductService,
    loadAddProductService,
    addProductService,
    loadAddVariantService,
    addVariantService,
    loadEditProductService,
    editProductService,
    deleteProductService,
    loadEditVariantService,
    editVariantService,
    deleteVariantService
} from "../../services/admin/productService.js"


export const loadProduct = async (req,res) => {
    try {

        const page = Number(req.query.page) || 1;
        
        const search = req.query.search || "";
        
        const result = await loadProductService(page, search)

        const successMessage = req.session.successMessage || "" 
        const errorMessage = req.session.errorMessage || ""

        req.session.successMessage = null
        req.session.errorMessage = null

        return res.render("admin/product/product", {
            activePage:"product",
            pageTitle: "Products",
            products: result.products,
            totalProducts: result.totalProducts,
            activeProducts: result.activeProducts,
            inactiveProducts: result.inactiveProducts,
            search,
            currentPage:page,
            totalPages:result.totalPages,
            search,
            successMessage,
            errorMessage,
            limit: result.limit,
            skip: result.skip
          })
        
    } catch (error) {

        console.log("LOAD PRODUCT ERROR:", error);

        req.session.errorMessage = "Something went wrong.";

        return res.redirect("/admin/dashboard")
        
    }
}

export const loadAddProduct = async (req, res) => {
    try {

        const result = await loadAddProductService();

        const successMessage = req.session.successMessage || ""
        const errorMessage = req.session.errorMessage || ""

        req.session.successMessage = null
        req.session.errorMessage = null
        
        return res.render("admin/product/addProduct", {
            activePage: "product",
            pageTitle: "Products",
            categories: result.categories,
            brands: result.brands,
            formData: {},
            errors: {},
            successMessage,
            errorMessage


        })

    } catch (error) {

        console.log("LOAD ADD PRODUCT ERROR:", error);

        req.session.errorMessage = "Something went wrong"
        return res.redirect("/admin/products")
        
    }
}

export const addProduct = async (req, res) => {
    try {
        
        const result = await addProductService(req.body);


        if(!result.success){

            const data = await loadAddProductService();

            return res.render("admin/product/addProduct", {
                activePage: "product",
                pageTitle: "Products",
                categories: data.categories,
                brands: data.brands,
                errors: result.errors,
                formData: req.body,
                successMessage:"",
                errorMessage:""
            })
        }



        req.session.successMessage = "Product added successfully. Now add variants."

        return res.redirect(`/admin/products/${result.product._id}/variants`)
        

    } catch (error) {

        console.log("ADD PRODUCT ERROR:", error);

        req.session.errorMessage = "Something went wrong"
        return res.redirect("/admin/products/add")
        
    }
}


export const loadAddVariant = async (req,res) => {
    try {

        const { productId } = req.params

        const page = parseInt(req.query.page) || 1;

        const result = await loadAddVariantService(productId,page)
    
        if(!result.success){
            req.session.errorMessage = result.message
            return res.redirect("/admin/products")
        }
        

        const successMessage = req.session.successMessage || ""
        const errorMessage = req.session.errorMessage || ""

        req.session.successMessage = null
        req.session.errorMessage = null



        return res.render("admin/product/manageVariant",{
            activePage : "product",
            pageTitle: "Product",
            product: result.product,
            variants: result.variants,
            errors: {},
            formData: {},
            uploadedImages: [],
            successMessage,
            errorMessage,
            page,
            limit: result.limit,
            skip: result.skip,
            totalPages: result.totalPages
        })
    } catch (error) {

        console.log("LOAD ADD VARIANT ERROR:", error);

        req.session.errorMessage = "Something went wrong.";
        return res.redirect("/admin/products");
        
    }
}

export const addVariant = async (req, res) => {
    try {
        const { productId } =req.params

        const result = await addVariantService(
            productId,
            req.body,
            req.files
        )

         if (!result.success) {
            return res.status(422).json({
                success: false,
                errors: result.errors,
                message: "Please correct the highlighted fields."
            });
        }
        
        req.session.successMessage = "Variant added successfully.";

        return res.json({
            success: true,
            redirect: `/admin/products/${req.params.productId}/variants/add`
        });
 } catch (error) {

        console.log("ADD VARIANT ERROR:", error);

        req.session.errorMessage = "Something went wrong."
        return res.redirect(`/admin/products/${req.params.productId}/variants`)
        
    }
}

export const loadEditProduct = async (req, res) => {
    try {

        const productId = req.params.id;

        
        const result = await loadEditProductService(productId);

        
        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect("/admin/products");
        }

        return res.render("admin/product/editProduct", {
            activePage: "product",
            pageTitle: "Edit Product",
            product: result.product,
            categories: result.categories,
            brands: [],
            formData: req.body,
            errors: {},
            successMessage: "",
            errorMessage: ""
        });

    } catch (error) {

        console.log("LOAD EDIT PRODUCT ERROR:", error);

        req.session.errorMessage = "Something went wrong.";
        return res.redirect("/admin/products");
    }
};


export const editProduct = async (req,res) => {
    try {
        const productId = req.params.id;
        const result = await editProductService(productId,req.body)

        if(!result.success){
            
            return res.render("admin/product/editProduct", {
                activePage: "product",
                pageTitle: "Product",
                product: result.product,
                categories: result.categories,
                brands: [],
                errors: result.errors,
                formData: req.body,
                uploadedImages: result.uploadedImages || [],
                successMessage: "",
                errorMessage: ""

            })
        }

        req.session.successMessage =  "Product updated successfully.";

        return res.redirect("/admin/products")

    } catch (error) {
        console.log("EDIT PRODUCT ERROR:", error);

        req.session.errorMessage = "Something went wrong.";

        return res.redirect(`/admin/products/edit/${req.params.id}`);
    }
}


export const deleteProduct = async (req, res) => {
    try {

        const productId = req.params.id;

        const result = await deleteProductService(productId);

        if (!result.success) {
            req.session.errorMessage = result.message;
        } else {
            req.session.successMessage = "Product deleted successfully.";
        }

        return res.redirect("/admin/products");

    } catch (error) {

        console.log("DELETE PRODUCT ERROR:", error);

        req.session.errorMessage = "Something went wrong.";

        return res.redirect("/admin/products");
    }
};


export const loadEditVariant = async (req, res) => {
    try {

        const { productId, variantId } = req.params;

        const result = await loadEditVariantService(productId, variantId); 

        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect(`/admin/products/${productId}/variants`);
        }
       

        return res.render("admin/product/editVariant", {
            activePage: "product",
            pageTitle: "Edit Variant",
            product: result.product,
            variant: result.variant,
            errors: {},
            formData: req.body,
            successMessage: "",
            errorMessage: ""
        });

    } catch (error) {

        console.log("LOAD EDIT VARIANT ERROR:", error);

        req.session.errorMessage = "Something went wrong.";

        return res.redirect(`/admin/products/${req.params.productId}/variants`);
    }
};


export const editVariant = async (req, res) => {
    try {

         const { productId, variantId } = req.params;

        const result = await editVariantService(
            productId,
            variantId,
            req.body,
            req.files
        );

        if (!result.success) {

            return res.render("admin/product/editVariant", {
                activePage: "product",
                pageTitle: "Edit Variant",
                product: result.product,
                variant: result.variant,
                errors: result.errors,
                formData: req.body,
                successMessage: "",
                errorMessage: ""
            });
        }

        req.session.successMessage = "Variant updated successfully.";

        return res.json({
            success: true,
            redirect: `/admin/products/${req.params.productId}/variants/add`
        });
    } catch (error) {

        console.log("EDIT VARIANT ERROR:", error);

        req.session.errorMessage = "Something went wrong.";

        return res.redirect(`/admin/products/${req.params.productId}/variants`);
    }
};



export const deleteVariant = async (req, res) => {
    try {

        const { productId, variantId } = req.params; 

        const result = await deleteVariantService(variantId);

        if (!result.success) {
            req.session.errorMessage = result.message;
            
            return res.redirect(`/admin/products/${req.params.productId}/variants`);
        }

        req.session.successMessage = "Variant deleted successfully."
        res.redirect(`/admin/products/${req.params.productId}/variants`);

    } catch (error) {
        console.log("DELETE VARIANT ERROR:", error);

        req.session.errorMessage = "Something went wrong.";

        return res.redirect(`/admin/products/${req.params.productId}/variants`);
    }
};

