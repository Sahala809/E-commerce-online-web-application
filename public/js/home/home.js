
document.addEventListener("DOMContentLoaded", () => {

    const categoryButtons = document.querySelectorAll(".category-btn");
    const productsContainer = document.getElementById("newArrivalsContainer");

    categoryButtons.forEach(button => {

        button.addEventListener("click", async () => {

            const category = button.dataset.category;

            categoryButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            const response = await fetch(
                `/user/new-arrivals?category=${encodeURIComponent(category)}`
            );

            const data = await response.json();

            if (data.products.length === 0) {
                productsContainer.innerHTML = `
                    <div class="col-12 text-center">
                        <p>No products available in this category.</p>
                    </div>
                `;
                return;
            }

            productsContainer.innerHTML = data.products.map(product => {

                const displayPrice =
                    product.offerPrice > 0 &&
                    product.offerPrice < product.price
                        ? product.offerPrice
                        : product.price;

                return `
                    <div class="col-lg-3 col-md-6">
                        <div class="product-card">

                            <div class="product-image">
                                <span class="wishlist">
                                    <i class="bi bi-heart"></i>
                                </span>

                                <a href="/user/product/${product._id}">
                                    <img
                                        src="/uploads/variants/${product.image}"
                                        alt="${product.productName}"
                                    >
                                </a>
                            </div>

                            <div class="product-info">
                                <h5>${product.productName}</h5>

                                <div class="rating">
                                    ★★★★★
                                </div>

                                <h4>₹${displayPrice}</h4>
                            </div>

                        </div>
                    </div>
                `;

            }).join("");

        });

    });

});
