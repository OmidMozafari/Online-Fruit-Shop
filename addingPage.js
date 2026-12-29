const API = "/api";
const token = localStorage.getItem("fruitShopAdminToken");
const fruitName = document.getElementById("fruitName");
const fruitPrice = document.getElementById("fruitPrice");
const fruitStock = document.getElementById("fruitStock");
const statusText = document.getElementById("adminStatus");
const productList = document.getElementById("adminProductList");

function authHeaders(json = true) {
    const headers = {"Authorization": `Token ${token}`};
    if (json) headers["Content-Type"] = "application/json";
    return headers;
}
async function loadAdminProducts() {
    const response = await fetch(`${API}/products/`);
    if (!response.ok) throw new Error("Could not load products");
    const products = await response.json();
    productList.innerHTML = "";
    products.forEach(product => {
        const li = document.createElement("li");
        li.textContent = `${product.name} — ${product.price} AFN/kg — stock: ${product.stock} kg`;
        productList.appendChild(li);
    });
}
async function checkAdmin() {
    if (!token) {
        statusText.textContent = "Please log in as an administrator first.";
        window.location.href = "/";
        return;
    }
    try {
        const response = await fetch(`${API}/admin/check/`, {headers: authHeaders(false)});
        if (!response.ok) throw new Error("Admin login expired or invalid.");
        statusText.textContent = "Logged in as administrator";
        await loadAdminProducts();
    } catch (error) {
        localStorage.removeItem("fruitShopAdminToken");
        alert(error.message);
        window.location.href = "/";
    }
}
document.getElementById("addProduct").addEventListener("click", async () => {
    const name = fruitName.value.trim();
    const price = Number(fruitPrice.value);
    const stock = Number(fruitStock.value);
    if (!name || price <= 0 || stock < 0 || !Number.isFinite(price) || !Number.isInteger(stock)) {
        alert("Enter a valid product name, price and stock.");
        return;
    }
    try {
        const response = await fetch(`${API}/products/`, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify({name, price: price.toFixed(2), stock, description: "", image_url: ""})
        });
        const data = await response.json();
        if (!response.ok) throw new Error(JSON.stringify(data));
        alert("Product added successfully.");
        fruitName.value = "";
        fruitPrice.value = "";
        await loadAdminProducts();
    } catch (error) {
        alert(`Could not add product: ${error.message}`);
    }
});
document.getElementById("removeProduct").addEventListener("click", async () => {
    const name = fruitName.value.trim();
    if (!name) {
        alert("Enter the product name to remove.");
        return;
    }
    try {
        const response = await fetch(`${API}/products/`);
        const products = await response.json();
        const product = products.find(p => p.name.toLowerCase() === name.toLowerCase());
        if (!product) {
            alert("Product not found.");
            return;
        }
        const deleted = await fetch(`${API}/products/${product.id}/`, {
            method: "DELETE",
            headers: authHeaders(false)
        });
        if (!deleted.ok) throw new Error("Delete failed. Check admin access.");
        alert("Product removed successfully.");
        fruitName.value = "";
        await loadAdminProducts();
    } catch (error) {
        alert(error.message);
    }
});
document.getElementById("logout").addEventListener("click", () => {
    localStorage.removeItem("fruitShopAdminToken");
    window.location.href = "/";
});
document.getElementById("mainPage").addEventListener("click", () => window.location.href = "/");
checkAdmin();
