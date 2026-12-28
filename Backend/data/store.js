const fs = require("node:fs/promises");
const path = require("node:path");
const mongoose = require("mongoose");
const ShopState = require("../models/ShopState");
const seed = require("./products.json");
const file = path.join(__dirname, "runtime.json");
let state;
let queue = Promise.resolve();
let mongo = false;

async function initialize() {
  if (process.env.MONGO_URI) {
    await mongoose.connect(process.env.MONGO_URI);
    mongo = true;
    const doc = await ShopState.findById("forever").lean();
    if (doc) state = {products: doc.products, orders: doc.orders, customers: doc.customers || [], newsletter: doc.newsletter || {}};
    else { state = {products: structuredClone(seed), orders: [], customers: []}; await persist(state); }
    console.log("MongoDB connected successfully");
  } else {
    try { state = JSON.parse(await fs.readFile(file,"utf8")); }
    catch (err) {
      if (err.code !== "ENOENT") throw err;
      state = {products: structuredClone(seed), orders: [], customers: []};
      await persist(state);
    }
    if (!Array.isArray(state.customers)) state.customers = [];
    console.log("Local JSON storage (development). Set MONGO_URI for MongoDB.");
  }
  if(!state.newsletter) state.newsletter={};
}
async function persist(next) {
  if (mongo) {
    await ShopState.replaceOne({_id:"forever"},{_id:"forever", ...next},{upsert:true});
  } else {
    const temp = file + ".tmp";
    await fs.writeFile(temp, JSON.stringify(next,null,2));
    await fs.rename(temp,file);
  }
}
const read = () => structuredClone(state);
function mutate(change) {
  const task = queue.then(async () => {
    const next = structuredClone(state);
    const value = change(next);
    await persist(next);
    state = next;
    return value;
  });
  queue = task.catch(() => {});
  return task;
}
module.exports = {initialize, read, mutate, mode:() => mongo ? "mongodb" : "local-json"};
