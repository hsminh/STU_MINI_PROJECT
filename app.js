/* app.js - Logic xử lý hiển thị sản phẩm, bộ lọc, giỏ hàng và thanh toán */

// Dữ liệu sản phẩm mẫu
// app.js

const products = [
    {
        id: 1,
        name: "Bàn phím cơ",
        price: 850000,
        image: "images/banphimco.jpg",
        description: "Bàn phím cơ gaming, switch Blue, LED RGB, gõ cực sướng.",
        category: "Phụ kiện"
    },
    {
        id: 2,
        name: "Đồng hồ thông minh Imilab W01",
        price: 1290000,
        image: "images/imilab-w01-black.png",
        description: "Smartwatch Imilab W01, màn hình 1.69 inch, theo dõi sức khỏe.",
        category: "Thiết bị đeo"
    },
    {
        id: 3,
        name: "Loa Bluetooth",
        price: 590000,
        image: "images/loablutooth.jpg",
        description: "Loa Bluetooth mini, âm thanh sống động, pin 10 giờ.",
        category: "Âm thanh"
    },
    {
        id: 4,
        name: "Chuột Logitech",
        price: 450000,
        image: "images/logitech.png",
        description: "Chuột Logitech không dây, DPI cao, pin siêu lâu.",
        category: "Phụ kiện"
    },
    {
        id: 5,
        name: "Cục sạc nhanh",
        price: 320000,
        image: "images/sacnhanh.jpg",
        description: "Cục sạc nhanh 20W, hỗ trợ sạc nhanh cho điện thoại, máy tính bảng.",
        category: "Phụ kiện"
    },
    {
        id: 6,
        name: "Tai nghe Sony CH-CH520",
        price: 1390000,
        image: "images/tai-nghe-sony-ch-ch520-cuongphanvn-14.webp",
        description: "Tai nghe chụp tai Sony CH-CH520, âm trầm mạnh mẽ, pin 50 giờ.",
        category: "Âm thanh"
    },
    {
        id: 7,
        name: "Tai nghe in-ear",
        price: 199000,
        image: "images/tainge.jpg",
        description: "Tai nghe in-ear chất lượng cao, âm thanh rõ ràng, đeo thoải mái.",
        category: "Âm thanh"
    }
];


// Truy xuất phần tử DOM
const productListEl = document.getElementById("product-list");
const searchInputEl = document.getElementById("search-input");
const priceMinEl = document.getElementById("price-min");
const priceMaxEl = document.getElementById("price-max");
const sortSelectEl = document.getElementById("sort-select");
const resetButtonEl = document.getElementById("filter-reset");
const overlayEl = document.getElementById("overlay");
const cartButtonEl = document.querySelector(".cart-button");
const cartSidebarEl = document.getElementById("cart-sidebar");
const cartCloseButtonEl = document.getElementById("cart-close");
const cartItemsEl = document.getElementById("cart-items");
const cartCountEl = document.getElementById("cart-count");
const cartTotalEl = document.getElementById("cart-total");
const checkoutButtonEl = document.getElementById("checkout-button");
const checkoutModalEl = document.getElementById("checkout-modal");
const checkoutCloseEl = document.getElementById("checkout-close");
const checkoutFormEl = document.getElementById("checkout-form");
const checkoutSuccessEl = document.getElementById("checkout-success");

const productModalEl = document.getElementById("product-modal");
const modalCloseEl = document.getElementById("modal-close");
const modalImageEl = document.getElementById("modal-image");
const modalTitleEl = document.getElementById("modal-title");
const modalDescriptionEl = document.getElementById("modal-description");
const modalPriceEl = document.getElementById("modal-price");
const modalAddToCartEl = document.getElementById("modal-add-to-cart");

// Trạng thái lọc
let filters = {
  search: "",
  priceMin: null,
  priceMax: null,
  sort: "default"
};

// Trạng thái giỏ hàng, khởi tạo từ localStorage
let cartState = loadCartFromStorage();

/* ----------------- Helpers ----------------- */
function formatCurrency(value) {
  return value.toLocaleString("vi-VN", { style: "currency", currency: "VND" });
}

function toggleOverlay(show) {
  if (show) {
    overlayEl.hidden = false;
  } else {
    overlayEl.hidden = true;
  }
}

function openModal(modalEl) {
  modalEl.classList.add("show");
  toggleOverlay(true);
  modalEl.setAttribute("aria-hidden", "false");
}

