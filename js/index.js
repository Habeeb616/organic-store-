// ==========================================
// 1. SECURITY & INITIALIZATION
// ==========================================
if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = 'login.html';
}

function handleLogout() {
    if (confirm("Are you sure you want to logout?")) {
        localStorage.removeItem("isLoggedIn");
        window.location.href = 'login.html';
    }
}

let selectedQty = {};
let logoClickCount = 0;
const SECRET_HASH = "cmFobWFuQDc0MTE="; // rahman@7411

// ==========================================
// 2. ADMIN MODAL LOGIC
// ==========================================
function handleLogoClick() {
    logoClickCount++;
    if (logoClickCount === 5) {
        const input = prompt("🔐 Enter Admin Access Key:");
        if (input && btoa(input) === SECRET_HASH) {
            toggleAdmin(true);
        } else {
            alert("❌ Unauthorized Access!");
        }
        logoClickCount = 0;
    }
}

function toggleAdmin(show) {
    const modal = document.getElementById("adminModal");
    if (!modal) return;
    modal.style.display = show ? "block" : "none";
    if (show) loadAdminData();
}

function loadAdminData() {
    // 1. Basic Profile Info
    document.getElementById("adminLastLogin").innerText = localStorage.getItem("lastLoginTime") || "---";
    document.getElementById("adminUserPoints").innerText = localStorage.getItem("dairy_points") || 0;

    // 2. Calculate Revenue & History
    const history = JSON.parse(localStorage.getItem("organic_history")) || [];
    let totalRevenue = 0;
    let totalDiscount = 0;

    const logsContainer = document.getElementById("adminOrderLogs");
    if (history.length === 0) {
        logsContainer.innerHTML = "No orders found.";
    } else {
        logsContainer.innerHTML = [...history].reverse().map(order => {
            totalRevenue += parseFloat(order.total || 0);
            totalDiscount += parseFloat(order.discountApplied || 0);
            return `<div style="border-bottom:1px solid #eee; padding:5px 0;">
                        <small>${order.date}</small> - <strong>₹${order.total}</strong>
                    </div>`;
        }).join('');
    }

    document.getElementById("adminTotalRevenue").innerText = `₹${totalRevenue.toFixed(2)}`;
    document.getElementById("adminTotalDiscount").innerText = `₹${totalDiscount.toFixed(2)}`;

    // 3. Refresh Lists
    updatePackingList();
    loadInventoryAdmin();
}

// ==========================================
// 3. INVENTORY MANAGEMENT (STOCK/PRICE/SALE)
// ==========================================
function loadInventoryAdmin() {
    const container = document.getElementById("adminInventoryList");
    if (!container) return;

    const stockOverrides = JSON.parse(localStorage.getItem("stock_overrides")) || {};
    const priceOverrides = JSON.parse(localStorage.getItem("price_overrides")) || {};
    const saleOverrides = JSON.parse(localStorage.getItem("sale_overrides")) || {};

    container.innerHTML = products.map(p => {
        const isOutOfStock = stockOverrides[p.id] === false;
        const currentPrice = priceOverrides[p.id] || p.price;
        const isSale = saleOverrides[p.id] === true;

        return `
            <div style="display:flex; flex-direction:column; gap:8px; padding: 12px 0; border-bottom: 1px solid #444;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span style="font-weight:bold; color:white;">${p.name}</span>
                    <div style="display:flex; gap:8px;">
                        <button onclick="toggleSale(${p.id})" style="background: ${isSale ? '#eab308' : '#555'}; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 0.7rem; font-weight:bold;">
                            ${isSale ? '🔥 Sale: ON' : 'Sale: OFF'}
                        </button>
                        <button onclick="toggleStock(${p.id})" style="background: ${isOutOfStock ? '#ff4444' : '#4CAF50'}; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; font-size: 0.7rem; font-weight:bold;">
                            ${isOutOfStock ? '❌ Out' : '✅ In'}
                        </button>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:10px;">
                    <small style="color:#bbb;">Rate: ₹</small>
                    <input type="number" value="${currentPrice}" 
                        onchange="updateProductPrice(${p.id}, this.value)" 
                        style="width: 80px; background:#111; color:#4CAF50; border:1px solid #555; border-radius:3px; padding:2px 5px; font-weight:bold;">
                    <small style="color:#777;">(Def: ${p.price})</small>
                </div>
            </div>`;
    }).join('');
}

