import Order from "../../models/ordermodel.js";


import {
    getUserOrdersService,
    getOrderDetailsService,
    cancelOrderItemService,
    cancelOrderService,
    requestReturnService
} from "../../services/orderManagement/orderService.js";


export const loadOrderSuccess = async (req, res) => {
    try {

        const userId = req.session.user;
        const orderId = req.session.orderId;

        // User must be logged in
        if (!userId) {
            return res.redirect("/user/login");
        }

        // Order ID should exist in session
        if (!orderId) {
            return res.redirect("/user/orders");
        }

        const order = await Order.findById(orderId);

        if (!order) {
            return res.redirect("/user/orders");
        }

        res.render("user/orders/orderSuccess", {
            orderId: order._id,
            paymentMethod: order.paymentMethod
        });

    } catch (error) {

        console.error("Load Order Success Error:", error);

        return res.redirect("/user/shop");
    }
};


export const loadOrderFailure = async (req, res) => {

    try {

        if (!req.session.user) {
            return res.redirect("/user/login");
        }

        return res.render("user/orders/orderFailure");

    } catch (error) {

        console.error("Load Order Failure Error:", error);

        return res.redirect("/user/shop");

    }

};


export const loadOrders = async (req, res) => {
    try {
        const userId = req.session.user;

        if (!userId) {
            req.session.errorMessage = "Please login to continue";
            return res.redirect("/user/login");
        }

        const result = await getUserOrdersService(userId);

        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect("/user/shop");
        }

        const successMessage = req.session.successMessage;
        const errorMessage = req.session.errorMessage;

        delete req.session.successMessage;
        delete req.session.errorMessage;

        return res.render("user/orders/viewOrders", {
            pageTitle: "My Orders",
            orders: result.orders,
            successMessage,
            errorMessage
        });

    } catch (error) {
        console.error("Load Orders Error:", error);

        req.session.errorMessage = "Something went wrong while loading orders";
        return res.redirect("/user/shop");
    }
};


export const loadOrderDetails = async (req, res) => {
    try {

        const userId = req.session.user;
        const orderId = req.params.orderId;

        if (!userId) {
            req.session.errorMessage = "Please login to continue";
            return res.redirect("/user/login");
        }

        const result = await getOrderDetailsService(
            userId,
            orderId
        );

        if (!result.success) {
            req.session.errorMessage = result.message;
            return res.redirect("/user/orders");
        }

        const successMessage = req.session.successMessage;
        const errorMessage = req.session.errorMessage;

        delete req.session.successMessage;
        delete req.session.errorMessage;

        return res.render("user/orders/orderDetails", {
            pageTitle: "Order Details",
            order: result.order,
            successMessage,
            errorMessage
        });

    } catch (error) {

        console.error("Load Order Details Error:", error);

        req.session.errorMessage =
            "Something went wrong while loading order details";

        return res.redirect("/user/orders");
    }
};

export const cancelOrderItem = async (req, res) => {
    try {

        const userId = req.session.user;
        const orderId = req.params.orderId;
        const orderItemId = req.params.itemId;


        if (!userId) {
            req.session.errorMessage = "Please login to continue";
            return res.redirect("/user/login");
        }


        const cancelReason = req.body.cancelReason;
        
        
        const result = await cancelOrderItemService(
            userId,
            orderId,
            orderItemId,
            cancelReason
        );


        
        if (!result.success) {
            req.session.errorMessage = result.message;

            return res.redirect(
                `/user/orders/${orderId}`
            );
        }


        
        req.session.successMessage = result.message;

        return res.redirect(
            `/user/orders/${orderId}`
        );

    } catch (error) {

        console.error(
            "Cancel Order Item Controller Error:",
            error
        );

        req.session.errorMessage =
            "Something went wrong while cancelling the item";

        return res.redirect(
            `/user/orders/${req.params.orderId}`
        );
    }
};


export const cancelOrder = async (req, res) => {
    try {
        const userId = req.session.user;
        const orderId = req.params.orderId;
        const cancelReason = req.body.cancelReason;

        if (!userId) {
            req.session.errorMessage = "Please login to continue";
            return res.redirect("/user/login");
        }

        if (!cancelReason || !cancelReason.trim()) {
            req.session.errorMessage = "Please select a cancellation reason";
            return res.redirect(`/user/orders`);
        }

        const result = await cancelOrderService(
    userId,
    orderId,
    cancelReason
);

if (!result.success) {
    req.session.errorMessage = result.message;
    return res.redirect(`/user/orders/${orderId}`);
}

req.session.successMessage = result.message;

return res.redirect("/user/orders");

    } catch (error) {
        console.error("Cancel Order Controller Error:", error);

        req.session.errorMessage =
            "Something went wrong while cancelling the order";

        return res.redirect("/user/orders");
    }
};

export const requestReturn = async (req, res) => {
    try {
        const userId = req.session.user;

        const { orderId, orderItemId } = req.params;

        const {
            returnReason,
            returnDetails
        } = req.body;

        if (!userId) {
            req.session.errorMessage =
                "Please login to continue";

            return res.redirect("/user/login");
        }

        const result = await requestReturnService(
            orderId,
            orderItemId,
            userId,
            returnReason,
            returnDetails
        );

        if (!result.success) {
            req.session.errorMessage = result.message;

            return res.redirect(
                `/user/orders/${orderId}`
            );
        }

        req.session.successMessage = result.message;

        return res.redirect(
            `/user/orders/${orderId}`
        );

    } catch (error) {
        console.log(
            "REQUEST RETURN CONTROLLER ERROR:",
            error
        );

        req.session.errorMessage =
            "Something went wrong while submitting return request";

        return res.redirect(
            `/user/orders/${req.params.orderId}`
        );
    }
};


