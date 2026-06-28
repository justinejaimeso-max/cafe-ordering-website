import Header from '../components/Header';
import Menu from '../components/Menu';
import CartToast from '../components/CartToast';

export default function ShopPage() {
  return (
    <>
      <Header />
      <CartToast />
      <main className="shop-page">
        <Menu shop />
      </main>
    </>
  );
}