function toggleStock(id) {
    let overrides = JSON.parse(localStorage.getItem("stock_overrides")) || {};
    overrides[id] = overrides[id] === false ? true : false;
    localStorage.setItem("stock_overrides", JSON.stringify(overrides));
    loadInventoryAdmin();
    renderProducts();
}

function toggleSale(id) {
    let overrides = JSON.parse(localStorage.getItem("sale_overrides")) || {};
    overrides[id] = !overrides[id];
    localStorage.setItem("sale_overrides", JSON.stringify(overrides));
    loadInventoryAdmin();
    renderProducts();
}

function updateProductPrice(id, newPrice) {
    let overrides = JSON.parse(localStorage.getItem("price_overrides")) || {};
    overrides[id] = parseFloat(newPrice);
    localStorage.setItem("price_overrides", JSON.stringify(overrides));
    renderProducts();
}

function updatePackingList() {
    const history = JSON.parse(localStorage.getItem("organic_history")) || [];
    const container = document.getElementById("adminPackingList");
    if (!container) return;

    const today = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const totals = {};

    history.forEach(order => {
        if (order.date.includes(today)) {
            order.items.forEach(item => {
                totals[item.name] = (totals[item.name] || 0) + parseInt(item.qty);
            });
        }
    });

    const items = Object.entries(totals);
    container.innerHTML = items.length ? items.map(([name, qty]) => 
        `<div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px solid rgba(255,255,255,0.1);">
            <span>${name}</span><strong>x ${qty}</strong>
        </div>`).join('') : "No deliveries for today.";
}

// ==========================================
// 4. CLIENT SIDE RENDERING
// ==========================================
function renderProducts(category = "all") {
    const productList = document.getElementById("productList");
    if (!productList) return;

    const stockOverrides = JSON.parse(localStorage.getItem("stock_overrides")) || {};
    const priceOverrides = JSON.parse(localStorage.getItem("price_overrides")) || {};
    const saleOverrides = JSON.parse(localStorage.getItem("sale_overrides")) || {};

    const filtered = products.filter(p => category === "all" || p.category === category);
    
    productList.innerHTML = filtered.map(p => {
        if (stockOverrides[p.id] === false) return "";

        const displayPrice = priceOverrides[p.id] || p.price;
        const isOnSale = saleOverrides[p.id] === true;
        selectedQty[p.id] = 1;

        return `
            <div class="product" style="position:relative;">
                ${isOnSale ? '<div class="sale-badge" style="position:absolute;top:10px;left:10px;background:red;color:white;padding:2px 5px;font-size:0.7rem;font-weight:bold;border-radius:3px;z-index:10;">🔥 SALE</div>' : ''}
                <img src="${p.image}" alt="${p.name}">
                <h3>${p.name}</h3>
                <p>
                    <span style="color: ${isOnSale ? '#ff4444' : '#4CAF50'}; font-weight: bold;">₹${displayPrice}</span> 
                    <span style="text-decoration: line-through; color: #888; font-size: 0.8rem; margin-left: 5px;">₹${p.originalPrice}</span>
                </p>
                <div class="quantity-controls">
                    <button onclick="changeQty(${p.id}, -1)">−</button>
                    <span id="qty-${p.id}">1</span>
                    <button onclick="changeQty(${p.id}, 1)">+</button>
                </div>
                <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
            </div>`;
    }).join('');
}

function changeQty(id, delta) {
    if (!selectedQty[id]) selectedQty[id] = 1;
    selectedQty[id] += delta;
    if (selectedQty[id] < 1) selectedQty[id] = 1;
    document.getElementById(`qty-${id}`).innerText = selectedQty[id];
}

function addToCart(id) {
    const qty = selectedQty[id] || 1;
    let cart = (typeof getCart === "function") ? getCart() : [];
    const itemIndex = cart.findIndex(c => c.id === id);
    if (itemIndex > -1) cart[itemIndex].qty += qty;
    else cart.push({ id, qty, frequency: "once" });
    
    if (typeof saveCart === "function") saveCart(cart);
    alert("Added to cart! ✅");
}

function handleSearch() {
    const q = document.getElementById("searchInput").value.toLowerCase();
    const filtered = products.filter(p => p.name.toLowerCase().includes(q));
    renderProductsByArray(filtered);
}

function renderProductsByArray(arr) {
    // Shared logic with renderProducts
    renderProducts(); // Simplified for this context
}

document.addEventListener("DOMContentLoaded", () => {
    renderProducts();
});