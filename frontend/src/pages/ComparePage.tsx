import { useState } from 'react';
import { useCompareProducts } from '../hooks';
import { ErrorMessage, LoadingSkeleton, EmptyState } from '../components';
import { formatPrice, getCategoryArabic } from '../utils/formatting';
import { Search } from 'lucide-react';

export const ComparePage = () => {
  const [inputValue, setInputValue] = useState('');
  const [productIds, setProductIds] = useState<number[]>([]);
  const { data, isLoading, error, fetch } = useCompareProducts();

  const handleAddProduct = () => {
    const id = parseInt(inputValue, 10);
    if (id >= 1 && id <= 500 && !productIds.includes(id)) {
      const newIds = [...productIds, id];
      setProductIds(newIds);
      setInputValue('');
    }
  };

  const handleRemoveProduct = (id: number) => {
    setProductIds(productIds.filter((pid) => pid !== id));
  };

  const handleCompare = async () => {
    if (productIds.length >= 2) {
      await fetch(productIds);
    }
  };

  return (
    <div className="py-12 bg-gray-50 min-h-screen" dir="rtl">
      <div className="max-w-7xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">مقارنة المنتجات</h1>

        {/* Input Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex gap-2 mb-4">
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddProduct()}
              placeholder="أدخل رقم المنتج (1-500)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              min="1"
              max="500"
            />
            <button
              onClick={handleAddProduct}
              className="bg-accent text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition font-medium"
            >
              إضافة
            </button>
          </div>

          {/* Selected Products */}
          {productIds.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {productIds.map((id) => (
                <div
                  key={id}
                  className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full flex items-center gap-2"
                >
                  المنتج #{id}
                  <button
                    onClick={() => handleRemoveProduct(id)}
                    className="text-blue-600 hover:text-blue-800 font-bold"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleCompare}
              disabled={productIds.length < 2 || isLoading}
              className="bg-accent text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition font-medium disabled:opacity-50 flex items-center gap-2"
            >
              <Search size={18} />
              مقارنة ({productIds.length})
            </button>
            {productIds.length > 0 && (
              <button
                onClick={() => setProductIds([])}
                className="bg-red-500 text-white px-6 py-2 rounded-lg hover:bg-red-600 transition font-medium"
              >
                إزالة الكل
              </button>
            )}
          </div>
        </div>

        {/* Error */}
        {error && <ErrorMessage message={error} />}

        {/* Loading */}
        {isLoading && <LoadingSkeleton count={3} />}

        {/* Results */}
        {data && data.success && data.products.length > 0 && !isLoading && (
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-6 py-3 text-right font-bold">المنتج</th>
                  <th className="px-6 py-3 text-right font-bold">الفئة</th>
                  <th className="px-6 py-3 text-right font-bold">السعر</th>
                  <th className="px-6 py-3 text-right font-bold">التفاعلات</th>
                  <th className="px-6 py-3 text-right font-bold">متوسط النقاط</th>
                </tr>
              </thead>
              <tbody>
                {data.products.map((product) => (
                  <tr key={product.product_id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-bold">
                      #{product.product_id}
                    </td>
                    <td className="px-6 py-4">
                      {getCategoryArabic(product.category)}
                    </td>
                    <td className="px-6 py-4 font-bold text-accent">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-6 py-4">
                      {product.total_interactions || 0}
                    </td>
                    <td className="px-6 py-4">
                      {(product.avg_interaction_score || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && productIds.length === 0 && (
          <EmptyState
            title="لم تختر أي منتجات"
            message="أضف منتجات متعددة لمقارنتها"
            icon="📊"
          />
        )}
      </div>
    </div>
  );
};
