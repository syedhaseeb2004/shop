// ===================================================
// 1. THE CART
// ===================================================
// The cart is a list (array) of items, like:
// [ { name: "Gray Hoodie", price: 2800, image: "...", quantity: 2 } ]
//
// localStorage is the browser's small notebook. It keeps the cart
// even after you refresh the page or close the browser.
// If nothing is saved yet, we start with an empty list [].
let cart = JSON.parse(localStorage.getItem("cart")) || [];


// ===================================================
// 2. FIND THE HTML ELEMENTS WE NEED
// ===================================================
const cartCount   = document.getElementById("cart-count");
const cartItems   = document.getElementById("cart-items");
const cartTotal   = document.getElementById("cart-total");
const cartPanel   = document.getElementById("cart-panel");
const cartOverlay = document.getElementById("cart-overlay");
const toast       = document.getElementById("toast");


// ===================================================
// 3. "ADD TO CART" BUTTONS
// ===================================================
// Find every button inside a product card
const addButtons = document.querySelectorAll(".product button");

// Give each button a click listener
addButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        // Find the card this button belongs to
        const card = button.closest(".product");

        // Read the product's details from the card
        const name  = card.querySelector("h3").textContent;
        const image = card.querySelector("img").src;
        const priceText = card.querySelector(".price").textContent;  // "Rs. 2800"
        const price = Number(priceText.replace(/\D/g, ""));          // 2800 (keep only the digits)

        addToCart(name, price, image);
    });
});


// ===================================================
// 4. ADD A PRODUCT TO THE CART
// ===================================================
function addToCart(name, price, image) {
    // Is this product already in the cart?
    const existing = cart.find(function (item) {
        return item.name === name;
    });

    if (existing) {
        existing.quantity = existing.quantity + 1;   // yes: add 1 more
    } else {
        cart.push({ name: name, price: price, image: image, quantity: 1 });  // no: add it
    }

    saveCart();
    updateCart();
    showToast("✅ " + name + " added to cart");
}


// ===================================================
// 5. CHANGE THE QUANTITY (+ / − buttons in the cart)
// ===================================================
function changeQuantity(name, amount) {
    const item = cart.find(function (item) {
        return item.name === name;
    });

    item.quantity = item.quantity + amount;

    // If the quantity reaches 0, remove the item from the cart
    if (item.quantity <= 0) {
        cart = cart.filter(function (i) {
            return i.name !== name;
        });
    }

    saveCart();
    updateCart();
}


// ===================================================
// 6. SAVE THE CART IN THE BROWSER
// ===================================================
function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}


