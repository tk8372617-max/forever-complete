const mongoose = require("mongoose");

// A single state document keeps checkout + stock changes atomic for this small learning project.
const shopSchema = new mongoose.Schema({
  _id: { type: String, default: "forever" },
  products: {type: [mongoose.Schema.Types.Mixed], default: []},
  orders: {type: [mongoose.Schema.Types.Mixed], default: []},
  customers: {type: [mongoose.Schema.Types.Mixed], default: []},
  newsletter: {type: mongoose.Schema.Types.Mixed, default: () => ({})}
}, {versionKey: false});
module.exports = mongoose.model("ShopState", shopSchema);
