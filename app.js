const STORAGE_KEY = "shakil_pharmacy_products";
const CART_KEY = "shakil_pharmacy_cart";

const defaultProducts = [
  { id: 1, name: "Paracetamol 500mg Strip", brand: "Generic Care", cat: "medicines", price: 45, old: 65, rating: 4.6, desc: "Effective relief from fever, headache, and mild body pain. Pack of 15 tablets." },
  { id: 2, name: "Vitamin C + Zinc Chewables", brand: "HealthPlus", cat: "vitamins", price: 299, old: 449, rating: 4.5, desc: "Daily immunity booster with Vitamin C and Zinc for energy and recovery." },
  { id: 3, name: "Hydrating Ceramide Cleanser", brand: "DermaCare", cat: "skincare", price: 399, old: 599, rating: 4.7, desc: "Gentle soap-free facial cleanser suitable for sensitive and dry skin." },
  { id: 4, name: "Digital Thermometer Pro", brand: "MediTech", cat: "devices", price: 349, old: 549, rating: 4.4, desc: "Fast 10-second accurate temperature reading with fever alarm and memory." },
  { id: 5, name: "Omega-3 Fish Oil Capsules", brand: "VitalLife", cat: "vitamins", price: 549, old: 799, rating: 4.5, desc: "Supports heart, brain, and joint health. 60 softgel capsules." },
  { id: 6, name: "Antiseptic First-Aid Kit", brand: "SafeAid", cat: "medicines", price: 279, old: 399, rating: 4.3, desc: "Complete home emergency kit with bandages, antiseptic liquid, and gauze." }
];

const catIcons = {
  medicines: "💊",
  vitamins: "🍊",
  skincare: "🧴",
  devices: "🩺"
};

let products = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || defaultProducts;
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
let activeCat = "all";

const grid = document.getElementById("productGrid");
const resultCount = document.getElementById("resultCount");
const cartCount = document.getElementById("cartCount");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const backdrop = document.getElementById("backdrop");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const productModal = document.getElementById("productModal");
const modalBody = document.getElementById("modalBody");

// Auto-sliding banner
const bannerTrack = document.getElementById("bannerTrack");
const bannerDots = document.getElementById("bannerDots");
const totalSlides = bannerTrack.children.length;
let currentSlide = 0;

function renderDots() {
  bannerDots.innerHTML = Array.from({ length: totalSlides }, (_, idx) =>
    `<button class="banner-dot ${idx === currentSlide ? "active" : ""}" data-slide="${idx}" aria-label="Slide ${idx + 1}"></button>`
  ).join("");
  bannerDots.querySelectorAll(".banner-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      currentSlide = Number(dot.dataset.slide);
      updateBanner();
    });
  });
}

function updateBanner() {
  bannerTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
  renderDots();
}

setInterval(() => {
  currentSlide = (currentSlide + 1) % totalSlides;
  updateBanner();
}, 4500);
updateBanner();

function getDiscount(price, old) {
  if (!old || old <= price) return 0;
  return Math.round(((old - price) / old) * 100);
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function renderProducts() {
  const q = searchInput.value.trim().toLowerCase();
  let filtered = products.filter((p) => {
    const matchCat = activeCat === "all" || p.cat === activeCat;
    const matchQ =
      p.name.toLowerCase().includes(q) ||
      (p.brand || "").toLowerCase().includes(q) ||
      p.cat.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const sortBy = sortSelect.value;
  if (sortBy === "price-asc") filtered.sort((a, b) => a.price - b.price);
  if (sortBy === "price-desc") filtered.sort((a, b) => b.price - a.price);
  if (sortBy === "rating") filtered.sort((a, b) => b.rating - a.rating);

  resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? "item" : "items"}`;

  if (filtered.length === 0) {
    grid.innerHTML = `<p class="muted" style="grid-column:1/-1;padding:24px 0;">No products found matching your search.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map((p) => {
      const off = getDiscount(p.price, p.old);
      const icon = catIcons[p.cat] || "🏥";
      return `
        <article class="card">
          ${off > 0 ? `<span class="discount-badge">${off}% OFF</span>` : ""}
          <div class="thumb" onclick="openModal(${p.id})">
            <span class="thumb-icon">${icon}</span>
            <span class="thumb-label">${p.cat}</span>
          </div>
          <div class="brand-txt">${p.brand || "Shakil Pharmacy"}</div>
          <div class="title" onclick="openModal(${p.id})">${p.name}</div>
          <div class="meta">
            <span class="rating">${p.rating} ★</span>
            <span class="price">₹${Number(p.price).toLocaleString("en-IN")}</span>
            ${p.old > p.price ? `<span class="old-price">₹${Number(p.old).toLocaleString("en-IN")}</span>` : ""}
          </div>
          <div class="card-actions">
            <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
            <button class="view-btn" onclick="openModal(${p.id})">View</button>
          </div>
        </article>
      `;
    })
    .join("");
}

window.openModal = function (id) {
  const p = products.find((item) => item.id === id);
  if (!p) return;
  const off = getDiscount(p.price, p.old);
  const icon = catIcons[p.cat] || "🏥";
  modalBody.innerHTML = `
    <div style="text-align:center;background:#eef4ff;border-radius:10px;padding:22px;margin-bottom:14px;">
      <div style="font-size:3rem;">${icon}</div>
      <div class="thumb-label" style="margin-top:6px;">${p.cat}</div>
    </div>
    <div class="brand-txt">${p.brand || "Shakil Pharmacy"}</div>
    <h3 style="margin:4px 0 8px;">${p.name}</h3>
    <div class="meta" style="margin-bottom:10px;">
      <span class="rating">${p.rating} ★</span>
      <span class="price">₹${Number(p.price).toLocaleString("en-IN")}</span>
      ${p.old > p.price ? `<span class="old-price">₹${Number(p.old).toLocaleString("en-IN")}</span>` : ""}
      ${off > 0 ? `<span style="color:#1f8a4c;font-weight:700;font-size:0.84rem;">${off}% OFF</span>` : ""}
    </div>
    <p style="color:#475569;font-size:0.92rem;line-height:1.45;margin-bottom:16px;">
      ${p.desc || "Genuine pharmacy product sourced with quality assurance."}
    </p>
    <button class="add-btn" style="width:100%;" onclick="addToCart(${p.id}); closeModal();">Add to Cart</button>
  `;
  productModal.classList.add("open");
  productModal.setAttribute("aria-hidden", "false");
};

window.closeModal = function () {
  productModal.classList.remove("open");
  productModal.setAttribute("aria-hidden", "true");
};

window.addToCart = function (id) {
  const item = cart.find((entry) => entry.id === id);
  if (item) {
    item.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart();
  renderCart();
  openCart();
};

window.changeQty = function (id, delta) {
  const item = cart.find((entry) => entry.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== id);
  }
  saveCart();
  renderCart();
};

function renderCart() {
  const totalQty = cart.reduce((sum, entry) => sum + entry.qty, 0);
  cartCount.textContent = totalQty;

  if (cart.length === 0) {
    cartItems.innerHTML = `<p class="muted">Your cart is empty.</p>`;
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
            <div class="muted">₹${product.price} each</div>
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
document.getElementById("closeModal").addEventListener("click", closeModal);
backdrop.addEventListener("click", closeCart);
productModal.addEventListener("click", (e) => {
  if (e.target === productModal) closeModal();
});
document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (cart.length === 0) return;
  alert("Demo order placed for Shakil Pharmacy!");
  cart = [];
  saveCart();
  renderCart();
  closeCart();
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);

renderProducts();
renderCart();
