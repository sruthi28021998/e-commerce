const router = require('express').Router();
const Product = require('../models/Product');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const cloudinary = require('../config/cloudinary');

const uploadToCloud = (buffer) => new Promise((resolve, reject) => {
  cloudinary.uploader.upload_stream({ folder: 'ecommerce' }, (e, r) => (e ? reject(e) : resolve(r))).end(buffer);
});
const canManage = (user, p) => user.role === 'admin' || p.seller.toString() === user._id.toString();

// Public: list / search / filter
router.get('/', async (req, res) => {
  const { q, category, minPrice, maxPrice } = req.query;
  const f = {};
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    f.$or = [{ name: rx }, { description: rx }];
  }
  if (category) f.category = category;
  if (minPrice || maxPrice) {
    f.price = {};
    if (minPrice) f.price.$gte = Number(minPrice);
    if (maxPrice) f.price.$lte = Number(maxPrice);
  }
  res.json(await Product.find(f).sort('-createdAt'));
});

router.get('/categories', async (req, res) => res.json(await Product.distinct('category')));

// Admin: all products. Sales: only own.
router.get('/manage', protect, authorize('admin', 'sales'), async (req, res) => {
  const f = req.user.role === 'admin' ? {} : { seller: req.user._id };
  res.json(await Product.find(f).populate('seller', 'name').sort('-createdAt'));
});

router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  res.json(p);
});

router.post('/', protect, authorize('admin', 'sales'), upload.single('image'), async (req, res) => {
  const { name, description, price, category, stock } = req.body;
  if (!name || !price || !category) return res.status(400).json({ message: 'Name, price, category required' });
  if (!req.file) return res.status(400).json({ message: 'Image required' });
  const r = await uploadToCloud(req.file.buffer);
  const p = await Product.create({
    name, description, price: Number(price), category, stock: Number(stock ?? 10),
    image: r.secure_url, imagePublicId: r.public_id, seller: req.user._id,
  });
  res.status(201).json(p);
});

router.put('/:id', protect, authorize('admin', 'sales'), upload.single('image'), async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  if (!canManage(req.user, p)) return res.status(403).json({ message: 'You can only edit your own products' });
  ['name', 'description', 'category'].forEach((k) => { if (req.body[k] !== undefined) p[k] = req.body[k]; });
  if (req.body.price !== undefined) p.price = Number(req.body.price);
  if (req.body.stock !== undefined) p.stock = Number(req.body.stock);
  if (req.file) {
    if (p.imagePublicId) await cloudinary.uploader.destroy(p.imagePublicId).catch(() => {});
    const r = await uploadToCloud(req.file.buffer);
    p.image = r.secure_url; p.imagePublicId = r.public_id;
  }
  await p.save();
  res.json(p);
});

router.delete('/:id', protect, authorize('admin', 'sales'), async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Product not found' });
  if (!canManage(req.user, p)) return res.status(403).json({ message: 'You can only delete your own products' });
  if (p.imagePublicId) await cloudinary.uploader.destroy(p.imagePublicId).catch(() => {});
  await p.deleteOne();
  res.json({ message: 'Deleted' });
});

module.exports = router;