import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Header, Footer } from './components';
import {
  HomePage,
  ProductDetailPage,
  CartPage,
  WishlistPage,
  ComparePage,
  ProfilePage,
  DashboardPage,
  NotFoundPage,
} from './pages';

// تأكد من استيراد الصور إذا كانت مستخدمة
// import viteLogo from './assets/vite.svg';
// import reactLogo from './assets/react.svg';

export function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        <Header />
        
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/product/:productId" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>

         
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;