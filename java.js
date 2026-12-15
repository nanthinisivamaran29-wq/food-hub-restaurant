

// =====================================
// FOODIE HUB - COMPLETE JAVASCRIPT
// =====================================

// 1. LOAD SAVED DATA
let cart = JSON.parse(localStorage.getItem("foodCart")) || [];
let myOrders = JSON.parse(localStorage.getItem("myOrders")) || [];
let selectedUPIApp = "";


// =====================================
// 2. CART FUNCTIONS
// =====================================

function saveCart() {
    localStorage.setItem("foodCart", JSON.stringify(cart));
    updateCartCount();
    displayCart();
}

function addToCart(name, price) {
    let existing = cart.find(item => item.name === name);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            name: name,
            price: Number(price),
            quantity: 1
        });
    }

    saveCart();
    alert(name + " added to Cart successfully!");
}

// Support both function names
function AddToCart(name, price) {
    addToCart(name, price);
}

function updateCartCount() {
    let count = cart.reduce(
        (sum, item) => sum + Number(item.quantity), 0
    );

    document.querySelectorAll("#cart-count").forEach(element => {
        element.textContent = count;
    });
}

function displayCart() {
    const container = document.getElementById("cart-items");
    const totalElement = document.getElementById("total");

    if (!container || !totalElement) return;

    container.innerHTML = "";

    if (cart.length === 0) {
        container.innerHTML =
            "<p>Your cart is empty! Add some delicious food.</p>";
        totalElement.textContent = "Total: ₹0";
        return;
    }

    let total = 0;

    cart.forEach((item, index) => {
        let subtotal = Number(item.price) * Number(item.quantity);
        total += subtotal;

        const row = document.createElement("div");
        row.className = "cart-row";

        row.innerHTML = `
            <h3>${item.name}</h3>
            <p>Price: ₹${item.price}</p>
            <p>Quantity: ${item.quantity}</p>
            <p>Subtotal: ₹${subtotal}</p>
            <button type="button" onclick="changeQuantity(${index}, -1)">−</button>
            <button type="button" onclick="changeQuantity(${index}, 1)">+</button>
        `;

        container.appendChild(row);
    });

    totalElement.textContent = "Total: ₹" + total;
}

function changeQuantity(index, amount) {
    if (!cart[index]) return;

    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
}

function clearCart() {
    cart = [];
    saveCart();
}


// =====================================
// 3. BUY NOW
// =====================================

function buyNow(name, price) {
    myOrders.push({
        name: name,
        price: Number(price),
        quantity: 1,
        paymentStatus: "Pending"
    });

    localStorage.setItem("myOrders", JSON.stringify(myOrders));

    alert(name + " added to My Orders!");

    window.location.href = "order.html";
}


// Update My Orders count
function updateMyOrders() {
    let count = myOrders.reduce(
        (sum, item) => sum + Number(item.quantity), 0
    );

    document.querySelectorAll("#my-orders-count").forEach(element => {
        element.textContent = count;
    });
}


// Increase or decrease quantity
function changeOrderQty(index, change) {

    if (!myOrders[index]) return;

    myOrders[index].quantity =
        Number(myOrders[index].quantity) + change;

    if (myOrders[index].quantity <= 0) {
        myOrders.splice(index, 1);
    }

    localStorage.setItem("myOrders", JSON.stringify(myOrders));

    displayMyOrders();
    updateMyOrders();
    updateUPIAmount();
}


// Display My Orders
function displayMyOrders() {

    const container = document.getElementById("my-orders-items");

    if (!container) return;

    container.innerHTML = "";

    if (myOrders.length === 0) {
        container.innerHTML = "<p>No orders yet!</p>";
        updateMyOrders();

        const totalElement = document.getElementById("my-orders-total");
        if (totalElement) totalElement.textContent = "My Orders Total: ₹0";

        updateUPIAmount();
        return;
    }

    let total = 0;

    myOrders.forEach((item, index) => {

        let subtotal = Number(item.price) * Number(item.quantity);
        total += subtotal;

        const row = document.createElement("div");
        row.className = "cart-row";

        row.innerHTML = `
            <h3>${item.name}</h3>

            <p>Price: ₹${item.price}</p>

            <div class="quantity-controls">

                <button onclick="changeOrderQty(${index}, -1)">−</button>

                <span>${item.quantity}</span>

                <button onclick="changeOrderQty(${index}, 1)">+</button>

            </div>

            <p>Subtotal: ₹${subtotal}</p>

            <p>Payment Status: ${item.paymentStatus || "Pending"}</p>
        `;

        container.appendChild(row);
    });

    const totalText = document.createElement("h3");
    totalText.id = "my-orders-total";
    totalText.textContent = "My Orders Total: ₹" + total;

    container.appendChild(totalText);

    updateMyOrders();
    updateUPIAmount();
}


