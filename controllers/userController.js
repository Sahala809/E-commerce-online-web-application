import bcrypt from "bcrypt";
import crypto from "crypto";
import Wishlist from "../models/wishlistModel.js";
import User from "../models/userModel.js";

//import { checkUserExists } from "../services/userService.js";

import generateOtp from "../utils/generateOtp.js";
import sendOtp from "../utils/sendOtp.js";



import Variant from "../models/variantModel.js";

import Order from "../models/ordermodel.js";
import Wallet from "../models/walletModel.js";

import {
    getInvoiceOrderService
} from "../services/admin/invoiceService.js";










// LOAD USER WALLET
export const loadWallet = async (req, res) => {
    try {
        const userId = req.session.user;

        let wallet = await Wallet.findOne({ userId });

        if (!wallet) {
            wallet = await Wallet.create({
                userId,
                balance: 0,
                transactions: []
            });
        }

        res.render("user/wallet/wallet", {
            wallet,
            pageTitle: "My Wallet",
            activePage: "wallet"
        });

    } catch (error) {
        console.error("Load Wallet Error:", error);
        res.status(500).send("Unable to load wallet");
    }
};


export const getUserInvoice = async (req, res) => {
    try {

        const userId = req.session.user;
        const { orderId } = req.params;

        const order = await Order.findOne({
            _id: orderId,
            userId: userId
        });

        if (!order) {
            return res.redirect("/user/orders");
        }

        if (!["DELIVERED", "RETURNED"].includes(order.status)) {
            return res.redirect(
                `/user/orders/${orderId}`
            );
        }

        await getInvoiceOrderService(
            orderId,
            res
        );

    } catch (error) {

        console.log(
            "GET USER INVOICE ERROR:",
            error
        );

        return res.redirect(
            `/user/orders/${req.params.orderId}`
        );
    }
};