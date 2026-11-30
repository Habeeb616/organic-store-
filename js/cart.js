/* ---------------------------------------------------------
   KHUSHI DAIRY - CART, CHECKOUT & LOYALTY SYSTEM
--------------------------------------------------------- */

const cartItems = document.getElementById("cartItems");
const subtotalEl = document.getElementById("subtotal");
const deliveryEl = document.getElementById("deliveryCharge");
const totalEl = document.getElementById("total");

/* --- SHARED VARIABLES --- */
let discountApplied = 0; // Global variable to track points discount
let userCoords = "";     // Global variable to store GPS coordinates
const allowedPincodes = ["585101", "585102", "585103", "585104"]; 

// Listen for delivery selection changes
document.querySelectorAll('input[name="delivery"]').forEach(r =>
    r.addEventListener("change", renderCart)
);

/**
 * Helper to get cart from LocalStorage
 */
function getCart() {
    return JSON.parse(localStorage.getItem("organic_cart")) || [];
}

/**
 * Helper to save cart to LocalStorage
 */
function saveCart(cart) {
    localStorage.setItem("organic_cart", JSON.stringify(cart));
}

/**
 * Pincode Verification Logic
 */
function checkPincode() {
    const pin = document.getElementById("pincodeInput").value;
    const status = document.getElementById("pincodeStatus");
    const areaSelect = document.getElementById("area");
    const whatsappBtn = document.getElementById("whatsappBtn");

    if (allowedPincodes.includes(pin)) {
        status.innerText = "✅ Area Verified! You can now order.";
        status.style.color = "green";
        areaSelect.style.display = "block";
        
        // UNLOCK THE WHATSAPP BUTTON
        if(whatsappBtn) {
            whatsappBtn.disabled = false;
            whatsappBtn.style.opacity = "1";
        }
    } else {
        status.innerText = "❌ Sorry, we don't deliver to this pincode.";
        status.style.color = "red";
        areaSelect.style.display = "none";
        
        // LOCK THE WHATSAPP BUTTON
        if(whatsappBtn) {
            whatsappBtn.disabled = true;
            whatsappBtn.style.opacity = "0.5";
        }
    }
}

/**
 * GPS Location Logic
 */
function getLocation() {
    const btn = document.getElementById("locationBtn");
    const status = document.getElementById("locationStatus");

    if (navigator.geolocation) {
        btn.innerText = "⏳ Locating...";
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                // Formats a link for Google Maps
                userCoords = `https://www.google.com/maps?q=${lat},${lon}`;
                btn.style.background = "#4CAF50";
                btn.innerText = "✅ Location Captured";
                if(status) status.innerText = "GPS Link will be sent with WhatsApp message.";
            },
            (error) => {
                btn.innerText = "📍 Share GPS Location";
                alert("Please enable GPS/Location access in your browser settings.");
            }
        );
    } else {
        alert("Geolocation is not supported by this browser.");
    }
}

/**
 * Renders the items in the cart and calculates totals
 */
function renderCart() {
    cartItems.innerHTML = "";
    let cart = getCart();

    if (cart.length === 0) {
        cartItems.innerHTML = "<p class='empty-cart'>Your cart is empty</p>";
        subtotalEl.innerText = "";
        deliveryEl.innerText = "";
        totalEl.innerText = "";
        return;
    }

    let subtotal = 0;
    cart.forEach((item, index) => {
        const p = products.find(x => x.id === item.id);
        if (p) {
            let itemTotal = p.price * item.qty;
            subtotal += itemTotal;
            cartItems.innerHTML += `
            <div class="cart-item">
                <h3>${p.name}</h3>
                <p>₹${p.price} × ${item.qty} (${item.frequency}) = ₹${itemTotal}</p>
                <button onclick="removeItemByIndex(${index})">Remove</button>
            </div>`;
        }
    });

    const isDelivery = document.querySelector('input[name="delivery"]:checked').value === "delivery";
    const deliveryCharge = isDelivery ? 30 : 0;
    
    const finalTotal = (subtotal + deliveryCharge) - discountApplied;
    
    subtotalEl.innerText = `Subtotal: ₹${subtotal}`;
    deliveryEl.innerText = `Delivery Charge: ₹${deliveryCharge}`;
    
    if (discountApplied > 0) {
        totalEl.innerHTML = `
            <span style="color: #e74c3c;">Discount: -₹${discountApplied}</span><br>
            Total: ₹${finalTotal}`;
    } else {
        totalEl.innerText = `Total: ₹${finalTotal}`;
    }

    const vacation = JSON.parse(localStorage.getItem("dairy_vacation"));
    if (vacation) {
        const warning = document.createElement("div");
        warning.innerHTML = `
            <div style="background: #fff3e0; color: #e65100; padding: 10px; border-radius: 5px; margin-bottom: 10px; font-size: 0.8rem; border-left: 5px solid #ff9800;">
                ⚠️ <b>Note:</b> You have a delivery pause set from ${vacation.start} to ${vacation.end}.
            </div>`;
        cartItems.prepend(warning);
    }

    const availPoints = localStorage.getItem("dairy_points") || 0;
    const availPointsEl = document.getElementById("availPoints");
    if (availPointsEl) availPointsEl.innerText = availPoints;
}

