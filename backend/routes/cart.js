const router = require('express').Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('user'));

const getCart = (uid) =>
  Cart.findOneAndUpdate({ user: uid }, { $setOnInsert: { user: uid } }, { upsert: true, new: true })
    .populate('items.product');

router.get('/', async (req, res) => res.json(await getCart(req.user._id)));

router.post('/', async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  if (!(await Product.exists({ _id: productId }))) return res.status(404).json({ message: 'Product not found' });
  const cart = (await Cart.findOne({ user: req.user._id })) || new Cart({ user: req.user._id, items: [] });
  const item = cart.items.find((i) => i.product.equals(productId));
  if (item) item.quantity += Number(quantity);
  else cart.items.push({ product: productId, quantity: Number(quantity) });
  await cart.save();
  res.json(await getCart(req.user._id));
});

router.put('/:productId', async (req, res) => {
  const qty = Math.max(1, Number(req.body.quantity) || 1);
  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart?.items.find((i) => i.product.equals(req.params.productId));
  if (!item) return res.status(404).json({ message: 'Item not in cart' });
  item.quantity = qty;
  await cart.save();
  res.json(await getCart(req.user._id));
});

router.delete('/:productId', async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = cart.items.filter((i) => !i.product.equals(req.params.productId));
    await cart.save();
  }
  res.json(await getCart(req.user._id));
});

module.exports = router;