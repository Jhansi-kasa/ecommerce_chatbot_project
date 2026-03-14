const chatbox = document.getElementById("chatbox");
const searchContainer = document.getElementById("searchProducts");
const recommendContainer = document.getElementById("recommendedProducts");
const productContainer = document.getElementById("productContainer"); // make sure you have this in your HTML

function displayUserMessage(message) {
  const msg = document.createElement("div");
  msg.className = "message user";
  msg.innerText = message;
  chatbox.appendChild(msg);
}

function displayBotMessage(message) {
  const msg = document.createElement("div");
  msg.className = "message bot";
  msg.innerText = message;
  chatbox.appendChild(msg);
}

async function sendMessage() {
  const input = document.getElementById("userInput");
  const message = input.value;

  if (message === "") return;

  displayUserMessage(message);
  input.value = "";

  const response = await fetch("http://localhost:5000/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message: message })
  });

  const data = await response.json();

  displayBotMessage(data.reply);

  if (data.products && data.products.length > 0) {
    displayProducts(data.products);
  }
}

function displayProducts(products) {
  searchContainer.innerHTML = "";

  const cardsContainer = document.createElement("div");
  cardsContainer.className = "products-grid";

  products.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";

    const imageUrl = product.image_url || "https://via.placeholder.com/150";

    card.innerHTML = `
      <div class='product-image'>
        <img src="${imageUrl}">
      </div>
      <div class='product-info'>
        <h4>${product.title}</h4>
        <p class='price'>₹${product.price}</p>
        <p class='rating'>⭐ ${product.rating}</p>
        <p class='brand'>${product.brand}</p>
        <button class='add-to-cart-btn' onclick="redirectToProduct('${product.product_url}')">
          Buy Now
        </button>
      </div>
    `;

    cardsContainer.appendChild(card);
  });

  searchContainer.appendChild(cardsContainer);
}

async function loadRecommendedProducts() {
  const response = await fetch("http://localhost:5000/api/recommendations");
  const products = await response.json();

  recommendContainer.innerHTML = "";

  const grid = document.createElement("div");
  grid.className = "products-grid";

  products.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML = `
      <div class='product-image'>
        <img src="${product.image_url}">
      </div>
      <div class='product-info'>
        <h4>${product.title}</h4>
        <p class='price'>₹${product.price}</p>
        <p class='rating'>⭐ ${product.rating}</p>
        <p class='brand'>${product.brand}</p>
      </div>
      <div class='product-actions'>
        <button class='add-to-cart-btn' onclick="redirectToProduct('${product.product_url}')">
          Add to Cart
        </button>
      </div>
    `;

    grid.appendChild(card);
  });

  recommendContainer.appendChild(grid);
}

async function loadProducts(category = null, maxPrice = null) {
  try {
    let url = "http://localhost:5000/api/products";
    const params = [];

    if (category) {
      params.push("category=" + encodeURIComponent(category));
    }
    if (maxPrice) {
      params.push("maxPrice=" + maxPrice);
    }

    if (params.length > 0) {
      url += "?" + params.join("&");
    }

    const response = await fetch(url);
    const products = await response.json();

    productContainer.innerHTML = "";

    if (products.length === 0) {
      productContainer.innerHTML = "<p style='padding: 20px; text-align: center;'>No products found</p>";
      return;
    }

    const cardsContainer = document.createElement("div");
    cardsContainer.className = "products-grid";

    products.forEach(product => {
      const card = document.createElement("div");
      card.className = "product-card";

      const imageUrl = product.image_url || "https://via.placeholder.com/150?text=No+Image";
      const rating = product.rating ? `<p class='rating'>⭐ ${product.rating}</p>` : "";
      const brand = product.brand ? `<p class='brand'>${product.brand}</p>` : "";

      card.innerHTML = `
        <div class='product-image'>
          <img src="${imageUrl}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/150?text=No+Image'">
        </div>
        <div class='product-info'>
          ${brand}
          <h4>${product.name}</h4>
          <p class='category'>${product.category}</p>
          ${rating}
          <p class='price'>₹${product.price}</p>
          <button class='add-to-cart-btn' onclick="redirectToProduct('${product.product_url}')">
            Add to Cart
          </button>
        </div>
      `;

      cardsContainer.appendChild(card);
    });

    productContainer.appendChild(cardsContainer);
  } catch (error) {
    console.error("Error fetching products:", error);
    productContainer.innerHTML = "<p style='padding: 20px; text-align: center; color: red;'>Error loading products</p>";
  }
}

async function filterProducts(price) {
  try {
    const response = await fetch(`http://localhost:5000/api/filter?price=${price}`);
    const products = await response.json();

    productContainer.innerHTML = "";
    const cardsContainer = document.createElement("div");
    cardsContainer.className = "products-grid";

    if (products.length === 0) {
      productContainer.innerHTML = "<p style='padding: 20px; text-align: center;'>No products found at this price</p>";
      return;
    }

    products.forEach(product => {
      const card = document.createElement("div");
      card.className = "product-card";
      card.innerHTML = `
        <div class='product-image'>
          <img src="${product.image_url}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/150?text=No+Image'">
        </div>
        <div class='product-info'>
          <p class='brand'>${product.brand}</p>
          <h4>${product.name}</h4>
          <p class='price'>₹${product.price}</p>
          <button class='add-to-cart-btn' onclick="redirectToProduct('${product.product_url}')">
            Add to Cart
          </button>
        </div>
      `;
      cardsContainer.appendChild(card);
    });

    productContainer.appendChild(cardsContainer);
  } catch (error) {
    console.error("Error filtering products:", error);
  }
}

function toggleChat() {
  const chat = document.querySelector(".chat-section");
  chat.style.display = chat.style.display === "none" ? "flex" : "none";
}

// New function for redirect
function redirectToProduct(url) {
  window.open(url, "_blank"); // opens product page in new tab
}

window.onload = function () {
  displayBotMessage("Hi 👋 How can I help you today?");
};