// =====================================
// 4. MY ORDERS TOTAL FOR UPI
// =====================================

function getMyOrdersTotal() {

    return myOrders.reduce((sum, item) => {
        return sum + Number(item.price) * Number(item.quantity);
    }, 0);
}


// Update UPI amount
function updateUPIAmount() {

    const total = getMyOrdersTotal();

    const amountElement = document.getElementById("upi-amount");

    if (amountElement) {
        amountElement.textContent = "Amount: ₹" + total;
    }
}


// =====================================
// 5. UPI PAYMENT
// =====================================

function selectUPI(app) {
    selectedUPIApp = app;

    const selectedElement = document.getElementById("selected-app");

    if (selectedElement) {
        selectedElement.textContent =
            "Selected Payment App: " + app;
    }
}


// Show UPI section when UPI is selected
const paymentMethod = document.getElementById("payment-method");

if (paymentMethod) {
    paymentMethod.addEventListener("change", function () {

        const upiSection = document.getElementById("upi-section");

        if (!upiSection) return;

        if (this.value === "UPI") {

            if (myOrders.length === 0) {
                upiSection.style.display = "none";
                alert("Your My Orders list is empty!");
                return;
            }

            upiSection.style.display = "block";
            updateUPIAmount();

        } else {
            upiSection.style.display = "none";
        }
    });
}


// Confirm demo UPI payment
function confirmDemoPayment() {

    if (!selectedUPIApp) {
        alert("Please select Google Pay, PhonePe or Paytm!");
        return;
    }

    const total = getMyOrdersTotal();

    if (total <= 0) {
        alert("Your My Orders list is empty!");
        return;
    }

    // Mark My Orders as paid
    myOrders = myOrders.map(item => ({
        ...item,
        paymentStatus: "Paid"
    }));

    localStorage.setItem("myOrders", JSON.stringify(myOrders));

    const upiSection = document.getElementById("upi-section");
    const successSection = document.getElementById("payment-success");

    if (upiSection) {
        upiSection.style.display = "none";
    }

    if (successSection) {
        successSection.style.display = "block";
    }

    alert(
        "🎉 PAYMENT SUCCESSFUL!\n\n" +
        "Payment App: " + selectedUPIApp +
        "\nAmount: ₹" + total +
        "\n\nThank you for choosing Foodie Hub ❤️"
    );

    // NEW REQUIREMENT:
    // Clear customer details after successful UPI payment
    const customerForm = document.getElementById("order-form");

    if (customerForm) {
        customerForm.reset();
    }

    selectedUPIApp = "";

    displayMyOrders();
    updateMyOrders();
}


// =====================================
// 6. PLACE ORDER
// =====================================

const orderForm = document.getElementById("order-form");

if (orderForm) {

    orderForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const method = document.getElementById("payment-method").value;

        // UPI PAYMENT
        if (method === "UPI") {

            if (myOrders.length === 0) {
                alert("Your My Orders list is empty!");
                return;
            }

            const upiSection = document.getElementById("upi-section");

            if (upiSection) {
                upiSection.style.display = "block";
                updateUPIAmount();
            }

            alert("Please select your UPI app and click Pay Now!");

            return;
        }


        // CASH ON DELIVERY
        if (method === "Cash on Delivery") {

            if (myOrders.length === 0) {
                alert("Your My Orders list is empty!");
                return;
            }

            myOrders = myOrders.map(item => ({
                ...item,
                paymentStatus: "Cash on Delivery"
            }));

            localStorage.setItem("myOrders", JSON.stringify(myOrders));

            alert(
                "✅ ORDER PLACED SUCCESSFULLY!\n\n" +
                "Payment Method: Cash on Delivery\n\n" +
                "Thank you for choosing Foodie Hub ❤️"
            );

            orderForm.reset();

            const upiSection = document.getElementById("upi-section");

            if (upiSection) {
                upiSection.style.display = "none";
            }

            displayMyOrders();
            updateMyOrders();

            return;
        }

        alert("Please select a payment method!");

    });
}


// =====================================
// 7. CONTACT FORM
// =====================================

const contactForm = document.getElementById("contact-form");

if (contactForm) {

    contactForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const message = document.getElementById("contact-message");

        if (message) {
            message.textContent =
                "Thank you! Your feedback has been received (demo).";
        }

        contactForm.reset();

    });
}


// =====================================
// 8. RUN WHEN PAGE LOADS
// =====================================

updateCartCount();
displayCart();
updateMyOrders();
displayMyOrders();
