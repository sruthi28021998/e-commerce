const router = require('express').Router();
const Wishlist = require('../models/Wishlist');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('user'));

const get = (uid) =>
  Wishlist.findOne({ user: uid }).populate('products').then((w) => w || { products: [] });

router.get('/', async (req, res) => res.json(await get(req.user._id)));

router.post('/:productId', async (req, res) => {
  await Wishlist.findOneAndUpdate(
    { user: req.user._id }, { $addToSet: { products: req.params.productId } }, { upsert: true });
  res.json(await get(req.user._id));
});

router.delete('/:productId', async (req, res) => {
  await Wishlist.findOneAndUpdate({ user: req.user._id }, { $pull: { products: req.params.productId } });
  res.json(await get(req.user._id));
});

module.exports = router;