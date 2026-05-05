import { useState, useEffect } from 'react';
import { useAuthStore } from '../stores';
import { useRecommendations } from '../hooks';
import { ProductCard, LoginModal, LoadingSkeleton, ErrorMessage, EmptyState } from '../components';
import { RefreshCw } from 'lucide-react';

export const HomePage = () => {
  const { userId } = useAuthStore();
  const [showLoginModal, setShowLoginModal] = useState(!userId);
  const [topK, setTopK] = useState(12);
  const { data, isLoading, error, fetch } = useRecommendations();

  useEffect(() => {
    if (userId) {
      fetchRecommendations();
    }
  }, [userId]);

  const fetchRecommendations = async () => {
    try {
      await fetch(userId!, topK, true);
    } catch (err) {
      console.error('Failed to fetch recommendations:', err);
    }
  };

  const handleRefresh = async () => {
    await fetchRecommendations();
  };

  if (!userId) {
    return (
      <>
        <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
        <div className="min-h-[80vh] flex flex-col items-center justify-center bg-gray-50">
          <div className="text-center max-w-md px-4">
            <div className="w-20 h-20 bg-accent text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-blue-500/30">
              <span className="text-3xl">🛒</span>
            </div>
            <h1 className="text-4xl font-black text-gray-800 mb-4 tracking-tight">مرحباً بك في سـوق.كوم</h1>
            <p className="text-lg text-gray-500 mb-10 leading-relaxed">
              سجل دخولك الآن لاستكشاف المنتجات المخصصة لك، والمقترحة بذكاء اصطناعي خصيصاً لذوقك.
            </p>
            <button
              onClick={() => setShowLoginModal(true)}
              className="w-full sm:w-auto bg-accent text-white px-10 py-4 rounded-xl hover:bg-blue-600 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-lg font-bold"
            >
              تسجيل الدخول للبدء
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <div className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            مرحباً بك، المستخدم #{userId}
          </h1>
          <p className="text-gray-600">
            اكتشف المنتجات المخصصة لك بناءً على الخوارزميات الجينية الذكية
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 items-center justify-between">
          <div className="flex items-center gap-4">
            <label htmlFor="topK" className="font-medium text-gray-700">
              عدد المنتجات:
            </label>
            <select
              id="topK"
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={12}>12</option>
              <option value={16}>16</option>
              <option value={20}>20</option>
            </select>
          </div>

          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center gap-2 bg-accent text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition disabled:opacity-50"
          >
            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
            تحديث التوصيات
          </button>
        </div>

        {/* Error */}
        {error && <ErrorMessage message={error} />}

        {/* Loading */}
        {isLoading && <LoadingSkeleton count={topK} />}

        {/* Products Grid */}
        {data && data.success && data.recommendations.length > 0 && !isLoading && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {data.recommendations.map((product) => (
                <ProductCard key={product.product_id} product={product} />
              ))}
            </div>

            {/* GA Stats */}
            {data.evolution_stats && (
              <div className="bg-white rounded-lg p-6 shadow">
                <h3 className="text-xl font-bold mb-4">إحصائيات الخوارزمية</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded">
                    <p className="text-gray-600 text-sm">أفضل لياقة</p>
                    <p className="text-2xl font-bold text-accent">
                      {data.evolution_stats.final_best_fitness.toFixed(1)}
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded">
                    <p className="text-gray-600 text-sm">عدد الأجيال</p>
                    <p className="text-2xl font-bold text-green-600">
                      {data.evolution_stats.generations}
                    </p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded">
                    <p className="text-gray-600 text-sm">مجموع اللياقة</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {data.evolution_stats.total_fitness_sum.toFixed(1)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {data && !data.success && !isLoading && (
          <EmptyState
            title="لا توجد توصيات متاحة"
            message="لم نتمكن من العثور على توصيات لك. حاول لاحقاً."
            icon="❌"
          />
        )}
      </div>
    </div>
  );
};
