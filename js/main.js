document.addEventListener("DOMContentLoaded", function () {

    const CART_KEY = "rosteaCart";

    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (error) {
        cart = [];
    }

    function peso(amount) {
        return "\u20B1" + Number(amount).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function updateCartCount() {
        const count = cart.reduce(
            (sum, item) => sum + Number(item.quantity || 0), 0
        );

        document.querySelectorAll(".cart-count").forEach(element => {
            element.textContent = count;
        });
    }

    function saveCart() {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        renderCart();
    }

    function makeButton(label, action, id) {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;
        button.dataset.action = action;
        button.dataset.id = id;

        return button;
    }

    function renderCart() {
        updateCartCount();

        const cartItems = document.getElementById("cartItems");
        const cartTotal = document.getElementById("cartTotal");

        if (!cartItems || !cartTotal) return;

        cartItems.replaceChildren();

        let total = 0;

        if (!cart.length) {
            const empty = document.createElement("p");

            empty.className = "cart-empty";
            empty.textContent = "Your cart is currently empty.";

            cartItems.appendChild(empty);
            cartTotal.textContent = peso(0);

            return;
        }

        cart.forEach(item => {

            const subtotal = Number(item.price) * Number(item.quantity);

            total += subtotal;

            const row = document.createElement("div");
            row.className = "cart-row";

            const details = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = item.name;

            const price = document.createElement("small");
            price.textContent = peso(item.price) + " each";

            details.append(
                name,
                document.createElement("br"),
                price
            );

            const controls = document.createElement("div");
            controls.className = "quantity-control";

            const quantity = document.createElement("span");
            quantity.textContent = item.quantity;

            const remove = makeButton("Remove", "remove", item.id);
            remove.classList.add("remove-item");

            const decrease = makeButton("-", "decrease", item.id);
            decrease.setAttribute("aria-label", "Decrease quantity");

            const increase = makeButton("+", "increase", item.id);
            increase.setAttribute("aria-label", "Increase quantity");

            controls.append(
                decrease,
                quantity,
                increase,
                remove
            );

            const subtotalText = document.createElement("strong");
            subtotalText.textContent = peso(subtotal);

            row.append(details, controls, subtotalText);

            cartItems.appendChild(row);
        });

        cartTotal.textContent = peso(total);
    }

    document.addEventListener("click", function (event) {

        const addButton = event.target.closest(".add-to-cart");

        if (addButton) {

            const id = addButton.dataset.id;
            const name = addButton.dataset.name;
            const price = Number(addButton.dataset.price);

            if (!id || !name || !Number.isFinite(price) || price < 0) {
                return;
            }

            const existing = cart.find(item => item.id === id);

            if (existing) {
                existing.quantity++;
            } else {
                cart.push({
                    id: id,
                    name: name,
                    price: price,
                    quantity: 1
                });
            }

            saveCart();

            const originalText = addButton.textContent;

            addButton.textContent = "Added to Cart!";
            addButton.disabled = true;

            setTimeout(function () {
                addButton.textContent = originalText;
                addButton.disabled = false;
            }, 900);

            return;
        }

        const actionButton = event.target.closest("[data-action]");

        if (!actionButton) return;

        const item = cart.find(
            product => product.id === actionButton.dataset.id
        );

        if (!item) return;

        const action = actionButton.dataset.action;

        if (action === "increase") {
            item.quantity++;
        }

        if (action === "decrease") {
            item.quantity = Math.max(1, Number(item.quantity) - 1);
        }

        if (action === "remove") {
            cart = cart.filter(product => product.id !== item.id);
        }

        saveCart();
    });

    const filterButtons = document.querySelectorAll(
        ".filter-btn, .category-filter"
    );

    const productCards = document.querySelectorAll(
        "#productGrid .product-card"
    );

    filterButtons.forEach(button => {

        button.addEventListener("click", function () {

            const selected = button.dataset.filter;

            filterButtons.forEach(item => {
                item.classList.toggle("active", item === button);
                item.setAttribute("aria-pressed", String(item === button));
            });

            productCards.forEach(card => {

                card.classList.toggle(
                    "hidden",
                    selected !== "all" &&
                    card.dataset.category !== selected
                );

            });
        });

    });

    const requestedCategory =
        (new URLSearchParams(window.location.search).get("category") || "").toLowerCase();

    if (requestedCategory) {

        const requestedButton = Array.from(filterButtons).find(
            button => button.dataset.filter === requestedCategory
        );

        if (requestedButton) {
            requestedButton.click();
        }
    }

    const productData = {

        cake: {
            name: "Fresh Cake",
            image: "assets/images/Cake 3.png",
            description: "A delicious cake made to bring sweetness to your day.",
            price: 350,
            id: "cake"
        },

        cookie: {
            name: "Cookies",
            image: "assets/images/cookie 5.png",
            description: "A delightful pastry treat for every craving.",
            price: 120,
            id: "cookie"
        },

        pastry: {
            name: "Fresh Pastry",
            image: "assets/images/cake 3.png",
            description: "A freshly made pastry to brighten your day.",
            price: 150,
            id: "pastry"
        },

        drink: {
            name: "Refreshing Drink",
            image: "assets/images/Drink 6.png",
            description: "A refreshing drink to enjoy with your favorite treat.",
            price: 95,
            id: "drink"
        },

        sandwich: {
            name: "Sandwich",
            image: "assets/images/Sandwich 2.png",
            description: "A savory sandwich made for your cravings.",
            price: 180,
            id: "sandwich"
        }
    };

    const detailImage = document.getElementById("detailImage");

    function renderProductDetails(product) {
        document.getElementById("detailName").textContent = product.name;
        document.getElementById("detailDescription").textContent =
            product.description;
        document.getElementById("detailPrice").textContent =
            peso(product.price);

        detailImage.src = product.image;
        detailImage.alt = product.name;

        const button = document.getElementById("detailAddButton");

        if (button) {
            button.dataset.id = product.id;
            button.dataset.name = product.name;
            button.dataset.price = product.price;
            button.disabled = false;
        }
    }

    function loadCatalogProduct(productId) {
        return fetch("product-catalog.html")
            .then(function (response) {
                if (!response.ok) {
                    throw new Error(
                        "Could not load product catalog: " + response.status
                    );
                }

                return response.text();
            })
            .then(function (markup) {
                const catalog = new DOMParser().parseFromString(
                    markup,
                    "text/html"
                );

                const card = Array.from(
                    catalog.querySelectorAll(".product-grid .product-card")
                ).find(function (candidate) {
                    const button = candidate.querySelector(".add-to-cart");
                    return button && button.dataset.id === productId;
                });

                if (!card) {
                    throw new Error(
                        "Product not found in catalog: " + productId
                    );
                }

                const title = card.querySelector("h3");
                const image = card.querySelector("img");
                const description = card.querySelector("p:not(.product-price)");
                const priceText = card.querySelector(".product-price");

                if (!title || !image || !description || !priceText) {
                    throw new Error(
                        "Product details are incomplete: " + productId
                    );
                }

                const price = Number(
                    priceText.textContent.replace(/[^\d.]/g, "")
                );

                if (!Number.isFinite(price) || price < 0) {
                    throw new Error(
                        "Product price is invalid: " + productId
                    );
                }

                return {
                    id: productId,
                    name: title.textContent.trim(),
                    image: image.getAttribute("src"),
                    description: description.textContent.trim(),
                    price: price
                };
            });
    }

    if (detailImage) {
        const key =
            new URLSearchParams(window.location.search).get("product");
        const product = productData[key];
        const button = document.getElementById("detailAddButton");

        if (product) {
            renderProductDetails(product);
        } else if (!key) {
            renderProductDetails(productData.cake);
        } else {
            if (button) {
                button.disabled = true;
                button.removeAttribute("data-id");
                button.removeAttribute("data-name");
                button.removeAttribute("data-price");
            }

            loadCatalogProduct(key)
                .then(renderProductDetails)
                .catch(function (error) {
                    console.error("Unable to load product details.", error);
                    document.getElementById("detailName").textContent =
                        "Product unavailable";
                    document.getElementById("detailDescription").textContent =
                        "Return to the product catalog and try again.";
                    document.getElementById("detailPrice").textContent = "";
                });
        }
    }

    const checkoutButton = document.getElementById("checkoutButton");

    const checkoutForm = document.getElementById("checkoutForm");

    if (checkoutButton && checkoutForm) {

        checkoutButton.addEventListener("click", function () {

            if (!cart.length) {
                alert("Your cart is empty. Please add products first.");
                return;
            }

            checkoutForm.hidden = false;

            const note = document.getElementById("checkoutNote");

            if (note) {
                note.textContent =
                    "Please complete your details to place your order.";
            }

            checkoutForm.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });

        checkoutForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (!cart.length) {
                alert("Your cart is empty.");
                return;
            }

            const customerName =
                document.getElementById("customerName").value.trim();

            const orderMessage =
                document.getElementById("orderMessage");

            const orderNumber =
                "ROS" + Date.now().toString().slice(-6);

            orderMessage.textContent =
                "Thank you, " + customerName +
                "! Your demo order " + orderNumber +
                " has been placed. No real payment was processed.";

            cart = [];

            localStorage.removeItem(CART_KEY);

            renderCart();

            checkoutForm.reset();

            checkoutButton.disabled = true;
            checkoutButton.textContent = "Order Placed";
        });
    }

    const contactForm = document.getElementById("contactForm");

    const formMessage = document.getElementById("formMessage");

    if (contactForm) {

        contactForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (formMessage) {
                formMessage.textContent =
                    "Thank you for contacting ROSTEA! Your message has been prepared.";
            }

            contactForm.reset();
        });
    }

    renderCart();

});
