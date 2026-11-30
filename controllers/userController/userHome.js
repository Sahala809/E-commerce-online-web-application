
export const loadHome = (req, res) => {
    res.render("user/home", {
        user: req.session.user || null,
        activePage: "home",
        pageTitle: "Home"
    });
};
