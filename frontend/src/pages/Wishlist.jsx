import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const { wishlist } = useStore();
  if (!wishlist.length) return <p className="center muted">Your wishlist is empty.</p>;
  return (
    <>
      <h2>Wishlist</h2>
      <div className="grid">{wishlist.map((p) => <ProductCard key={p._id} p={p} />)}</div>
    </>
  );
}