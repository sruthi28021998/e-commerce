import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Cart() {
  const { user } = useAuth();
  const { cart, updateQty, removeFromCart, reload } = useStore();
  const nav = useNavigate();
  const items = cart.items.filter((i) => i.product);
  const total = items.reduce((s, i) => s + i.product.price * i.quantity, 0);

  const checkout = async () => {
    try {
      const { data } = await api.post('/payment/create-order');

      // Local testing only (PAYMENT_MODE=mock on the backend)
      if (data.mock) {
        await api.post('/payment/verify', {
          razorpay_order_id: data.order.id,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
          razorpay_signature: 'mock',
        });
        await reload();
        return nav('/orders');
      }

      const rzp = new window.Razorpay({
        key: data.key,
        amount: data.order.amount,
        currency: 'INR',
        name: 'ShopHub',
        description: 'Order payment',
        order_id: data.order.id,
        prefill: { name: user.name, email: user.email },
        handler: async (resp) => {
          try {
            await api.post('/payment/verify', resp); // server verifies signature, saves order, clears cart
            await reload();
            nav('/orders');
          } catch (e) { alert(errMsg(e)); }
        },
      });
      rzp.open();
    } catch (e) { alert(errMsg(e)); }
  };

  if (!items.length) return <p className="center muted">Your cart is empty.</p>;
  return (
    <>
      <h2>Your Cart</h2>
      {items.map((i) => (
        <div className="cart-row" key={i.product._id}>
          <img src={i.product.image} width="70" />
          <div className="grow"><b>{i.product.name}</b><p className="muted">₹{i.product.price}</p></div>
          <div className="row">
            <button className="ghost" onClick={() => updateQty(i.product._id, i.quantity - 1)} disabled={i.quantity <= 1}>−</button>
            <span>{i.quantity}</span>
            <button className="ghost" onClick={() => updateQty(i.product._id, i.quantity + 1)}>+</button>
          </div>
          <b>₹{i.product.price * i.quantity}</b>
          <button className="danger" onClick={() => removeFromCart(i.product._id)}>Remove</button>
        </div>
      ))}
      <h3 className="right">Total: ₹{total}</h3>
      <div className="right"><button onClick={checkout}>Pay with Razorpay</button></div>
    </>
  );
}