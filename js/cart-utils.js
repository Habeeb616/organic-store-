function getCart() {
    return JSON.parse(localStorage.getItem("organic_cart")) || [];
}

function saveCart(cart) {
    localStorage.setItem("organic_cart", JSON.stringify(cart));
}

function cartCount() {
    return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function showPopup(msg) {
    const popup = document.getElementById("popup");
    if(!popup) return;
    popup.innerText = msg;
    popup.style.display = "block";
    setTimeout(() => popup.style.display = "none", 2000);
}
function updateSavingsBadge() {
    const history = JSON.parse(localStorage.getItem("organic_history")) || [];
    const badge = document.getElementById("savingsBadge");
    const amountSpan = document.getElementById("totalSavedAmount");

    if (history.length === 0) return;

    let lifetimeSavings = 0;

    history.forEach(order => {
        order.items.forEach(item => {
            const p = products.find(prod => prod.name === item.name);
            if (p && p.originalPrice) {
                lifetimeSavings += (p.originalPrice - p.price) * item.qty;
            }
        });
    });

    if (lifetimeSavings > 0) {
        badge.style.display = "inline-block";
        amountSpan.innerText = `₹${lifetimeSavings}`;
    }
}

// Call this on page load
updateSavingsBadge();
function toggleDarkMode() {
    const body = document.body;
    body.classList.toggle("dark-mode");
    
    const isDark = body.classList.contains("dark-mode");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    
    updateThemeButton(isDark);
}

function updateThemeButton(isDark) {
    const btn = document.getElementById("themeBtn");
    if (btn) {
        btn.innerText = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
    }
}

// Check for saved theme on page load
window.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
        updateThemeButton(true);
    }
});
function generateStars(productId, rating) {
    let stars = "";
    for (let i = 1; i <= 5; i++) {
        const activeClass = i <= rating ? "active-star" : "inactive-star";
        stars += `<span class="star ${activeClass}" onclick="saveRating(${productId}, ${i})">★</span>`;
    }
    return stars;
}

function saveRating(productId, stars) {
    let ratings = JSON.parse(localStorage.getItem("organic_ratings")) || {};
    ratings[productId] = stars;
    localStorage.setItem("organic_ratings", JSON.stringify(ratings));
    
    // Immediately update the UI for that product
    const ratingContainer = document.getElementById(`rating-${productId}`);
    if (ratingContainer) {
        ratingContainer.innerHTML = generateStars(productId, stars);
    }
    showPopup("Rating saved! ⭐");
}

function getRating(productId) {
    const ratings = JSON.parse(localStorage.getItem("organic_ratings")) || {};
    return ratings[productId] || 0;
}
function shareStore() {
    const storeName = "Organic Dairy & Vegetables";
    const storeLink = window.location.href; // This automatically gets your website URL
    
    const message = `*Hey!*%0A%0AI've been buying fresh, organic milk and vegetables from *${storeName}* and the quality is amazing. %0A%0ACheck out their store here: %0A${storeLink}%0A%0A🥦🥛 Pure & Fresh!`;

    window.open(`https://wa.me/?text=${message}`);
}