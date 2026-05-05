import { useWishlistStore, useCartStore } from '../stores';
import { EmptyState } from '../components';
import { Trash2, ShoppingCart } from 'lucide-react';
import { formatPrice, getCategoryArabic } from '../utils/formatting';
import { Link } from 'react-router-dom';

export const WishlistPage = () => {
  const { items, removeItem } = useWishlistStore();
  const { addItem } = useCartStore();

  const handleAddToCart = (item: typeof items[0]) => {
    addItem({
      ...item,
      quantity: 1,
      addedAt: Date.now(),
    });
  };

  if (items.length === 0) {
    return (
      <div className="py-12 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
          <EmptyState
            title="المفضلة فارغة"
            message="لم تضف أي منتجات إلى المفضلة حتى الآن"
            icon="💔"
          />
          <div className="text-center mt-8">
            <Link
              to="/"
              className="inline-block bg-accent text-white px-8 py-3 rounded-lg hover:bg-blue-600 transition"
            >
              اكتشف المنتجات
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-gray-50 min-h-screen" dir="rtl">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">المفضلة ({items.length})</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.product_id} className="bg-white rounded-lg shadow overflow-hidden">
              <div className="bg-red-100 h-40 flex items-center justify-center">
                <div className="text-6xl">❤️</div>
              </div>

              <div className="p-4">
                <h3 className="font-bold text-lg mb-2">
                  المنتج #{item.product_id}
                </h3>
                <p className="text-gray-600 text-sm mb-3">
                  {getCategoryArabic(item.category)}
                </p>
                <p className="text-accent font-bold text-xl mb-4">
                  {formatPrice(item.price)}
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="flex-1 bg-accent text-white py-2 rounded hover:bg-blue-600 transition text-sm font-medium flex items-center justify-center gap-1"
                  >
                    <ShoppingCart size={16} />
                    أضف للسلة
                  </button>
                  <button
                    onClick={() => removeItem(item.product_id)}
                    className="bg-red-100 text-red-500 px-3 py-2 rounded hover:bg-red-200 transition"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
