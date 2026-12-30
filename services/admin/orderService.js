import Order from "../../models/ordermodel.js";
import OrderItem from "../../models/orderItemModel.js";
import User from "../../models/userModel.js";
import Wallet from "../../models/walletModel.js";
import {
    processReferralReward
} from "../referralCode/referralService.js";

export const loadOrdersService = async (
    search = "",
    status = "",
    sort = "newest",
    page = 1
) => {

    try {

        let orders;


        // =====================================
        // SEARCH
        // =====================================

        if (search) {

            // Search users by name or email
            const users = await User.find({
                $or: [
                    {
                        name: {
                            $regex: search,
                            $options: "i"
                        }
                    },
                    {
                        email: {
                            $regex: search,
                            $options: "i"
                        }
                    }
                ]
            }).select("_id");


            const userIds = users.map(user => user._id);


            // Get all orders
            const allOrders = await Order.find()
                .populate("userId", "name email");


            // Filter orders by customer or Order ID
            orders = allOrders.filter(order => {

                // Customer name/email match
                const customerMatch = userIds.some(
                    id =>
                        id.toString() ===
                        order.userId?._id?.toString()
                );


                // Order ID match
const orderId = order._id
    .toString()
    .toLowerCase();

            const shortOrderId = orderId.slice(-8);

            const searchText = search
                .trim()
                .toLowerCase()
                .replace(/^#/, "");

            const orderIdMatch =
                orderId.includes(searchText) ||
                shortOrderId.includes(searchText);
                
            return customerMatch || orderIdMatch;
            
        });


        } else {

            // =====================================
            // NO SEARCH
            // =====================================

            orders = await Order.find()
                .populate("userId", "name email");
        }


        // =====================================
        // STATUS FILTER
        // =====================================

        if (status) {

            orders = orders.filter(
                order => order.status === status
            );
        }


        // =====================================
        // SORT
        // =====================================

        if (sort === "newest") {

            orders.sort(
                (a, b) =>
                    new Date(b.createdAt) -
                    new Date(a.createdAt)
            );

        } else if (sort === "oldest") {

            orders.sort(
                (a, b) =>
                    new Date(a.createdAt) -
                    new Date(b.createdAt)
            );

        } else if (sort === "highest") {

            orders.sort(
                (a, b) =>
                    Number(b.totalAmount) -
                    Number(a.totalAmount)
            );

        } else if (sort === "lowest") {

            orders.sort(
                (a, b) =>
                    Number(a.totalAmount) -
                    Number(b.totalAmount)
            );
        }

        const limit = 5;
        const totalOrders = orders.length;

        const totalPages =Math.ceil(
            totalOrders / limit
        );

        const startIndex = (page - 1) * limit;

        orders =orders.slice(
            startIndex, startIndex + limit
        )

        // =====================================
        // PENDING ORDERS
        // =====================================

        const pendingOrders = await Order.countDocuments({
            status: "PLACED"
        });


        // =====================================
        // SHIPPED TODAY
        // =====================================

        const startOfDay = new Date();

        startOfDay.setHours(0, 0, 0, 0);


        const endOfDay = new Date();

        endOfDay.setHours(23, 59, 59, 999);


        const shippedToday = await Order.countDocuments({
            status: "SHIPPED",
            updatedAt: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });


        // =====================================
        // PROCESSING ORDERS
        // =====================================

        const processingOrders = await Order.countDocuments({
            status: "OUT_FOR_DELIVERY"
        });


        // =====================================
        // RETURNED ITEMS
        // =====================================

        const returnedOrders = await OrderItem.countDocuments({
            orderItemStatus: "RETURNED"
        });


        // =====================================
        // CANCELLED ITEMS
        // =====================================

        const cancelledOrders = await OrderItem.countDocuments({
            orderItemStatus: "CANCELLED"
        });


        // =====================================
        // RETURN RESULT
        // =====================================

        return {

            success: true,

            orders,

            pendingOrders,

            shippedToday,

            processingOrders,

            returnedOrders,

            cancelledOrders,

            page,

            totalPages

        };


    } catch (error) {

        console.log(
            "LOAD ORDERS SERVICE ERROR:",
            error
        );


        return {

            success: false,

            orders: [],

            pendingOrders: 0,

            shippedToday: 0,

            processingOrders: 0,

            returnedOrders: 0,

            cancelledOrders: 0

        };
    }
};

export const loadOrderDetailsService = async (orderId) => {
    try {

        const order = await Order.findById(orderId)
            .populate("userId", "name email phone")
            .populate({
                path: "orderItemId",
                populate: [
                    {
                        path: "productId",
                        select: "productName"
                    },
                    {
                        path: "variantId",
                        select: "color images"
                    }
                ]
            });

        if (!order) {
            return {
                success: false,
                message: "Order not found"
            };
        }

        return {
            success: true,
            order
        };

    } catch (error) {

        console.log("LOAD ORDER DETAILS SERVICE ERROR:", error);

        return {
            success: false,
            message: "Failed to load order details"
        };
    }
};



export const updateOrderItemStatusService = async (orderItemId, status) => {
    try {

        const allowedStatuses = [
            "PLACED",
            "SHIPPED",
            "OUT_FOR_DELIVERY",
            "DELIVERED",
            "CANCELLED",
            "RETURNED"
        ];

        if (!allowedStatuses.includes(status)) {
            return {
                success: false,
                message: "Invalid order status"
            };
        }

        const orderItem = await OrderItem.findById(orderItemId);

        if (!orderItem) {
            return {
                success: false,
                message: "Order item not found"
            };
        }

        orderItem.orderItemStatus = status;

if (status === "DELIVERED" && !orderItem.deliveredAt) {
    orderItem.deliveredAt = new Date();
}

        await orderItem.save();

        
        // 3. Get all items belonging to this order
        const allOrderItems = await OrderItem.find({
            orderId: orderItem.orderId
        });


        // 4. Get all item statuses
        const statuses = allOrderItems.map(
            item => item.orderItemStatus
        );


        // 5. Decide overall order status
        let orderStatus = "PLACED";


        if (statuses.every(status => status === "CANCELLED")) {

            orderStatus = "CANCELLED";

        } else if (statuses.every(status => status === "RETURNED")) {

            orderStatus = "RETURNED";

        } else if (statuses.every(status => status === "DELIVERED")) {

            orderStatus = "DELIVERED";

        } else if (statuses.some(status => status === "OUT_FOR_DELIVERY")) {

            orderStatus = "OUT_FOR_DELIVERY";

        } else if (statuses.some(status => status === "SHIPPED")) {

            orderStatus = "SHIPPED";

        } else {

            orderStatus = "PLACED";

        }


        
// 6. Update main Order status and payment status
const orderUpdate = {
    status: orderStatus
};

// When all order items are delivered,
// mark payment as SUCCESS for every payment method
if (orderStatus === "DELIVERED") {
    orderUpdate.paymentStatus = "SUCCESS";
}

const previousOrder = await Order.findOneAndUpdate(
    orderItem.orderId,
    orderUpdate,
    { returnDocument: "before" }
);

if (orderStatus === "DELIVERED") {
    const rewardResult = await processReferralReward(
        previousOrder.userId,
        previousOrder._id
    );
console.log("REFERRAL PROCESS RESULT:", rewardResult);
    if (!rewardResult.success) {
        console.error("Referral reward failed:", rewardResult.message);
    }
}

        return {
            success: true,
            message: `Order item status updated to ${status}`
        };


    } catch (error) {

        console.log(
            "UPDATE ORDER ITEM STATUS SERVICE ERROR:",
            error
        );

        return {
            success: false,
            message: "Failed to update order item status"
        };
    }
};



export const loadReturnRequestsService = async () => {
    try {
        const returnRequests = await OrderItem.find({
            returnStatus: {
                $in: ["REQUESTED", "APPROVED", "REJECTED"]
            }
        })
            .populate({
                path: "orderId",
                populate: {
                    path: "userId",
                    select: "name email phone"
                }
            })
            .populate("productId", "productName")
            .populate("variantId", "color images")
            .sort({ updatedAt: -1 });

        return {
            success: true,
            returnRequests
        };
    } catch (error) {
        console.log("LOAD RETURN REQUESTS SERVICE ERROR:", error);

        return {
            success: false,
            message: "Failed to load return requests",
            returnRequests: []
        };
    }
};


export const updateReturnRequestService = async (orderItemId, returnStatus) => {
    try {
        if (!["APPROVED", "REJECTED"].includes(returnStatus)) {
            return {
                success: false,
                message: "Invalid return status"
            };
        }

        const orderItem = await OrderItem.findById(orderItemId).populate("variantId");

        if (!orderItem) {
            return {
                success: false,
                message: "Return request not found"
            };
        }

        if (orderItem.returnStatus !== "REQUESTED") {
            return {
                success: false,
                message: "This return request has already been processed"
            };
        }

        
        if (returnStatus === "REJECTED") {
            orderItem.returnStatus = "REJECTED";
            await orderItem.save();

            return {
                success: true,
                message: "Return request rejected successfully"
            };
        }

        const order = await Order.findById(orderItem.orderId);

        if (!order) {
            return {
                success: false,
                message: "Order not found"
            };
        }

        const unitPrice = Number(orderItem.finalPrice) > 0
            ? Number(orderItem.finalPrice)
            : Number(orderItem.price);

        const refundAmount = Number(
            (unitPrice * orderItem.quantity).toFixed(2)
        );

        if (order.paymentStatus !== "SUCCESS" || refundAmount <= 0) {
            return {
                success: false,
                message: "Refund is not applicable for this order"
            };
        }

        let wallet = await Wallet.findOne({
            userId: order.userId
        });

        if (!wallet) {
            wallet = await Wallet.create({
                userId: order.userId,
                balance: 0,
                transactions: []
            });
        }

        wallet.balance += refundAmount;

        wallet.transactions.push({
            type: "CREDIT",
            amount: refundAmount,
            description: "Refund for returned order item",
            status: "SUCCESS",
            date: new Date()
        });

        await wallet.save();

        orderItem.variantId.stock += orderItem.quantity;

        await orderItem.variantId.save()

       
        orderItem.returnStatus = "APPROVED";
        orderItem.orderItemStatus = "RETURNED";
        orderItem.refundAmount = refundAmount;

        await orderItem.save();

        const orderItems =await OrderItem.find({
            orderId: orderItem.orderId
        })

        const allReturned = orderItems.every(
            item => item.orderItemStatus === "RETURNED"
        )

        const someReturned = orderItems.some(
            item => item.orderItemStatus === "RETURNED"
        )

        if(allReturned){
            order.status = "RETURNED"
        } else if (someReturned){
            order.status = "PARTIALLY_RETURNED"
        }

        await order.save()

        return {
            success: true,
            message: "Return approved and refund credited to wallet successfully"
        };

    } catch (error) {
        console.log("UPDATE RETURN REQUEST SERVICE ERROR:", error);

        return {
            success: false,
            message: "Failed to update return request"
        };
    }
};