// ===================================================
// 7. SHOW THE CART ON THE PAGE
// ===================================================
function updateCart() {
    let totalItems = 0;
    let totalPrice = 0;
    let html = "";

    // Go through every item in the cart
    cart.forEach(function (item) {
        totalItems = totalItems + item.quantity;
        totalPrice = totalPrice + item.price * item.quantity;

        // Build the HTML for one row in the cart
        html += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Rs. ${item.price.toLocaleString()}</p>
                    <div class="quantity">
                        <button data-name="${item.name}" data-amount="-1">−</button>
                        <span>${item.quantity}</span>
                        <button data-name="${item.name}" data-amount="1">+</button>
                    </div>
                </div>
            </div>
        `;
    });

    if (cart.length === 0) {
        html = `<p class="empty-cart">Your cart is empty 🛒</p>`;
    }

    cartItems.innerHTML = html;                                // put the rows into the panel
    cartCount.textContent = totalItems;                        // the red number in the nav bar
    cartTotal.textContent = "Rs. " + totalPrice.toLocaleString();  // e.g. "Rs. 12,500"
}

// Clicks on the + / − buttons inside the cart
cartItems.addEventListener("click", function (event) {
    const button = event.target;
    if (button.dataset.name) {
        changeQuantity(button.dataset.name, Number(button.dataset.amount));
    }
});


// ===================================================
// 8. OPEN AND CLOSE THE CART PANEL
// ===================================================
function openCart() {
    cartPanel.classList.add("open");
    cartOverlay.classList.add("open");
}

function closeCart() {
    cartPanel.classList.remove("open");
    cartOverlay.classList.remove("open");
}

document.getElementById("open-cart").addEventListener("click", function (event) {
    event.preventDefault();   // stop the link from jumping to the top of the page
    openCart();
});

document.getElementById("close-cart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);   // clicking the dark background also closes it


// ===================================================
// 9. CHECKOUT
// ===================================================
document.getElementById("checkout-btn").addEventListener("click", function () {
    if (cart.length === 0) {
        showToast("Your cart is empty!");
        return;
    }

    alert("Thank you for your order! 🎉\nTotal: " + cartTotal.textContent);

    cart = [];       // empty the cart
    saveCart();
    updateCart();
    closeCart();
});


// ===================================================
// 10. THE MESSAGE BOX ("... added to cart")
// ===================================================
let toastTimer;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {   // hide it after 2 seconds
        toast.classList.remove("show");
    }, 2000);
}


// ===================================================
// 11. SEARCH + CATEGORY FILTER
// ===================================================
const searchForm  = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const noResults   = document.getElementById("no-results");
const allCards    = document.querySelectorAll(".product");

// Which category is chosen in the side menu ("All" = show everything)
let currentCategory = "All";

function searchProducts() {
    // What the user typed, in small letters: "Gold Ring" → ["gold", "ring"]
    const searchWords = searchInput.value.toLowerCase().split(" ").filter(function (word) {
        return word !== "";
    });

    let found = 0;

    // Check every product card
    document.querySelectorAll(".product").forEach(function (card) {
        const name     = card.querySelector("h3").textContent;
        const category = card.querySelector(".category").textContent;

        // All the words of this product: ["gold", "band", "ring", "jewellery", "men"]
        const productWords = (name + " " + category).toLowerCase().split(/[\s·]+/);

        // Every word the user typed must match the START of a product word.
        // So "men" finds "Men" but not "Women", and "hood" finds "Hoodie".
        const matchesSearch = searchWords.every(function (searchWord) {
            return productWords.some(function (productWord) {
                return productWord.startsWith(searchWord);
            });
        });

        // Is it in the category chosen in the side menu?
        const matchesCategory = currentCategory === "All" || category === currentCategory;

        if (matchesSearch && matchesCategory) {
            card.style.display = "";        // show the card
            found = found + 1;
        } else {
            card.style.display = "none";    // hide the card
        }

        // Show or hide the same product in the side menu list too
        if (card.sidebarItem) {
            card.sidebarItem.style.display = card.style.display;
        }
    });

    // Show the "No products found" message only if nothing matched
    noResults.hidden = found > 0;
}

// Search on every key you type
searchInput.addEventListener("input", searchProducts);

// Search when you press Enter or click the 🔍 button
searchForm.addEventListener("submit", function (event) {
    event.preventDefault();   // stop the form from reloading the page
    searchProducts();
});


// ===================================================
// 12. SHOW ONE PRODUCT (used by the hero and the side menu)
// ===================================================
// Scroll to a product card and give it an orange outline for a moment
function showProduct(card) {
    // If a search or category is hiding the card, show everything first
    if (card.style.display === "none") {
        searchInput.value = "";
        setCategory("All");
    }

    card.scrollIntoView({ behavior: "smooth", block: "center" });

    card.classList.add("highlight");
    setTimeout(function () {
        card.classList.remove("highlight");
    }, 1500);
}


// ===================================================
// 13. SIDE MENU
// ===================================================
const categoryList     = document.getElementById("category-list");
const sidebarProducts  = document.getElementById("sidebar-products");

// --- Part A: count the products in each category ---
// The result looks like: { "All": 14, "Clothes": 7, "Shoes": 1, ... }
const categoryCounts = { "All": allCards.length };

allCards.forEach(function (card) {
    const category = card.querySelector(".category").textContent;
    if (categoryCounts[category]) {
        categoryCounts[category] = categoryCounts[category] + 1;
    } else {
        categoryCounts[category] = 1;
    }
});

// --- Part B: make one button for each category ---
for (const category in categoryCounts) {
    const li = document.createElement("li");
    li.innerHTML = `
        <button data-category="${category}">
            ${category} <span>${categoryCounts[category]}</span>
        </button>
    `;
    categoryList.appendChild(li);
}

// Choose a category: remember it, color its button, and filter the products
function setCategory(category) {
    currentCategory = category;

    categoryList.querySelectorAll("button").forEach(function (button) {
        if (button.dataset.category === category) {
            button.classList.add("active");
        } else {
            button.classList.remove("active");
        }
    });

    searchProducts();
}

categoryList.addEventListener("click", function (event) {
    const button = event.target.closest("button");   // the button, even if you click the number
    if (button) {
        setCategory(button.dataset.category);
    }
});

// --- Part C: the list of all products (picture, name, price) ---
allCards.forEach(function (card) {
    const li = document.createElement("li");
    li.innerHTML = `
        <img src="${card.querySelector("img").src}" alt="">
        <div>
            <p class="sidebar-name">${card.querySelector("h3").textContent}</p>
            <p class="sidebar-price">${card.querySelector(".price").textContent}</p>
        </div>
    `;

    li.addEventListener("click", function () {
        showProduct(card);
    });

    card.sidebarItem = li;   // remember which list item belongs to this card
    sidebarProducts.appendChild(li);
});


// ===================================================
// 14. HERO BANNER: small pictures of ALL products
// ===================================================
// Instead of typing 14 pictures by hand, JavaScript copies them from
// the product cards. Add a new product and it shows up here automatically!
const heroProducts = document.getElementById("hero-products");

allCards.forEach(function (card) {
    const name = card.querySelector("h3").textContent;

    // Create a new <img> element
    const thumb = document.createElement("img");
    thumb.src = card.querySelector("img").src;
    thumb.alt = name;
    thumb.title = name;              // shows the name when you hover

    // Clicking a small picture scrolls down to that product
    thumb.addEventListener("click", function () {
        showProduct(card);
    });

    heroProducts.appendChild(thumb);  // put it inside the hero
});

// The "14 products" badge on the photo
document.getElementById("hero-count").textContent = allCards.length;

// "View Jewellery" button: show all jewellery
document.getElementById("hero-jewellery").addEventListener("click", function () {
    searchInput.value = "jewellery";
    setCategory("All");
});


// ===================================================
// 15. SLIDESHOW in the hero banner
// ===================================================
const slider       = document.getElementById("slider");
const slidesRow    = document.getElementById("slides");
const slides       = document.querySelectorAll(".slide");
const dotsBox      = document.getElementById("slider-dots");

let currentSlide = 0;     // which slide is showing (0 = the first one)
let autoPlay;             // the timer that changes slides by itself

// Make one dot for each slide
slides.forEach(function (slide, index) {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", "Go to slide " + (index + 1));
    dot.addEventListener("click", function () {
        goToSlide(index);
        restartAutoPlay();
    });
    dotsBox.appendChild(dot);
});

const dots = dotsBox.querySelectorAll("button");

// Show slide number "index"
function goToSlide(index) {
    // Wrap around: after the last slide comes the first, before the first comes the last
    if (index >= slides.length) index = 0;
    if (index < 0) index = slides.length - 1;

    currentSlide = index;

    // Move the whole row left. Slide 2 → move 100% left, slide 3 → 200% left, ...
    slidesRow.style.transform = "translateX(-" + (index * 100) + "%)";

    // Make the matching dot orange
    dots.forEach(function (dot, i) {
        dot.classList.toggle("active", i === index);
    });
}

// Arrows
document.getElementById("slide-next").addEventListener("click", function () {
    goToSlide(currentSlide + 1);
    restartAutoPlay();
});

document.getElementById("slide-prev").addEventListener("click", function () {
    goToSlide(currentSlide - 1);
    restartAutoPlay();
});

// Change the slide by itself every 4 seconds
function startAutoPlay() {
    clearInterval(autoPlay);   // never run two timers at once
    autoPlay = setInterval(function () {
        goToSlide(currentSlide + 1);
    }, 4000);
}

function stopAutoPlay() {
    clearInterval(autoPlay);
}

function restartAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
}

// Pause while the mouse is over the slideshow, so people can read it
slider.addEventListener("mouseenter", stopAutoPlay);
slider.addEventListener("mouseleave", startAutoPlay);

// The "Shop ... →" buttons on each slide
slidesRow.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;

    searchInput.value = button.dataset.search || "";   // e.g. "jewellery", or empty
    setCategory(button.dataset.category || "All");     // e.g. "Shoes", or All
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
});


// ===================================================
// 16. LIKES (❤️ wishlist)
// ===================================================
// "likes" is a list of the names of liked products, like ["Gray Hoodie", "Gold Bracelet"].
// It is saved in localStorage, just like the cart.
let likes = JSON.parse(localStorage.getItem("likes")) || [];

const likeCount = document.getElementById("like-count");
const likePanel = document.getElementById("like-panel");
const likeItems = document.getElementById("like-items");

// Read a product's name, price and picture from its card
function getProduct(card) {
    return {
        name:  card.querySelector("h3").textContent,
        price: Number(card.querySelector(".price").textContent.replace(/\D/g, "")),
        image: card.querySelector("img").src
    };
}

// Find the card of a product by its name
function findCard(name) {
    return Array.from(allCards).find(function (card) {
        return card.querySelector("h3").textContent === name;
    });
}

// --- Put a heart button on every product card ---
allCards.forEach(function (card) {
    const name  = card.querySelector("h3").textContent;
    const heart = document.createElement("button");
    heart.className = "like-btn";
    heart.setAttribute("aria-label", "Like " + name);

    heart.addEventListener("click", function () {
        toggleLike(name);
    });

    card.likeButton = heart;   // remember the heart of this card
    card.appendChild(heart);
});

// --- Like or unlike a product ---
function toggleLike(name) {
    if (likes.includes(name)) {
        // Already liked: remove it from the list
        likes = likes.filter(function (n) {
            return n !== name;
        });
        showToast("💔 " + name + " removed from your likes");
    } else {
        // Not liked yet: add it
        likes.push(name);
        showToast("❤️ " + name + " added to your likes");
    }

    localStorage.setItem("likes", JSON.stringify(likes));
    updateLikes();
}

// --- Update the hearts, the number in the nav bar, and the panel ---
function updateLikes() {
    // Hearts on the cards: red if liked, white if not
    allCards.forEach(function (card) {
        const liked = likes.includes(card.querySelector("h3").textContent);
        card.likeButton.textContent = liked ? "♥" : "♡";   // full heart or empty heart
        card.likeButton.classList.toggle("liked", liked);
    });

    // The number in the nav bar
    likeCount.textContent = likes.length;

    // The list in the panel
    let html = "";

    likes.forEach(function (name) {
        const card = findCard(name);
        if (!card) return;      // the product doesn't exist any more: skip it

        const product = getProduct(card);
        html += `
            <div class="cart-item">
                <img src="${product.image}" alt="${product.name}">
                <div class="cart-item-info">
                    <h4>${product.name}</h4>
                    <p>Rs. ${product.price.toLocaleString()}</p>
                    <div class="like-actions">
                        <button class="like-add" data-name="${product.name}">Add to Cart</button>
                        <button class="like-remove" data-name="${product.name}">Remove</button>
                    </div>
                </div>
            </div>
        `;
    });

    if (likes.length === 0) {
        html = `<p class="empty-cart">No liked products yet 🤍<br>Click the heart on a product to like it.</p>`;
    }

    likeItems.innerHTML = html;
}

// --- Buttons inside the panel ---
likeItems.addEventListener("click", function (event) {
    const button = event.target;
    const name = button.dataset.name;
    if (!name) return;

    if (button.classList.contains("like-add")) {
        const product = getProduct(findCard(name));
        addToCart(product.name, product.price, product.image);
    }

    if (button.classList.contains("like-remove")) {
        toggleLike(name);
    }
});

// --- Open and close the panel ---
function openLikes() {
    closeCart();                         // don't show both panels at once
    likePanel.classList.add("open");
    cartOverlay.classList.add("open");
}

function closeLikes() {
    likePanel.classList.remove("open");
    cartOverlay.classList.remove("open");
}

document.getElementById("open-likes").addEventListener("click", function (event) {
    event.preventDefault();
    openLikes();
});

document.getElementById("close-likes").addEventListener("click", closeLikes);
cartOverlay.addEventListener("click", closeLikes);   // clicking the dark background closes it


// ===================================================
// 17. DROP-DOWN MENU (phones)
// ===================================================
const menuToggle = document.getElementById("menu-toggle");
const navMenu    = document.getElementById("nav-menu");

function openMenu() {
    navMenu.classList.add("open");
    menuToggle.textContent = "✕";                          // ☰ becomes ✕
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
}

function closeMenu() {
    navMenu.classList.remove("open");
    menuToggle.textContent = "☰";
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
}

// Tap ☰ to open, tap ✕ to close
menuToggle.addEventListener("click", function () {
    if (navMenu.classList.contains("open")) {
        closeMenu();
    } else {
        openMenu();
    }
});

// Close the menu after choosing a link
navMenu.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
        closeMenu();
    }
});

// Close the menu when tapping anywhere else on the page
document.addEventListener("click", function (event) {
    if (!event.target.closest(".nav-links")) {
        closeMenu();
    }
});


// ===================================================
// 18. START
// ===================================================
goToSlide(0);         // show the first slide and color its dot
startAutoPlay();      // start changing slides
updateLikes();        // show the saved likes
updateCart();         // show the saved cart
setCategory("All");   // color the "All" button and show every product
updateCart();
