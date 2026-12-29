const API = "/api";
const form = document.getElementById("checkoutForm");
const message = document.getElementById("checkoutMessage");
const cart = JSON.parse(localStorage.getItem("fruitShopCart") || "[]");
const total = cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
document.getElementById("checkoutTotal").textContent = `${total.toLocaleString("en-US")} AFN`;

form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!cart.length) {
        message.textContent = "Your cart is empty. Return to the shop and add products.";
        return;
    }
    const customerName = `${document.getElementById("firstName").value.trim()} ${document.getElementById("lastName").value.trim()}`.trim();
    const payload = {
        customer_name: customerName,
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        items: cart.map(item => ({product: item.product, quantity: item.quantity}))
    };
    const submit = document.getElementById("submiButton");
    submit.disabled = true;
    message.textContent = "Submitting your order...";
    try {
        const response = await fetch(`${API}/orders/`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(JSON.stringify(data));
        localStorage.removeItem("fruitShopCart");
        message.textContent = `Order #${data.id} saved successfully. Total: ${data.total} AFN. Status: ${data.status}.`;
        form.reset();
        document.getElementById("checkoutTotal").textContent = "0 AFN";
    } catch (error) {
        message.textContent = `Order could not be saved: ${error.message}`;
    } finally {
        submit.disabled = false;
    }
});
document.getElementById("mainPageButton").addEventListener("click", () => window.location.href = "/");
