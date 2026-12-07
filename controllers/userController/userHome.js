import { loadNewArrivalsService } from "../../services/home/homeService.js";



export const loadHome = async (req, res) => {

    const newArrivals = await loadNewArrivalsService();

    res.render("user/home", {
        user: req.session.user || null,
        activePage: "home",
        pageTitle: "Home",
        newArrivals
    });
};



export const loadNewArrivalsByCategory = async (req, res) => {

    const category = req.query.category || "latest";

    const products = await loadNewArrivalsService(category);

    const formattedProducts = products.map(product => ({
        _id: product._id,
        productName: product.productName,
        image: product.variant.images[0],
        price: product.variant.price,
        offerPrice: product.variant.offerPrice
    }));

    res.json({
        products: formattedProducts
    });
};
