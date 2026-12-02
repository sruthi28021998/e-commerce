const router = require('express').Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/', async (req, res) => res.json(await User.find().select('-password').sort('-createdAt')));

router.put('/:id/role', async (req, res) => {
  const { role } = req.body;
  if (!['admin', 'sales', 'user'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
  if (req.params.id === req.user._id.toString())
    return res.status(400).json({ message: 'You cannot change your own role' });
  const u = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
  if (!u) return res.status(404).json({ message: 'User not found' });
  res.json(u);
});

router.delete('/:id', async (req, res) => {
  if (req.params.id === req.user._id.toString())
    return res.status(400).json({ message: 'You cannot delete yourself' });
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});

module.exports = router;