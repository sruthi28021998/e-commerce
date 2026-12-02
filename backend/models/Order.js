const mongoose = require('mongoose');
module.exports = mongoose.model('Order', new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String, price: Number, quantity: Number, image: String,
  }],
  totalAmount: { type: Number, required: true },
  razorpayOrderId: String,
  razorpayPaymentId: { type: String, unique: true, sparse: true },
  status: { type: String, enum: ['paid', 'shipped', 'delivered', 'cancelled'], default: 'paid' },
}, { timestamps: true }));