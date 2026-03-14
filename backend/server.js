const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const natural = require("natural");

const db = require("./db");

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

const tokenizer = new natural.WordTokenizer();

let lastCategory = "";

// -----------------------------
// MAIN CHATBOT API
// -----------------------------
app.post("/chat", (req, res) => {
  let message = req.body.message.toLowerCase();
  let tokens = tokenizer.tokenize(message);

  console.log("User:", message);

  // -----------------------------
  // PRODUCT RECOMMENDATIONS
  // -----------------------------
  if (message.includes("recommend") || message.includes("suggest")) {
    let query = `
      SELECT p.title,p.price,p.image_url,p.product_url,p.rating,c.category_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE c.category_name NOT LIKE ?
      ORDER BY p.rating DESC
      LIMIT 5
    `;

    db.query(query, [`%${lastCategory}%`], (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ reply: "Server error" });
      }

      res.json({
        reply: "⭐ Here are some top rated products for you",
        products: result,
      });
    });
  }

  // -----------------------------
  // GREETING
  // -----------------------------
  else if (message.includes("hi") || message.includes("hello")) {
    res.json({
      reply: `Hello👋 I am your shopping assistant 🤖

I can help you with:
• Product search
• Category search
• Price filtering
• Product recommendations

Try asking:
"Show laptops"`,
    });
  }

  // PRICE FILTER
 else if ((message.includes("under")||message.includes("below")) && lastCategory !== "") {

  let priceMatch = message.match(/\d+/);

  if (priceMatch) {

    let price = priceMatch[0];

    let query = `
      SELECT p.title, p.price, p.image_url, p.product_url, p.rating, c.category_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE c.category_name LIKE ?
      AND p.price < ?
      ORDER BY p.price ASC
      LIMIT 10
    `;

    db.query(query, [`%${lastCategory}%`, price], (err, result) => {

      if (err) {
        console.log("SQL Error:", err);
        return res.status(500).json({
          reply: "⚠️ Server error while searching products"
        });
      }

      if (result.length === 0) {
        return res.json({
          reply: `❌ No ${lastCategory}s found under ₹${price}`
        });
      }

      res.json({
        reply: `💰 Here are ${lastCategory}s under ₹${price}`,
        products: result
      });

    });

  } else {

    res.json({
      reply: "Please mention a price like 'laptops under 50000'"
    });

  }

}

  // -----------------------------
  // CATEGORY SEARCH
  // -----------------------------
  else if (
    tokens.includes("laptop") ||
    tokens.includes("phone") ||
    tokens.includes("mobile") ||
    tokens.includes("shoes") ||
    tokens.includes("watch")
  ) {
    let category = tokens.find((word) =>
      ["laptop", "phone", "mobile", "shoes", "watch"].includes(word)
    );

    lastCategory = category;

    let query = `
      SELECT p.title,p.price,p.image_url,p.product_url,p.rating,c.category_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE c.category_name LIKE ?
      LIMIT 10
    `;

    db.query(query, [`%${category}%`], (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ reply: "Server error" });
      }

      if (result.length === 0) {
        return res.json({
          reply: `❌ No ${category}s found`,
        });
      }

      res.json({
        reply: `🛍️ Here are some ${category}s you may like`,
        products: result,
      });
    });
  }

  // -----------------------------
  // FOLLOW UP PRICE FILTER
  // -----------------------------
  else if (message.includes("under") && lastCategory !== "") {

  let priceMatch = message.match(/\d+/);

  if (priceMatch) {

    let price = priceMatch[0];

    let query = `
      SELECT p.title, p.price, p.image_url, p.product_url, p.rating, c.category_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE c.category_name LIKE ?
      AND p.price < ?
      ORDER BY p.price ASC
      LIMIT 10
    `;

    db.query(query, [`%${lastCategory}%`, price], (err, result) => {

      if (err) {
        console.log("SQL Error:", err);
        return res.status(500).json({
          reply: "⚠️ Server error while searching products"
        });
      }

      if (result.length === 0) {
        return res.json({
          reply: `❌ No ${lastCategory}s found under ₹${price}`
        });
      }

      res.json({
        reply: `💰 Here are ${lastCategory}s under ₹${price}`,
        products: result
      });

    });

  } else {

    res.json({
      reply: "Please mention a price like 'laptops under 50000'"
    });

  }

}
  // -----------------------------
  // SMART PRODUCT NAME SEARCH
  // -----------------------------
  else if (
    message.includes("show") ||
    message.includes("find") ||
    message.includes("search") ||
    message.includes("look for")
  ) {
    let productName = message
      .replace("show", "")
      .replace("find", "")
      .replace("search", "")
      .replace("look for", "")
      .trim();

    let query = `
      SELECT p.title,p.price,p.image_url,p.product_url,p.rating,c.category_name
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.title LIKE ?
      LIMIT 10
    `;

    db.query(query, [`%${productName}%`], (err, result) => {
      if (err) {
        console.log(err);
        return res.status(500).json({ reply: "Server error" });
      }

      if (result.length === 0) {
        return res.json({
          reply: `❌ Product not found for "${productName}"`,
        });
      }

      res.json({
        reply: `🔍 Here are some results for "${productName}"`,
        products: result,
      });
    });
  }

  // -----------------------------
  // DEFAULT FALLBACK
  // -----------------------------
     else {
    res.json({
      reply:
        "Sorry, I didn't understand that. You can ask me to recommend products, find items under a certain price, or search for specific products!",
    });
  }
}); // <-- properly closed the /chat route here

// -----------------------------
// PRODUCT SEARCH API
// -----------------------------
app.get("/api/products", (req, res) => {
  const search = req.query.search;

  let query = `
    SELECT p.title,p.price,p.image_url,p.product_url,p.rating,c.category_name
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE p.title LIKE ?
    LIMIT 5
  `;

  db.query(query, [`%${search}%`], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json(err);
    }

    res.json(result);
  });
});

// -----------------------------
// CATEGORY RECOMMENDATIONS
// -----------------------------
app.get("/api/recommendations", (req, res) => {
  const category = req.query.category;

  let sql = `
    SELECT p.title,p.price,p.image_url,p.product_url,p.rating,c.category_name
    FROM products p
    JOIN categories c ON p.category_id = c.id
    WHERE c.category_name=?
    ORDER BY p.rating DESC
    LIMIT 3
  `;

  db.query(sql, [category], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json(err);
    }

    res.json(result);
  });
});

// -----------------------------
// SERVER
// -----------------------------
app.listen(5000, () => {
  console.log("Server running on port 5000");
});