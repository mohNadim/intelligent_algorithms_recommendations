import { useEffect } from 'react';
import { useSystemStats, useSystemHealth } from '../hooks';
import { LoadingSkeleton, ErrorMessage } from '../components';
import { formatNumber } from '../utils/formatting';
import { RefreshCw } from 'lucide-react';

export const DashboardPage = () => {
  const { data: stats, isLoading: statsLoading, error: statsError, fetch: fetchStats } = useSystemStats();
  const { data: health, isLoading: healthLoading, error: healthError, fetch: fetchHealth } = useSystemHealth();

  useEffect(() => {
    fetchStats();
    fetchHealth();
  }, []);

  const handleRefresh = async () => {
    await fetchStats();
    await fetchHealth();
  };

  return (
    <div className="py-12 bg-gray-50 min-h-screen" dir="rtl">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">لوحة التحكم</h1>
          <button
            onClick={handleRefresh}
            disabled={statsLoading || healthLoading}
            className="flex items-center gap-2 bg-accent text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition disabled:opacity-50"
          >
            <RefreshCw size={18} className={statsLoading || healthLoading ? 'animate-spin' : ''} />
            تحديث
          </button>
        </div>

        {/* System Health */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-2xl font-bold mb-6">حالة النظام</h2>
          
          {healthError && <ErrorMessage message={healthError} />}
          
          {healthLoading && <LoadingSkeleton count={1} />}

          {health && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                <p className="text-green-600 font-medium mb-2">حالة الخادم</p>
                <p className="text-3xl font-bold text-green-700">
                  {health.status === 'healthy' ? '✅ سليم' : '❌ معطل'}
                </p>
              </div>
              <div className={`p-6 rounded-lg border ${health.data_loaded ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                <p className={health.data_loaded ? 'text-green-600' : 'text-red-600'} className="font-medium mb-2">
                  حالة البيانات
                </p>
                <p className={health.data_loaded ? 'text-3xl font-bold text-green-700' : 'text-3xl font-bold text-red-700'}>
                  {health.data_loaded ? '✅ محملة' : '❌ غير محملة'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Statistics */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-6">إحصائيات النظام</h2>

          {statsError && <ErrorMessage message={statsError} />}

          {statsLoading && <LoadingSkeleton count={4} />}

          {stats && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Users */}
                <div className="bg-blue-50 p-6 rounded-lg">
                  <p className="text-blue-600 font-medium text-sm mb-2">إجمالي المستخدمين</p>
                  <p className="text-4xl font-bold text-blue-700">
                    {formatNumber(stats.total_users)}
                  </p>
                  <p className="text-xs text-blue-500 mt-2">👥 مستخدم نشط</p>
                </div>

                {/* Total Products */}
                <div className="bg-green-50 p-6 rounded-lg">
                  <p className="text-green-600 font-medium text-sm mb-2">إجمالي المنتجات</p>
                  <p className="text-4xl font-bold text-green-700">
                    {formatNumber(stats.total_products)}
                  </p>
                  <p className="text-xs text-green-500 mt-2">📦 منتج متاح</p>
                </div>

                {/* Total Interactions */}
                <div className="bg-purple-50 p-6 rounded-lg">
                  <p className="text-purple-600 font-medium text-sm mb-2">إجمالي التفاعلات</p>
                  <p className="text-4xl font-bold text-purple-700">
                    {formatNumber(stats.total_interactions)}
                  </p>
                  <p className="text-xs text-purple-500 mt-2">📊 تفاعل</p>
                </div>

                {/* Total Ratings */}
                <div className="bg-orange-50 p-6 rounded-lg">
                  <p className="text-orange-600 font-medium text-sm mb-2">إجمالي التقييمات</p>
                  <p className="text-4xl font-bold text-orange-700">
                    {formatNumber(stats.total_ratings)}
                  </p>
                  <p className="text-xs text-orange-500 mt-2">⭐ تقييم</p>
                </div>
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-xl font-bold mb-4">الفئات المتاحة</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {stats.categories && stats.categories.map((category, index) => (
                    <div key={index} className="bg-gray-100 p-3 rounded text-center">
                      <p className="text-sm font-medium text-gray-800">{category}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
