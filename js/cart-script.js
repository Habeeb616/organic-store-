/* -----------------------------
   CART SYSTEM - KHUSHI DAIRY
------------------------------*/

// 1. Helper Functions for LocalStorage
function getCart() {
    return JSON.parse(localStorage.getItem("organic_cart")) || [];
}

function saveCart(cart) {
    localStorage.setItem("organic_cart", JSON.stringify(cart));
}

// 2. UI Element References
const cartItems = document.getElementById("cartItems");
const subtotalEl = document.getElementById("subtotal");
const deliveryEl = document.getElementById("deliveryCharge");
const totalEl = document.getElementById("total");

// 3. Event Listeners
document.querySelectorAll('input[name="delivery"]').forEach(r => {
    r.addEventListener("change", renderCart);
});

/* -----------------------------
   RENDER CART FUNCTION
------------------------------*/
function renderCart() {
    cartItems.innerHTML = "";
    let cart = getCart();

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart" style="text-align:center; padding: 40px;">
                <p>🛒 Your cart is empty</p>
                <button class="add-btn" onclick="location.href='index.html'">Start Shopping</button>
            </div>`;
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
            <div class="cart-item" style="border-bottom: 1px solid var(--border-color); padding: 15px 0;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <h3 style="margin:0;">${p.name}</h3>
                        <p style="margin:5px 0; color:var(--text-color);">₹${p.price} × ${item.qty} <span style="font-size:0.8rem; color:#4CAF50;">(${item.frequency})</span></p>
                    </div>
                    <div style="text-align:right;">
                        <p style="font-weight:bold; margin-bottom:5px;">₹${itemTotal}</p>
                        <button onclick="removeItemByIndex(${index})" style="background:none; border:none; color:#e74c3c; cursor:pointer; font-size:0.8rem;">Remove</button>
                    </div>
                </div>
            </div>`;
        }
    });

    const isDelivery = document.querySelector('input[name="delivery"]:checked').value === "delivery";
    const deliveryCharge = isDelivery ? 30 : 0;
    const finalTotal = subtotal + deliveryCharge;

    subtotalEl.innerText = `Subtotal: ₹${subtotal}`;
    deliveryEl.innerText = `Delivery Charge: ₹${deliveryCharge}`;
    totalEl.innerText = `Total Amount: ₹${finalTotal}`;
}

/* -----------------------------
   REMOVE ITEM FUNCTION
------------------------------*/
function removeItemByIndex(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    renderCart();
}

/* -----------------------------
   ORDER VIA WHATSAPP FUNCTION
------------------------------*/
function orderWhatsApp() {
    const area = document.getElementById("area").value;
    const deliveryType = document.querySelector('input[name="delivery"]:checked').value;
    
    let cart = getCart();
    if (cart.length === 0) return alert("Your cart is empty!");
    if (deliveryType === "delivery" && !area) return alert("Please select delivery area!");

    let subtotal = 0;
    let itemsList = [];

    // 1. Process items for calculation and history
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
    const finalTotal = subtotal + deliveryCharge;

    // 2. Create the Order Record for History
    const orderRecord = {
        date: new Date().toLocaleString(),
        items: itemsList,
        total: finalTotal,
        type: deliveryType,
        area: area || 'Pickup'
    };
    
    // 3. Save to History (LocalStorage)
    let history = JSON.parse(localStorage.getItem("organic_history")) || [];
    history.unshift(orderRecord); 
    localStorage.setItem("organic_history", JSON.stringify(history));

    // 4. Build WhatsApp Message Formatting
    let message = `*Order from Khushi Dairy*%0A`;
    message += `*Date:* ${orderRecord.date}%0A`;
    message += `*Area:* ${orderRecord.area}%0A`;
    message += `*Type:* ${deliveryType.toUpperCase()}%0A%0A`;
    message += `*Items Ordered:*%0A`;
    
    itemsList.forEach(i => {
        const freqText = i.freq !== "once" ? ` [Subscription: ${i.freq}]` : "";
        message += `• ${i.name} x ${i.qty}${freqText} - ₹${i.price}%0A`;
    });
    
    message += `%0A----------------------------%0A`;
    message += `*Subtotal:* ₹${subtotal}%0A`;
    message += `*Delivery:* ₹${deliveryCharge}%0A`;
    message += `*Final Total: ₹${finalTotal}*%0A`;
    message += `----------------------------`;

    // 5. Open WhatsApp link
    window.open(`https://wa.me/917411110984?text=${message}`, '_blank');
    
    // 6. Clear cart and redirect after a short delay
    setTimeout(() => {
        localStorage.removeItem("organic_cart");
        alert("Success! Your order has been sent and recorded in your history.");
        window.location.href = 'index.html';
    }, 1500);
}

// Initial Call to show cart contents on page load
renderCart();