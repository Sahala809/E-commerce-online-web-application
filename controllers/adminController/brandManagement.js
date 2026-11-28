
import {
    addBrandService,
    loadBrandsService,
    getBrandByIdService,
    editBrandService,
    toggleBrandStatusService,
    deleteBrandService
} from "../../services/admin/brandService.js";


export const loadBrands = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const search = req.query.search || "";
        const result = await loadBrandsService({
            page,
            search
        });


        const successMessage = req.session.successMessage || "" 
        const errorMessage = req.session.errorMessage || ""

        req.session.successMessage = null
        req.session.errorMessage = null

        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect("/admin/dashboard");
        }

        return res.render("admin/brands/brands", {
            brands: result.brands || [],
            activePage: "brands",
            pageTitle: "Brand Management",
            successMessage,
            errorMessage,
            currentPage: result.currentPage,
            totalPages: result.totalPages,
            totalBrands: result.totalBrands,
            activeBrands: result.activeBrands,
            inactiveBrands: result.inactiveBrands,
            search: result.search || ""
        });

    } catch (error) {
        console.log("LOAD BRANDS CONTROLLER ERROR:", error);

        req.session.errorMessage = "Failed to load brands";
        return res.redirect("/admin/brands");

    }
    
};

export const loadAddBrand = async (req, res) => {
    try {

        const successMessage = req.session.successMessage || "";
const errorMessage = req.session.errorMessage || "";

req.session.successMessage = null;
req.session.errorMessage = null;


        return res.render("admin/brands/addBrand", {

            activePage: "brands",

            pageTitle: "Add Brand",

            successMessage,

            errorMessage,

            formData: {},

            errors: {}

        });

    } catch (error) {

        console.log(
            "LOAD ADD BRAND CONTROLLER ERROR:",
            error
        );

        return res.render("admin/brands/addBrand", {

            activePage: "brands",

            pageTitle: "Add Brand",

            successMessage: "",

            errorMessage: "Failed to load add brand page",

            formData: {},

            errors: {}

        });
    }
};

export const addBrand = async (req, res) => {
    try {
        const { brandName, description } = req.body;

        const brandImage = req.file
            ? `/uploads/brands/${req.file.filename}`
            : null;

        const result = await addBrandService(
            brandName,
            description,
            brandImage
        );

        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect("/admin/brands");
        }

        req.session.successMessage = result.message;

        return res.redirect("/admin/brands");

    } catch (error) {
        console.log("CREATE BRAND CONTROLLER ERROR:", error);

        req.session.errorMessage = "Failed to create brand";

        return res.redirect("/admin/brands");
    }
};

export const loadEditBrand = async (req, res) => {
    try {
        const { brandId } = req.params;

        const result = await getBrandByIdService(brandId);

        const successMessage = req.session.successMessage || "";
        const errorMessage = req.session.errorMessage || "";

        req.session.successMessage = null;
        req.session.errorMessage = null;

        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect("/admin/brands");
        }

        return res.render("admin/editBrand", {
            brand: result.brand,
            message: successMessage,
            errorMessage
        });

    } catch (error) {
        console.log("LOAD EDIT BRAND CONTROLLER ERROR:", error);

        req.session.errorMessage = "Failed to load brand";

        return res.redirect("/admin/brands");
    }
};

export const editBrand = async (req, res) => {
    try {
        const { brandId } = req.params;
        const { brandName, description } = req.body;

        const brandImage = req.file
            ? `/uploads/brands/${req.file.filename}`
            : null;

        const result = await editBrandService(
            brandId,
            brandName,
            description,
            brandImage
        );

        if (!result.success) {
            req.session.errorMessage = result.message;

            return res.redirect(
                `/admin/brands/edit/${brandId}`
            );
        }

        req.session.successMessage = result.message;

        return res.redirect("/admin/brands");

    } catch (error) {
        console.log("UPDATE BRAND CONTROLLER ERROR:", error);

        req.session.errorMessage = "Failed to update brand";

        return res.redirect(
            `/admin/brands/edit/${req.params.brandId}`
        );
    }
};


export const toggleBrandStatus = async (req, res) => {
    try {
        const { brandId } = req.params;

        const result = await toggleBrandStatusService(brandId);

        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect("/admin/brands");
        }

        req.session.successMessage = result.message;

        return res.redirect("/admin/brands");

    } catch (error) {
        console.log(
            "TOGGLE BRAND STATUS CONTROLLER ERROR:",
            error
        );

        req.session.errorMessage =
            "Failed to update brand status";

        return res.redirect("/admin/brands");
    }
};


export const deleteBrand = async (req, res) => {
    try {
        const { brandId } = req.params;

        const result = await deleteBrandService(brandId);

        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect("/admin/brands");
        }

        req.session.successMessage = result.message;

        return res.redirect("/admin/brands");

    } catch (error) {
        console.log("DELETE BRAND CONTROLLER ERROR:", error);

        req.session.errorMessage = "Failed to delete brand";

        return res.redirect("/admin/brands");
    }
};

