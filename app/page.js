import Store from '../components/Store';
import LogoIntro from '../components/LogoIntro';
import { CartProvider } from '../context/CartContext';

export default function Home() {
  return (
    <CartProvider>
      <LogoIntro />
      <Store />
    </CartProvider>
  );
}
