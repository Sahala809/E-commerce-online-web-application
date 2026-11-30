import express from "express"
import nocache from "nocache";
import upload from "../middleware/multer.js";
import brandUpload from "../middleware/brandMulter.js";
const router = express.Router();


import {
    loadAdminLogin,
    adminLogin,
    adminLogout
} from "../controllers/adminController/adminAuth.js"


import {
    loadDashboard,
} from "../controllers/adminController/dashboard.js"

import {
    loadUsers,
    loadUserDetails,
    blockUser,
    unblockUser
} from "../controllers/adminController/userManagement.js";

import {
    loadCategory,
    loadAddCategory,
    addCategory,
    loadEditCategory,
    editCategory,
    deleteCategory
} from "../controllers/adminController/categoryManagemant.js";


import {
    loadBrands,
    loadAddBrand,
    addBrand,
    loadEditBrand,
    editBrand,
    toggleBrandStatus,
    deleteBrand
} from "../controllers/adminController/brandManagement.js"


import {
    loadProduct,
    loadAddProduct,
    addProduct,
    loadAddVariant,
    addVariant,
    loadEditProduct,
    editProduct,
    deleteProduct,
    loadEditVariant,
    editVariant, 
    deleteVariant
} from "../controllers/adminController/productManagement.js";

import { isAdminLogin, isAdminLogout } from "../middleware/adminAuth.js";

import { noCache } from "../middleware/noCache.js";


import {
    loadOrders,
    loadOrderDetails,
    updateOrderItemStatus,
    loadReturnRequests,
    approveReturnRequest,
    rejectReturnRequest
} from "../controllers/adminController/orderManagement.js";


import {
    generateInvoice
} from "../controllers/adminController/orderManagement.js";

import {
    getCoupons,
    createCoupon,
    editCoupon,
    toggleCouponStatus,
    deleteCoupon
} from "../controllers/adminController/couponManagement.js";

import {
    getOffers,
    createOffer,
    editOffer,
    toggleOfferStatus,
    deleteOffer
} from "../controllers/adminController/offerManagement.js";

import {
    loadSalesReport,
    downloadSalesReportExcel,
    downloadSalesReportPDF
} from "../controllers/adminController/salesReport.js";



router.get("/login", noCache,loadAdminLogin)
router.post("/login", adminLogin);
 router.get("/logout", isAdminLogin, noCache, adminLogout)

router.get("/dashboard", isAdminLogin, noCache, loadDashboard)

router.get('/users', isAdminLogin,noCache, loadUsers)
router.get('/users/:id', loadUserDetails)
router.patch('/block/:id',isAdminLogin, blockUser)
router.patch('/unblock/:id', isAdminLogin, unblockUser)

router.get("/category", isAdminLogin, noCache, loadCategory)
router.get("/category/add", isAdminLogin, noCache, loadAddCategory)
router.post("/category/add", isAdminLogin, noCache, addCategory)
router.get("/category/edit/:id", isAdminLogin, noCache, loadEditCategory)
router.patch('/category/edit/:id', isAdminLogin, noCache, editCategory)
router.delete('/category/:id', isAdminLogin, noCache , deleteCategory)


router.get("/brands", noCache, isAdminLogin, loadBrands);
router.get("/brands/add", noCache, isAdminLogin, loadAddBrand);
router.post("/brands/add",
    isAdminLogin,
    brandUpload.single("brandImage"),
    addBrand
);
router.get("/brands/edit/:brandId", isAdminLogin, noCache, loadEditBrand);
router.patch(
    "/brands/edit/:brandId",
    isAdminLogin,
    brandUpload.single("brandImage"),
    editBrand
);
router.post("/brands/toggle-status/:brandId", isAdminLogin, toggleBrandStatus);
router.delete("/brands/delete/:brandId", isAdminLogin, deleteBrand);

router.get("/products", isAdminLogin, noCache, loadProduct)
router.get("/products/add", isAdminLogin, noCache, loadAddProduct)
router.post("/products/add", isAdminLogin, noCache, addProduct)
router.get("/products/edit/:id", isAdminLogin, noCache, loadEditProduct);
router.patch("/products/edit/:id", isAdminLogin, noCache, editProduct)
router.delete("/products/delete/:id", isAdminLogin, noCache, deleteProduct)
router.get("/products/:productId/variants", isAdminLogin, noCache, loadAddVariant)
router.get("/products/:productId/variants/add", isAdminLogin, noCache, loadAddVariant);
router.post(
    "/products/:productId/variants/add",
    isAdminLogin,
    noCache,
    upload.array("images", 3),
    addVariant
);
router.get("/products/:productId/variants/edit/:variantId", isAdminLogin, noCache, loadEditVariant);
router.patch(
  "/products/:productId/variants/edit/:variantId",
  isAdminLogin,
  noCache,
  upload.array("images", 5),
  editVariant
);
router.post(
    "/products/:productId/variants/:variantId/delete",
    isAdminLogin,
    noCache,
    deleteVariant
);


router.get("/orders", isAdminLogin, noCache, loadOrders);

router.get(
    "/orders/return-requests",
    isAdminLogin,
    noCache,
    loadReturnRequests
);

router.post(
    "/orders/return-requests/:orderItemId/approve",
    isAdminLogin,
    approveReturnRequest
);

router.post(
    "/orders/return-requests/:orderItemId/reject",
    isAdminLogin,
    rejectReturnRequest
);

router.get("/orders/:orderId", isAdminLogin, noCache, loadOrderDetails);

router.post(
    "/orders/item/:orderItemId/status",
    isAdminLogin,
    updateOrderItemStatus
);


router.get(
    "/orders/:orderId/invoice",
    isAdminLogin,
    generateInvoice
);



 // Coupon Management Routes

router.get(
    "/coupons",
    isAdminLogin,
    noCache,
    getCoupons
);

router.post(
    "/coupons/create",
    isAdminLogin,
    createCoupon
);

router.patch(
    "/coupons/edit/:couponId",
    isAdminLogin,
    editCoupon
);

router.post(
    "/coupons/toggle-status/:couponId",
    isAdminLogin,
    toggleCouponStatus
);

router.delete(
    "/coupons/delete/:couponId",
    isAdminLogin,
    deleteCoupon
);


// Offer Management Routes

router.get(
    "/offers",
    isAdminLogin,
    noCache,
    getOffers
);

router.post(
    "/offers/create",
    isAdminLogin,
    noCache,
    createOffer
);

router.post(
    "/offers/:offerId/edit", 
    isAdminLogin,
    noCache,
    editOffer

);

router.post(
    "/offers/:offerId/toggle-status", 
    isAdminLogin,
    noCache,
    toggleOfferStatus
);

router.post(
    "/offers/:offerId/delete", 
    isAdminLogin,
    noCache,
    deleteOffer
);


router.get(
    "/sales-report",
    isAdminLogin,
    noCache,
    loadSalesReport
);


router.get(
    "/sales-report/pdf",
    isAdminLogin,
    noCache,
    downloadSalesReportPDF
);

router.get(
    "/sales-report/excel",
    isAdminLogin,
    noCache,
    downloadSalesReportExcel
);

export default router;