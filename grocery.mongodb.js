// Switch to groceryDB (valid JS for mongosh scripts, Compass, and VS Code Playground)
// If using the VS Code MongoDB Playground extension, you can also use: use("groceryDB");
db = db.getSiblingDB("groceryDB");

// Uncomment the line below ONLY if you need to clear duplicate items from an earlier run
// db.items.drop();

// Setup
print("=== Setup: Insert initial items ===");
printjson(
  db.items.insertMany([
    { id: 1, name: "Basmati Rice", category: "Grains", unit: "1 kg", price: 120, stock: 50 },
    { id: 2, name: "Toor Dal", category: "Pulses", unit: "1 kg", price: 160, stock: 0 },
    { id: 3, name: "Butter", category: "Dairy", unit: "100 g", price: 56, stock: 30 },
    { id: 4, name: "Milk", category: "Dairy", unit: "1 litre", price: 62, stock: 25 },
    { id: 5, name: "Wheat Flour", category: "Grains", unit: "5 kg", price: 240, stock: 0 },
    { id: 6, name: "Sugar", category: "Staples", unit: "1 kg", price: 48, stock: 35 }
  ])
);

// Q5. Insert Paneer (id 7) and display all Dairy items
print("=== Q5: Insert Paneer & show all Dairy items ===");
printjson(
  db.items.insertOne({
    id: 7,
    name: "Paneer",
    category: "Dairy",
    unit: "200 g",
    price: 85,
    stock: 20
  })
);
printjson(db.items.find({ category: "Dairy" }).toArray());

// Q6. Display only name and price of items priced from 50 to 130 (inclusive)
print("=== Q6: Items priced between 50 and 130 (name & price) ===");
printjson(
  db.items
    .find(
      { price: { $gte: 50, $lte: 130 } },
      { _id: 0, name: 1, price: 1 }
    )
    .toArray()
);

// Q7. Grains and Staples items with stock >= 1, sorted by price low to high
print("=== Q7: Available Grains & Staples sorted by price ===");
printjson(
  db.items
    .find({
      category: { $in: ["Grains", "Staples"] },
      stock: { $gte: 1 }
    })
    .sort({ price: 1 })
    .toArray()
);

// Q8. Increase every Dairy item's price by 3, then add "fresh" tag to id 4 without duplicates
print("=== Q8: Price revision & add 'fresh' tag to id 4 ===");
printjson(
  db.items.updateMany(
    { category: "Dairy" },
    { $inc: { price: 3 } }
  )
);
printjson(
  db.items.updateOne(
    { id: 4 },
    { $addToSet: { tags: "fresh" } }
  )
);
printjson(db.items.find({ category: "Dairy" }).toArray());

// Q9. End-of-day stock update in a single ordered bulkWrite() call
print("=== Q9: bulkWrite() end-of-day update ===");
printjson(
  db.items.bulkWrite(
    [
      {
        insertOne: {
          document: {
            id: 8,
            name: "Cooking Oil",
            category: "Staples",
            unit: "1 litre",
            price: 145,
            stock: 18
          }
        }
      },
      {
        updateOne: {
          filter: { id: 1 },
          update: { $inc: { stock: -5 } }
        }
      },
      {
        updateOne: {
          filter: { id: 50 },
          update: { $set: { price: 99 } },
          upsert: true
        }
      },
      {
        deleteMany: {
          filter: { stock: 0 }
        }
      }
    ],
    { ordered: true }
  )
);

print("=== Final Collection State ===");
printjson(db.items.find().sort({ id: 1 }).toArray());
