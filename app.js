const products = [
  { id: 1, name: "Paracetamol 500mg Strip", cat: "medicines", price: 45, old: 65, rating: 4.6 },
  { id: 2, name: "Vitamin C + Zinc Chewables", cat: "vitamins", price: 299, old: 449, rating: 4.5 },
  { id: 3, name: "Hydrating Ceramide Cleanser", cat: "skincare", price: 399, old: 599, rating: 4.7 },
  { id: 4, name: "Digital Thermometer Pro", cat: "devices", price: 349, old: 549, rating: 4.4 },
  { id: 5, name: "Omega-3 Fish Oil Capsules", cat: "vitamins", price: 549, old: 799, rating: 4.5 },
  { id: 6, name: "Antiseptic First-Aid Kit", cat: "medicines", price: 279, old: 399, rating: 4.3 }
];

let activeCat = "all";
let cart = JSON.parse(localStorage.getItem("shakil_pharmacy_cart") || "[]");

const grid = document.getElementById("productGrid");
const resultCount = document.getElementById("resultCount");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const backdrop = document.getElementById("backdrop");
const searchInput = document.getElementById("searchInput");

function saveCart() {
  localStorage.setItem("shakil_pharmacy_cart", JSON.stringify(cart));
}

function renderProducts() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchCat = activeCat === "all" || p.cat === activeCat;
    const matchQ = p.name.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  resultCount.textContent = `${filtered.length} items`;
  grid.innerHTML = filtered
    .map(
      (p, idx) => `
      <article class="card" style="animation-delay: ${idx * 45}ms">
        <div class="thumb">${p.cat.toUpperCase()}</div>
        <div class="title">${p.name}</div>
        <div class="meta">
          <span class="rating">${p.rating} ★</span>
          <span class="price">₹${p.price.toLocaleString("en-IN")}</span>
          <span class="old-price">₹${p.old.toLocaleString("en-IN")}</span>
        </div>
        <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
      </article>
    `
    )
    .join("");
}

function addToCart(id) {
  const item = cart.find((entry) => entry.id === id);
  if (item) {
    item.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart();
  renderCart();
  openCart();
}

function changeQty(id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== id);
  }
  saveCart();
  renderCart();
}

function renderCart() {
  const totalQty = cart.reduce((sum, entry) => sum + entry.qty, 0);
  cartCount.textContent = totalQty;

  if (cart.length === 0) {
    cartItems.innerHTML = `<p style="color:#6e737b;">Your cart is empty.</p>`;
    cartTotal.textContent = "₹0";
    return;
  }

  let totalPrice = 0;
  cartItems.innerHTML = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.id);
      if (!product) return "";
      totalPrice += product.price * entry.qty;
      return `
        <div class="cart-item">
          <div>
            <strong>${product.name}</strong>
            <div style="font-size:0.85rem;color:#6e737b;">₹${product.price} each</div>
          </div>
          <div class="qty-controls">
            <button onclick="changeQty(${product.id}, -1)">-</button>
            <span>${entry.qty}</span>
            <button onclick="changeQty(${product.id}, 1)">+</button>
          </div>
        </div>
      `;
    })
    .join("");

  cartTotal.textContent = `₹${totalPrice.toLocaleString("en-IN")}`;
}

function openCart() {
  cartDrawer.classList.add("open");
  backdrop.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  backdrop.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector(".cat-btn.active").classList.remove("active");
    btn.classList.add("active");
    activeCat = btn.dataset.cat;
    renderProducts();
  });
});

document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) return;
  alert("Demo order placed for Shakil Pharmacy!");
  cart = [];
  saveCart();
  renderCart();
  closeCart();
});

searchInput.addEventListener("input", renderProducts);

renderProducts();
renderCart();
