import { ShoppingCart, Heart, Menu, X } from 'lucide-react';
import { useAuthStore } from '../stores';
import { useCartStore, useWishlistStore } from '../stores';
import { formatNumber } from '../utils/formatting';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export const Header = () => {
  const { userId, clearUserId } = useAuthStore();
  const { getTotalItems } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const cartCount = getTotalItems();
  const wishlistCount = wishlistItems.length;

  return (
    <header className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="text-2xl font-black text-accent tracking-tighter">
              سـوق<span className="text-gray-800">.كوم</span>
            </Link>
          </div>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center gap-6 font-medium text-gray-600">
            <Link to="/" className="hover:text-accent transition">
              الرئيسية
            </Link>
            <Link to="/products" className="hover:text-accent transition">
              المنتجات
            </Link>
            <Link to="/compare" className="hover:text-accent transition">
              المقارنة
            </Link>
            <Link to="/dashboard" className="hover:text-accent transition">
              لوحة التحكم
            </Link>
          </nav>

          {/* Right Side Icons */}
          <div className="flex items-center gap-5 text-gray-700">
            {/* Wishlist */}
            <Link to="/wishlist" className="relative hover:text-accent transition">
              <Heart size={24} strokeWidth={1.5} />
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -start-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative hover:text-accent transition ms-2">
              <ShoppingCart size={24} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -start-2 bg-accent text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {formatNumber(cartCount)}
                </span>
              )}
            </Link>

            {/* User Info */}
            {userId ? (
              <div className="hidden sm:flex items-center gap-3 ms-2 border-s border-gray-200 ps-4">
                <span className="text-sm font-medium text-gray-700">حسابي</span>
                <button
                  onClick={() => clearUserId()}
                  className="text-xs text-red-500 hover:text-red-700 font-bold transition"
                >
                  خروج
                </button>
              </div>
            ) : null}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden pb-4 border-t border-gray-700">
            <div className="flex flex-col gap-3 pt-3">
              <Link to="/" className="hover:text-accent transition">
                الرئيسية
              </Link>
              <Link to="/products" className="hover:text-accent transition">
                المنتجات
              </Link>
              <Link to="/compare" className="hover:text-accent transition">
                المقارنة
              </Link>
              <Link to="/profile" className="hover:text-accent transition">
                ملفي الشخصي
              </Link>
              <Link to="/dashboard" className="hover:text-accent transition">
                لوحة التحكم
              </Link>
              {userId && (
                <button
                  onClick={() => clearUserId()}
                  className="bg-red-500 px-3 py-1 rounded text-sm hover:bg-red-600 transition w-full"
                >
                  تسجيل الخروج
                </button>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};
