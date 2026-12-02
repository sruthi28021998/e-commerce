require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const accounts = [
    { name: 'Admin', email: 'admin@example.com', password: 'Admin@123', role: 'admin' },
    { name: 'Sales Person', email: 'sales@example.com', password: 'Sales@123', role: 'sales' },
    { name: 'Test User', email: 'user@example.com', password: 'User@123', role: 'user' },
  ];
  for (const a of accounts) {
    if (!(await User.findOne({ email: a.email })))
      await User.create({ ...a, password: await bcrypt.hash(a.password, 10) });
  }
  const sales = await User.findOne({ email: 'sales@example.com' });
  if (!(await Product.countDocuments())) {
    await Product.insertMany([
      { name: 'Wireless Headphones', description: 'Bluetooth over-ear', price: 1999, category: 'Electronics', stock: 20, image: 'https://picsum.photos/seed/p1/400/300', seller: sales._id },
      { name: 'Running Shoes', description: 'Lightweight shoes', price: 2499, category: 'Fashion', stock: 15, image: 'https://picsum.photos/seed/p2/400/300', seller: sales._id },
      { name: 'Coffee Mug', description: 'Ceramic 350ml', price: 299, category: 'Home', stock: 50, image: 'https://picsum.photos/seed/p3/400/300', seller: sales._id },
    ]);
  }
  console.log('Seeded');
  process.exit(0);
})();