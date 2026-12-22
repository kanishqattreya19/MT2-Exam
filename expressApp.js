import express from "express";

const app = express();
const PORT = 4000;

app.use(express.json());

// Initial in-memory items (IDs 1–3; items 2 and 3 have stock < 10)
const items = [
  {
    id: 1,
    name: "Basmati Rice",
    category: "Grains",
    unit: "1 kg",
    price: 120,
    stock: 50,
  },
  {
    id: 2,
    name: "Toor Dal",
    category: "Pulses",
    unit: "1 kg",
    price: 160,
    stock: 6,
  },
  {
    id: 3,
    name: "Butter",
    category: "Dairy",
    unit: "100 g",
    price: 56,
    stock: 8,
  },
];

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

// Q1. HTML responses
app.get("/", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Neighbourhood Grocery Store</title>
      </head>
      <body>
        <h1>Welcome to Neighbourhood Grocery Store</h1>
        <p>Fresh grains, pulses, dairy, and daily essentials right around the corner.</p>
        <p>Check our <a href="/timings">opening hours</a> or query <code>/items</code> for inventory.</p>
      </body>
    </html>
  `);
});

app.get("/timings", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>Store Timings</title>
      </head>
      <body>
        <h1>Neighbourhood Grocery Store — Opening Hours</h1>
        <ul>
          <li>Monday – Saturday: 7:00 AM – 10:00 PM</li>
          <li>Sunday: 8:00 AM – 9:00 PM</li>
        </ul>
      </body>
    </html>
  `);
});

// Q2. JSON responses
app.get("/items", (req, res) => {
  res.status(200).json(items);
});

// Defined BEFORE /items/:id so "low-stock" is not captured as an :id param
app.get("/items/low-stock", (req, res) => {
  const lowStockItems = items.filter((item) => item.stock < 10);
  res.status(200).json(lowStockItems);
});

app.get("/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = Number.isInteger(id)
    ? items.find((entry) => entry.id === id)
    : undefined;

  if (!item) {
    return res
      .status(404)
      .json({ message: `Item with id ${req.params.id} not found` });
  }

  return res.status(200).json(item);
});

// Q3. Add, update, and delete items
app.post("/items", (req, res) => {
  if (!isPlainObject(req.body)) {
    return res
      .status(400)
      .json({ message: "Request body must be a valid JSON object" });
  }

  const { id, name, category, unit, price, stock } = req.body;

  if (
    id === undefined ||
    name === undefined ||
    category === undefined ||
    unit === undefined ||
    price === undefined ||
    stock === undefined
  ) {
    return res.status(400).json({
      message: "All fields (id, name, category, unit, price, stock) are required",
    });
  }

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "id must be a positive integer" });
  }

  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    typeof category !== "string" ||
    category.trim() === "" ||
    typeof unit !== "string" ||
    unit.trim() === ""
  ) {
    return res.status(400).json({
      message: "name, category, and unit must be non-empty strings",
    });
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    return res.status(400).json({ message: "price must be a positive number" });
  }

  if (typeof stock !== "number" || !Number.isFinite(stock) || stock < 0) {
    return res
      .status(400)
      .json({ message: "stock must be a non-negative number" });
  }

  if (items.some((entry) => entry.id === id)) {
    return res
      .status(409)
      .json({ message: `Item with id ${id} already exists` });
  }

  const newItem = {
    id,
    name: name.trim(),
    category: category.trim(),
    unit: unit.trim(),
    price,
    stock,
  };

  items.push(newItem);

  return res.status(201).json({
    message: "Item added successfully",
    item: newItem,
  });
});

app.put("/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = Number.isInteger(id)
    ? items.findIndex((entry) => entry.id === id)
    : -1;

  if (index === -1) {
    return res
      .status(404)
      .json({ message: `Item with id ${req.params.id} not found` });
  }

  if (!isPlainObject(req.body)) {
    return res
      .status(400)
      .json({ message: "Request body must be a valid JSON object" });
  }

  const { name, category, unit, price, stock } = req.body;
  const existing = items[index];

  if (name !== undefined && (typeof name !== "string" || name.trim() === "")) {
    return res.status(400).json({ message: "name must be a non-empty string" });
  }

  if (
    category !== undefined &&
    (typeof category !== "string" || category.trim() === "")
  ) {
    return res
      .status(400)
      .json({ message: "category must be a non-empty string" });
  }

  if (unit !== undefined && (typeof unit !== "string" || unit.trim() === "")) {
    return res.status(400).json({ message: "unit must be a non-empty string" });
  }

  if (
    price !== undefined &&
    (typeof price !== "number" || !Number.isFinite(price) || price <= 0)
  ) {
    return res.status(400).json({ message: "price must be a positive number" });
  }

  if (
    stock !== undefined &&
    (typeof stock !== "number" || !Number.isFinite(stock) || stock < 0)
  ) {
    return res
      .status(400)
      .json({ message: "stock must be a non-negative number" });
  }

  // Keep existing.id unchanged even if req.body contains an id field
  items[index] = {
    id: existing.id,
    name: name !== undefined ? name.trim() : existing.name,
    category: category !== undefined ? category.trim() : existing.category,
    unit: unit !== undefined ? unit.trim() : existing.unit,
    price: price !== undefined ? price : existing.price,
    stock: stock !== undefined ? stock : existing.stock,
  };

  return res.status(200).json({
    message: "Item updated successfully",
    item: items[index],
  });
});

app.delete("/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = Number.isInteger(id)
    ? items.findIndex((entry) => entry.id === id)
    : -1;

  if (index === -1) {
    return res
      .status(404)
      .json({ message: `Item with id ${req.params.id} not found` });
  }

  const [deletedItem] = items.splice(index, 1);

  return res.status(200).json({
    message: "Item deleted successfully",
    item: deletedItem,
  });
});

// Q4. Unknown route handler (404)
app.use((req, res) => {
  res.status(404).json({
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// Q4. Error-handling middleware (400 for invalid JSON, 500 for other errors)
app.use((err, req, res, next) => {
  if (
    err instanceof SyntaxError &&
    (err.status === 400 || err.statusCode === 400) &&
    "body" in err
  ) {
    return res.status(400).json({
      message: "Invalid JSON in request body",
      error: err.message,
    });
  }

  console.error(err.stack || err.message);
  return res.status(500).json({
    message: "Internal Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
