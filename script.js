const API = "/api";
const productList = document.getElementById("productList");
const productName = document.getElementById("productName");
const productQuantity = document.getElementById("productQuantity");
const totalElement = document.getElementById("total");
const finalList = document.getElementById("finalList");
const finalTotalValue = document.getElementById("FinalTotalValue");
const purchaseList = document.getElementById("purchaseList");
const userIcon = document.getElementById("userIcon");
const adminForm = document.getElementById("adminSmallPage");
const adminPanel = document.getElementById("adminSmallPage");
const loadingProducts = document.getElementById("loadingProducts");
const productNameError = document.getElementById("productNameError");
const invalidNumberError = document.getElementById("invalidNumberError");
const stopPurchasingError = document.getElementById("stopPurchasingError");

let products = [];
let cart = JSON.parse(localStorage.getItem("fruitShopCart") || "[]");

function money(value) {
    return Number(value).toLocaleString("en-US", {maximumFractionDigits: 2});
}
function saveCart() {
    localStorage.setItem("fruitShopCart", JSON.stringify(cart));
}
function cartTotal() {
    return cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
}
function renderProducts() {
    productList.innerHTML = "";
    document.getElementById("availableProducts").innerHTML = "";
    products.forEach(product => {
        const li = document.createElement("li");
        li.className = "productItem";
        li.innerHTML = `<span class="name"></span><span class="price"></span><span class="currency">AFN</span>`;
        li.querySelector(".name").textContent = product.name;
        li.querySelector(".price").textContent = money(product.price);
        productList.appendChild(li);

        const option = document.createElement("option");
        option.value = product.name;
        document.getElementById("availableProducts").appendChild(option);
    });
    loadingProducts.hidden = true;
}
async function loadProducts() {
    try {
        const response = await fetch(`${API}/products/`);
        if (!response.ok) throw new Error("Could not load products");
        products = await response.json();
        renderProducts();
    } catch (error) {
        loadingProducts.textContent = "Could not connect to Django. Make sure the server is running.";
        console.error(error);
    }
}
function renderCart() {
    purchaseList.innerHTML = "";
    finalList.innerHTML = "";
    let total = 0;
    cart.forEach((item, index) => {
        const line = Number(item.price) * item.quantity;
        total += line;

        const currentLi = document.createElement("li");
        currentLi.innerHTML = `<span></span><span class="pricePurchaseList"></span>`;
        currentLi.querySelector("span").textContent = `${item.name} × ${item.quantity} kg`;
        currentLi.querySelector(".pricePurchaseList").textContent = `${money(line)} AFN`;
        purchaseList.appendChild(currentLi);

        const finalLi = document.createElement("li");
        finalLi.className = "finalCartItems";
        finalLi.innerHTML = `<span></span><span class="pricePurchaseList"></span><button class="removeBtn" type="button" data-index="${index}">❌</button>`;
        finalLi.querySelector("span").textContent = `${item.name} × ${item.quantity} kg`;
        finalLi.querySelector(".pricePurchaseList").textContent = `${money(line)} AFN`;
        finalList.appendChild(finalLi);
    });
    totalElement.textContent = money(total);
    finalTotalValue.textContent = `${money(total)} AFN`;
}
document.getElementById("addToCart").addEventListener("click", () => {
    const name = productName.value.trim().toLowerCase();
    const quantity = Number(productQuantity.value);
    const product = products.find(p => p.name.toLowerCase() === name);

    productNameError.style.visibility = "hidden";
    invalidNumberError.style.visibility = "hidden";
    if (!product) {
        productNameError.style.visibility = "visible";
        return;
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
        invalidNumberError.style.visibility = "visible";
        return;
    }
    cart.push({product: product.id, name: product.name, price: Number(product.price), quantity});
    saveCart();
    renderCart();
    productName.value = "";
    productQuantity.value = "";
});
document.getElementById("stopPurchasing").addEventListener("click", () => {
    if (!cart.length) {
        stopPurchasingError.style.visibility = "visible";
        setTimeout(() => stopPurchasingError.style.visibility = "hidden", 1800);
        return;
    }
    stopPurchasingError.style.visibility = "hidden";
    document.getElementById("finalTitle").scrollIntoView({behavior: "smooth"});
});
finalList.addEventListener("click", event => {
    const button = event.target.closest(".removeBtn");
    if (!button) return;
    cart.splice(Number(button.dataset.index), 1);
    saveCart();
    renderCart();
});

userIcon.addEventListener("click", () => {
    adminPanel.style.display = adminPanel.style.display === "flex" ? "none" : "flex";
});
adminForm.addEventListener("submit", async event => {
    event.preventDefault();
    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value;
    const userError = document.getElementById("adminUsernameError");
    const passError = document.getElementById("adminPasswordError");
    userError.style.display = "none";
    passError.style.display = "none";
    try {
        const response = await fetch(`${API}/admin/login/`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({username, password})
        });
        const data = await response.json();
        if (!response.ok) {
            userError.textContent = data.detail || "Invalid username or password";
            userError.style.display = "block";
            return;
        }
        localStorage.setItem("fruitShopAdminToken", data.token);
        window.location.href = "/adding/";
    } catch (error) {
        alert("Cannot connect to Django server.");
    }
});
renderCart();
loadProducts();