function removeItemByIndex(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
}

function applyPoints() {
    const points = parseInt(localStorage.getItem("dairy_points")) || 0;
    if (points <= 0) return alert("You don't have any points yet!");

    discountApplied = points; 
    alert(`₹${discountApplied} discount applied to your order!`);
    
    const redeemBtn = document.getElementById("redeemBtn");
    if (redeemBtn) {
        redeemBtn.disabled = true;
        redeemBtn.innerText = "Discount Applied!";
        redeemBtn.style.background = "#ccc";
    }
    renderCart();
}

/**
 * Process Order and Build WhatsApp Message
 */
function orderWhatsApp() {
    const pin = document.getElementById("pincodeInput").value;
    const area = document.getElementById("area").value;
    const deliveryType = document.querySelector('input[name="delivery"]:checked').value;
    
    if (deliveryType === "delivery") {
        if (!allowedPincodes.includes(pin)) {
            alert("Please enter a valid delivery pincode first.");
            return;
        }
        if (area === "") {
            alert("Please select a delivery area.");
            return;
        }
    }

    let cart = getCart();
    if (cart.length === 0) return alert("Your cart is empty!");

    let subtotal = 0;
    let itemsList = [];

    cart.forEach(item => {
        const p = products.find(x => x.id === item.id);
        if (p) {
            const itemTotal = p.price * item.qty;
            subtotal += itemTotal;
            itemsList.push({
                name: p.name,
                qty: item.qty,
                freq: item.frequency,
                price: itemTotal
            });
        }
    });

    const deliveryCharge = deliveryType === "delivery" ? 30 : 0;
    const finalTotal = (subtotal + deliveryCharge) - discountApplied;

    const orderRecord = {
        date: new Date().toLocaleString(),
        items: itemsList,
        total: finalTotal,
        discount: discountApplied,
        type: deliveryType,
        area: area || 'Pickup',
        pincode: pin || 'N/A'
    };
    
    let history = JSON.parse(localStorage.getItem("organic_history")) || [];
    history.unshift(orderRecord);
    localStorage.setItem("organic_history", JSON.stringify(history));

    const pointsEarned = Math.floor(finalTotal / 100); 
    let userPoints = parseInt(localStorage.getItem("dairy_points")) || 0;

    if (discountApplied > 0) userPoints = 0; 
    userPoints += pointsEarned;
    localStorage.setItem("dairy_points", userPoints);

    // BUILD WHATSAPP MESSAGE
    let message = `*Order from Khushi Dairy*%0A`;
    message += `*Date:* ${orderRecord.date}%0A`;
    message += `*Pincode:* ${orderRecord.pincode}%0A`;
    message += `*Area:* ${orderRecord.area}%0A`;
    
    if (userCoords !== "") {
        message += `*Exact Location:* ${userCoords}%0A`;
    }

    message += `%0A*Items ordered:*%0A`;
    itemsList.forEach(i => {
        const freqText = i.freq !== "once" ? ` [Sub: ${i.freq}]` : "";
        message += `• ${i.name} x ${i.qty}${freqText} (₹${i.price})%0A`;
    });

    if (discountApplied > 0) message += `%0A*Discount Applied:* -₹${discountApplied}`;
    message += `%0A*Delivery:* ₹${deliveryCharge}`;
    message += `%0A*Total to Pay: ₹${finalTotal}*`;
    message += `%0A%0A*Points Earned this order:* ${pointsEarned}`;

    window.open(`https://wa.me/917411110984?text=${message}`);
    
    setTimeout(() => {
        localStorage.removeItem("organic_cart");
        alert(`Order sent! You earned ${pointsEarned} new reward points!`);
        window.location.href = 'index.html';
    }, 1500);
}

// Initial render
renderCart();