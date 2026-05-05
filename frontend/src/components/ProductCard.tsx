import { Heart, ShoppingCart, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Recommendation } from '../types';
import { formatPrice, getCategoryColor, getCategoryArabic } from '../utils/formatting';
import { useAuthStore, useCartStore, useWishlistStore } from '../stores';
import { apiClient } from '../services/api';

interface ProductCardProps {
  product: Recommendation;
  showReason?: boolean;
}

export const ProductCard = ({ product, showReason = true }: ProductCardProps) => {
  const { userId } = useAuthStore();
  const { addItem } = useCartStore();
  const { items: wishlistItems, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlistStore();
  const isInWishlist = wishlistItems.some((item) => item.product_id === product.product_id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      product_id: product.product_id,
      category: product.category,
      price: product.price,
      quantity: 1,
      addedAt: Date.now(),
    });
    if (userId) {
      apiClient.trackInteraction(userId, product.product_id, 'add_to_cart').catch(console.error);
    }
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isInWishlist) {
      removeFromWishlist(product.product_id);
    } else {
      addToWishlist({
        product_id: product.product_id,
        category: product.category,
        price: product.price,
        addedAt: Date.now(),
      });
      if (userId) {
        apiClient.trackInteraction(userId, product.product_id, 'wish').catch(console.error);
      }
    }
  };

  return (
    <Link
      to={`/product/${product.product_id}`}
      className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all overflow-hidden group flex flex-col"
    >
      {/* Product Image Placeholder */}
      <div className={`${getCategoryColor(product.category)} h-48 flex items-center justify-center relative overflow-hidden bg-opacity-20`}>
        <div className="text-white opacity-80 group-hover:scale-110 transition-transform duration-300">
          <Package size={64} strokeWidth={1} />
        </div>

        {/* Badge */}
        <div className="absolute top-3 end-3">
          <span className="bg-white/90 backdrop-blur text-primary px-3 py-1 rounded-full text-xs font-bold shadow-sm">
            #{product.rank}
          </span>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Category */}
        <p className="text-xs text-gray-500 mb-1 font-medium">
          {getCategoryArabic(product.category)}
        </p>

        {/* Product ID */}
        <h3 className="font-bold text-lg text-gray-800 mb-2">
          المنتج {product.product_id}
        </h3>

        {/* Price */}
        <div className="mt-auto mb-4">
          <p className="text-2xl font-bold text-accent">
            {formatPrice(product.price)}
          </p>
        </div>

        {/* Rating */}
        {product.user_rating > 0 && (
          <div className="mb-3 flex items-center gap-1">
            <span className="text-sm text-gray-600">التقييم:</span>
            <div className="text-yellow-400 text-sm">
              {'★'.repeat(product.user_rating)}
            </div>
          </div>
        )}

        {/* Reason */}
        {showReason && product.recommendation_reason && (
          <p className="text-xs text-gray-500 mb-4 line-clamp-2 bg-gray-50 p-2 rounded-lg border border-gray-100">
             {product.recommendation_reason}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-accent text-white py-2.5 rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-2 text-sm font-bold shadow-sm"
          >
            <ShoppingCart size={18} />
            إضافة للسلة
          </button>
          <button
            onClick={handleToggleWishlist}
            className={`p-2.5 rounded-lg transition-colors border ${
              isInWishlist
                ? 'bg-red-50 border-red-100 text-red-500 hover:bg-red-100'
                : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50 hover:text-red-400'
            }`}
            title={isInWishlist ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          >
            <Heart size={20} fill={isInWishlist ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>
    </Link>
  );
};