function closeModal(modalEl) {
  modalEl.classList.remove("show");
  toggleOverlay(false);
  modalEl.setAttribute("aria-hidden", "true");
}

/* ----------------- Render sản phẩm ----------------- */
function renderProducts(list) {
  productListEl.innerHTML = "";

  if (list.length === 0) {
    productListEl.innerHTML = `
      <div class="empty-state">
        Không tìm thấy sản phẩm phù hợp.
      </div>
    `;
    return;
  }

  list.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.tabIndex = 0; // hỗ trợ focus bằng phím
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `Xem chi tiết ${product.name}`);

    card.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div class="product-content">
        <h3 class="product-title">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">${formatCurrency(product.price)}</span>
          <button class="primary-button add-to-cart" data-id="${product.id}">
            Thêm vào giỏ
          </button>
        </div>
      </div>
    `;

    // Mở chi tiết khi click vào card (trừ nút add-to-cart)
    card.addEventListener("click", (event) => {
      if (!(event.target instanceof HTMLButtonElement)) {
        openProductModal(product);
      }
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        openProductModal(product);
      }
    });

    productListEl.appendChild(card);
  });
}

/* ----------------- Modal sản phẩm ----------------- */
function openProductModal(product) {
  modalImageEl.src = product.image;
  modalImageEl.alt = product.name;
  modalTitleEl.textContent = product.name;
  modalDescriptionEl.textContent = product.description;
  modalPriceEl.textContent = formatCurrency(product.price);
  modalAddToCartEl.dataset.id = product.id;
  openModal(productModalEl);
}

/* ----------------- Lọc & sắp xếp ----------------- */
function getFilteredProducts() {
  let filtered = [...products];

  if (filters.search) {
    const keyword = filters.search.toLowerCase();
    filtered = filtered.filter((product) =>
      product.name.toLowerCase().includes(keyword)
    );
  }

  if (filters.priceMin !== null) {
    filtered = filtered.filter((product) => product.price >= filters.priceMin);
  }

  if (filters.priceMax !== null) {
    filtered = filtered.filter((product) => product.price <= filters.priceMax);
  }

  switch (filters.sort) {
    case "asc":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "desc":
      filtered.sort((a, b) => b.price - a.price);
      break;
    default:
      // giữ nguyên thứ tự ban đầu
      break;
  }

  return filtered;
}

function applyFilters() {
  const filteredProducts = getFilteredProducts();
  renderProducts(filteredProducts);
}

/* ----------------- Giỏ hàng ----------------- */
function loadCartFromStorage() {
  try {
    const stored = localStorage.getItem("zenshop-cart");
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn("Không thể đọc giỏ hàng từ localStorage:", error);
    return [];
  }
}

function saveCartToStorage() {
  localStorage.setItem("zenshop-cart", JSON.stringify(cartState));
}

function updateCartCount() {
  const totalItems = cartState.reduce((sum, item) => sum + item.quantity, 0);
  cartCountEl.textContent = totalItems;
}

function updateCartTotal() {
  const total = cartState.reduce(
    (sum, item) => sum + item.quantity * item.product.price,
    0
  );
  cartTotalEl.textContent = formatCurrency(total);
}

function renderCart() {
  cartItemsEl.innerHTML = "";

  if (cartState.length === 0) {
    cartItemsEl.innerHTML = `
      <p>Giỏ hàng trống. Hãy thêm sản phẩm!</p>
    `;
    checkoutButtonEl.disabled = true;
    return;
  }

  checkoutButtonEl.disabled = false;

  cartState.forEach((item) => {
    const cartItemEl = document.createElement("div");
    cartItemEl.className = "cart-item";
    cartItemEl.innerHTML = `
      <img src="${item.product.image}" alt="${item.product.name}">
      <div class="cart-item-details">
        <strong>${item.product.name}</strong>
        <span>${formatCurrency(item.product.price)}</span>
        <div class="quantity-controls" role="group" aria-label="Điều chỉnh số lượng">
          <button type="button" data-action="decrease" data-id="${item.product.id}" aria-label="Giảm số lượng">−</button>
          <span aria-live="polite">${item.quantity}</span>
          <button type="button" data-action="increase" data-id="${item.product.id}" aria-label="Tăng số lượng">+</button>
        </div>
      </div>
      <button class="remove-button" data-action="remove" data-id="${item.product.id}" aria-label="Xóa khỏi giỏ">🗑️</button>
    `;
    cartItemsEl.appendChild(cartItemEl);
  });
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const exists = cartState.find((item) => item.product.id === productId);
  if (exists) {
    exists.quantity += 1;
  } else {
    cartState.push({ product, quantity: 1 });
  }

  persistAndUpdateCart();
}

function changeCartQuantity(productId, delta) {
  cartState = cartState
    .map((item) =>
      item.product.id === productId
        ? { ...item, quantity: item.quantity + delta }
        : item
    )
    .filter((item) => item.quantity > 0);

  persistAndUpdateCart();
}

function removeFromCart(productId) {
  cartState = cartState.filter((item) => item.product.id !== productId);
  persistAndUpdateCart();
}

function clearCart() {
  cartState = [];
  persistAndUpdateCart();
}

function persistAndUpdateCart() {
  saveCartToStorage();
  updateCartCount();
  updateCartTotal();
  renderCart();
}

/* ----------------- Sự kiện ----------------- */
searchInputEl.addEventListener("input", (event) => {
  filters.search = event.target.value.trim();
  applyFilters();
});

priceMinEl.addEventListener("change", (event) => {
  const value = Number(event.target.value);
  filters.priceMin = value >= 0 ? value : null;
  applyFilters();
});

priceMaxEl.addEventListener("change", (event) => {
  const value = Number(event.target.value);
  filters.priceMax = value >= 0 ? value : null;
  applyFilters();
});

sortSelectEl.addEventListener("change", (event) => {
  filters.sort = event.target.value;
  applyFilters();
});

resetButtonEl.addEventListener("click", () => {
  filters = {
    search: "",
    priceMin: null,
    priceMax: null,
    sort: "default"
  };
  searchInputEl.value = "";
  priceMinEl.value = "";
  priceMaxEl.value = "";
  sortSelectEl.value = "default";
  applyFilters();
});

// Mở/đóng giỏ hàng
cartButtonEl.addEventListener("click", () => {
  cartSidebarEl.classList.add("show");
  cartSidebarEl.setAttribute("aria-hidden", "false");
  toggleOverlay(true);
});

cartCloseButtonEl.addEventListener("click", () => {
  cartSidebarEl.classList.remove("show");
  cartSidebarEl.setAttribute("aria-hidden", "true");
  toggleOverlay(false);
});

// Sự kiện trên danh sách sản phẩm
productListEl.addEventListener("click", (event) => {
  const target = event.target;
  if (target instanceof HTMLButtonElement && target.classList.contains("add-to-cart")) {
    event.stopPropagation();
    const productId = Number(target.dataset.id);
    addToCart(productId);
  }
});

// Sự kiện trên modal sản phẩm
modalAddToCartEl.addEventListener("click", () => {
  const productId = Number(modalAddToCartEl.dataset.id);
  addToCart(productId);
  closeModal(productModalEl);
});

modalCloseEl.addEventListener("click", () => closeModal(productModalEl));

// Đóng các modal/overlay khi click ra ngoài
overlayEl.addEventListener("click", () => {
  closeModal(productModalEl);
  closeModal(checkoutModalEl);
  cartSidebarEl.classList.remove("show");
  cartSidebarEl.setAttribute("aria-hidden", "true");
});

// Đóng modal bằng phím Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal(productModalEl);
    closeModal(checkoutModalEl);
    cartSidebarEl.classList.remove("show");
    cartSidebarEl.setAttribute("aria-hidden", "true");
    toggleOverlay(false);
  }
});

// Sự kiện trong giỏ hàng
cartItemsEl.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const action = target.dataset.action;
  const productId = Number(target.dataset.id);

  switch (action) {
    case "increase":
      changeCartQuantity(productId, 1);
      break;
    case "decrease":
      changeCartQuantity(productId, -1);
      break;
    case "remove":
      removeFromCart(productId);
      break;
    default:
      break;
  }
});

// Thanh toán
checkoutButtonEl.addEventListener("click", () => {
  openModal(checkoutModalEl);
  checkoutSuccessEl.textContent = "";
});

checkoutCloseEl.addEventListener("click", () => closeModal(checkoutModalEl));

checkoutFormEl.addEventListener("submit", (event) => {
  event.preventDefault();
  checkoutSuccessEl.textContent = "Thanh toán thành công! Cảm ơn bạn đã mua sắm.";
  clearCart();
  checkoutFormEl.reset();
  setTimeout(() => {
    closeModal(checkoutModalEl);
  }, 1600);
});

/* ----------------- Khởi tạo ----------------- */
document.addEventListener("DOMContentLoaded", () => {
  applyFilters();
  persistAndUpdateCart();
});