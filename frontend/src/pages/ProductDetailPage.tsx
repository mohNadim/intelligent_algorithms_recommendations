import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useProductInfo } from '../hooks';
import { useCartStore, useWishlistStore, useAuthStore } from '../stores';
import { LoadingSkeleton, ErrorMessage, EmptyState } from '../components';
import { formatPrice, getCategoryColor, getCategoryArabic } from '../utils/formatting';
import { Heart, ShoppingCart, Package } from 'lucide-react';
import { apiClient } from '../services/api';

export const ProductDetailPage = () => {
  const { productId } = useParams();
  const { userId } = useAuthStore();
  const { data: product, isLoading, error, fetch } = useProductInfo();
  const { addItem } = useCartStore();
  const { items: wishlistItems, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlistStore();
  const [quantity, setQuantity] = useState(1);

  const isInWishlist = wishlistItems.some((item) => item.product_id === Number(productId));

  useEffect(() => {
    if (productId) {
      fetch(Number(productId));
      // Track View
      if (userId) {
        apiClient.trackInteraction(userId, Number(productId), 'view').catch(console.error);
      }
    }
  }, [productId, userId]);

  const handleAddToCart = () => {
    if (product) {
      addItem({
        product_id: product.product_id,
        category: product.category,
        price: product.price,
        quantity,
        addedAt: Date.now(),
      });
      // Track Cart Add
      if (userId) {
        apiClient.trackInteraction(userId, product.product_id, 'add_to_cart').catch(console.error);
      }
    }
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    if (isInWishlist) {
      removeFromWishlist(product.product_id);
    } else {
      addToWishlist({
        product_id: product.product_id,
        category: product.category,
        price: product.price,
        addedAt: Date.now(),
      });
      // Track Wish
      if (userId) {
        apiClient.trackInteraction(userId, product.product_id, 'wish').catch(console.error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="py-12 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          <LoadingSkeleton count={1} />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-12 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          {error ? (
            <ErrorMessage message={error} />
          ) : (
            <EmptyState
              title="المنتج غير موجود"
              message="لم نتمكن من العثور على هذا المنتج"
              icon="❌"
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
            {/* Image */}
            <div
              className={`${getCategoryColor(product.category)} bg-opacity-20 rounded-xl h-96 flex items-center justify-center`}
            >
              <div className="text-white opacity-80">
                <Package size={120} strokeWidth={1} />
              </div>
            </div>

            {/* Details */}
            <div>
              <div className="mb-6">
                <p className="text-gray-500 mb-2">
                  {getCategoryArabic(product.category)}
                </p>
                <h1 className="text-3xl font-bold text-gray-800">
                  المنتج #{product.product_id}
                </h1>
              </div>

              {/* Price */}
              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <p className="text-gray-600 text-sm mb-1">السعر</p>
                <p className="text-4xl font-bold text-accent">
                  {formatPrice(product.price)}
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded">
                  <p className="text-gray-600 text-sm">التفاعلات</p>
                  <p className="text-2xl font-bold">
                    {product.total_interactions || 0}
                  </p>
                </div>
                <div className="bg-gray-50 p-4 rounded">
                  <p className="text-gray-600 text-sm">متوسط النقاط</p>
                  <p className="text-2xl font-bold">
                    {(product.avg_interaction_score || 0).toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الكمية
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="bg-gray-200 px-3 py-2 rounded hover:bg-gray-300 transition"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-bold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="bg-gray-200 px-3 py-2 rounded hover:bg-gray-300 transition"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 bg-accent text-white py-3 rounded-lg hover:bg-blue-600 transition font-bold flex items-center justify-center gap-2"
                >
                  <ShoppingCart size={20} />
                  أضف إلى السلة
                </button>
                <button
                  onClick={handleToggleWishlist}
                  className={`px-6 py-3 rounded-lg transition font-bold flex items-center justify-center gap-2 ${
                    isInWishlist
                      ? 'bg-red-100 text-red-500 hover:bg-red-200'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  <Heart
                    size={20}
                    fill={isInWishlist ? 'currentColor' : 'none'}
                  />
                  {isInWishlist ? 'من المفضلة' : 'أضف للمفضلة'}
                </button>
              </div>

              {!userId && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6 text-blue-800">
                  ⓘ سجل دخولك لإضافة المنتجات إلى السلة
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
