import { useCartStore, useAuthStore } from '../stores';
import { EmptyState, ErrorMessage } from '../components';
import { Trash2, ShoppingBag, Package } from 'lucide-react';
import { formatPrice, getCategoryArabic } from '../utils/formatting';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../services/api';

export const CartPage = () => {
  const { items, removeItem, updateQuantity, clearCart, getTotalPrice } = useCartStore();
  const { userId } = useAuthStore();
  const [showCheckout, setShowCheckout] = useState(false);

  const handleCheckout = () => {
    setShowCheckout(true);
    if (userId) {
      items.forEach((item) => {
        apiClient.trackInteraction(userId, item.product_id, 'purchase').catch(console.error);
      });
    }
  };

  if (items.length === 0) {
    return (
      <div className="py-12 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
          <EmptyState
            title="السلة فارغة"
            message="لم تضف أي منتجات إلى السلة حتى الآن"
            icon="🛒"
          />
          <div className="text-center mt-8">
            <Link
              to="/"
              className="inline-block bg-accent text-white px-8 py-3 rounded-lg hover:bg-blue-600 transition"
            >
              العودة للتسوق
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">سلتي</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-100">
              {items.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center gap-4 p-4 border-b border-gray-100 last:border-b-0"
                >
                  <div className="w-20 h-20 bg-blue-50 text-blue-300 rounded-lg flex items-center justify-center">
                    <Package size={32} />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-lg">
                      المنتج #{item.product_id}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {getCategoryArabic(item.category)}
                    </p>
                    <p className="text-accent font-bold">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        updateQuantity(item.product_id, item.quantity - 1)
                      }
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-bold">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.product_id, item.quantity + 1)
                      }
                      className="px-2 py-1 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-lg">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                    <button
                      onClick={() => removeItem(item.product_id)}
                      className="text-red-500 hover:text-red-700 mt-1"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-20">
              <h2 className="text-xl font-bold mb-4">ملخص الطلب</h2>

              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex justify-between">
                  <span className="text-gray-600">عدد المنتجات:</span>
                  <span className="font-bold">{items.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">الإجمالي:</span>
                  <span className="text-2xl font-bold text-accent">
                    {formatPrice(getTotalPrice())}
                  </span>
                </div>
              </div>

              {!showCheckout ? (
                <>
                  <button
                    onClick={handleCheckout}
                    className="w-full bg-accent text-white py-3 rounded-lg hover:bg-blue-600 transition font-bold mb-2 shadow-sm"
                  >
                    متابعة الشراء
                  </button>
                  <button
                    onClick={() => clearCart()}
                    className="w-full bg-red-50 text-red-500 py-3 rounded-lg hover:bg-red-100 transition font-bold"
                  >
                    إفراغ السلة
                  </button>
                </>
              ) : (
                <div className="bg-blue-50 p-4 rounded">
                  <p className="text-blue-800 font-medium mb-4">
                    ✅ تم إتمام الطلب بنجاح!
                  </p>
                  <p className="text-blue-700 text-sm mb-4">
                    شكراً لك على التسوق معنا. سيتم توصيل طلبك قريباً.
                  </p>
                  <button
                    onClick={() => {
                      clearCart();
                      setShowCheckout(false);
                    }}
                    className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition text-sm"
                  >
                    تم
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
