const router = require('express').Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

const rzp = process.env.RAZORPAY_KEY_ID
  ? new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
  : null;

router.use(protect, authorize('user'));

const loadCart = async (uid) => {
  const cart = await Cart.findOne({ user: uid }).populate('items.product');
  const items = (cart?.items || []).filter((i) => i.product);
  const total = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  return { cart, items, total };
};

// Amount is computed on the server from the DB, never trusted from the client
router.post('/create-order', async (req, res) => {
  const { items, total } = await loadCart(req.user._id);
  if (!items.length) return res.status(400).json({ message: 'Cart is empty' });
  const amount = Math.round(total * 100);

  if (process.env.PAYMENT_MODE === 'mock')
    return res.json({ mock: true, order: { id: `order_mock_${Date.now()}`, amount } });

  const order = await rzp.orders.create({ amount, currency: 'INR', receipt: `rcpt_${Date.now()}` });
  res.json({ order, key: process.env.RAZORPAY_KEY_ID });
});

router.post('/verify', async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature)
    return res.status(400).json({ message: 'Missing payment details' });

  const mock = process.env.PAYMENT_MODE === 'mock' && razorpay_order_id.startsWith('order_mock_');

  if (!mock) {
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    const a = Buffer.from(expected), b = Buffer.from(razorpay_signature);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b))
      return res.status(400).json({ message: 'Invalid payment signature' });
  }

  const existing = await Order.findOne({ razorpayPaymentId: razorpay_payment_id });
  if (existing) return res.json(existing); // idempotent

  const { cart, items, total } = await loadCart(req.user._id);
  if (!items.length) return res.status(400).json({ message: 'Cart is empty' });

  if (!mock) {
    const rOrder = await rzp.orders.fetch(razorpay_order_id);
    if (rOrder.amount !== Math.round(total * 100))
      return res.status(400).json({ message: 'Amount mismatch' });
  }

  const order = await Order.create({
    user: req.user._id,
    items: items.map((i) => ({
      product: i.product._id, seller: i.product.seller, name: i.product.name,
      price: i.product.price, quantity: i.quantity, image: i.product.image,
    })),
    totalAmount: total,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    status: 'paid',
  });
  await Promise.all(items.map((i) =>
    Product.updateOne({ _id: i.product._id }, { $inc: { stock: -i.quantity } })));
  cart.items = [];
  await cart.save();
  res.status(201).json(order);
});

module.exports = router;