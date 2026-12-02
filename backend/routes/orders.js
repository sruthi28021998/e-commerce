const router = require('express').Router();
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/my', authorize('user'), async (req, res) =>
  res.json(await Order.find({ user: req.user._id }).sort('-createdAt')));

router.get('/seller', authorize('sales'), async (req, res) => {
  const orders = await Order.find({ 'items.seller': req.user._id })
    .populate('user', 'name email').sort('-createdAt').lean();
  res.json(orders.map((o) => {
    const items = o.items.filter((i) => i.seller.toString() === req.user._id.toString());
    return { ...o, items, totalAmount: items.reduce((s, i) => s + i.price * i.quantity, 0) };
  }));
});

router.get('/stats', authorize('admin'), async (req, res) => {
  const [agg] = await Order.aggregate([
    { $group: { _id: null, totalSales: { $sum: '$totalAmount' }, totalOrders: { $sum: 1 } } },
  ]);
  res.json({
    totalSales: agg?.totalSales || 0,
    totalOrders: agg?.totalOrders || 0,
    totalUsers: await User.countDocuments(),
    totalProducts: await Product.countDocuments(),
  });
});

router.get('/', authorize('admin'), async (req, res) =>
  res.json(await Order.find().populate('user', 'name email').sort('-createdAt')));

router.put('/:id/status', authorize('admin'), async (req, res) => {
  const { status } = req.body;
  if (!['paid', 'shipped', 'delivered', 'cancelled'].includes(status))
    return res.status(400).json({ message: 'Invalid status' });
  const o = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!o) return res.status(404).json({ message: 'Order not found' });
  res.json(o);
});

module.exports = router;