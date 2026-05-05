import { useAuthStore } from '../stores';
import { useUserBehavior } from '../hooks';
import { useEffect } from 'react';
import { LoadingSkeleton, ErrorMessage, EmptyState } from '../components';
import { formatNumber } from '../utils/formatting';
import { User } from 'lucide-react';

export const ProfilePage = () => {
  const { userId } = useAuthStore();
  const { data, isLoading, error, fetch } = useUserBehavior();

  useEffect(() => {
    if (userId) {
      fetch(userId);
    }
  }, [userId]);

  if (!userId) {
    return (
      <div className="py-12 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
          <EmptyState
            title="سجل دخولك أولاً"
            message="يجب عليك تسجيل الدخول لعرض ملفك الشخصي"
            icon="🔒"
          />
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="py-12 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
          <LoadingSkeleton count={1} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 bg-gray-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-4">
          <ErrorMessage message={error} />
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-gray-50 min-h-screen" dir="rtl">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow p-8 mb-8">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-accent rounded-full flex items-center justify-center">
              <User size={48} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">المستخدم #{userId}</h1>
              <p className="text-gray-600">عضو نشط في المتجر الذكي</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        {data && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Interactions */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-4xl mb-2">📊</div>
              <p className="text-gray-600 text-sm mb-1">إجمالي التفاعلات</p>
              <p className="text-3xl font-bold text-accent">
                {formatNumber(data.total_interactions)}
              </p>
            </div>

            {/* Total Score */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-4xl mb-2">⭐</div>
              <p className="text-gray-600 text-sm mb-1">إجمالي النقاط</p>
              <p className="text-3xl font-bold text-accent">
                {formatNumber(data.total_score)}
              </p>
            </div>

            {/* Average Score */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-4xl mb-2">📈</div>
              <p className="text-gray-600 text-sm mb-1">متوسط النقاط</p>
              <p className="text-3xl font-bold text-accent">
                {data.avg_score.toFixed(2)}
              </p>
            </div>

            {/* Unique Products */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="text-4xl mb-2">🎯</div>
              <p className="text-gray-600 text-sm mb-1">منتجات فريدة</p>
              <p className="text-3xl font-bold text-accent">
                {formatNumber(data.unique_products)}
              </p>
            </div>
          </div>
        )}

        {/* Additional Info */}
        <div className="bg-white rounded-lg shadow p-8 mt-8">
          <h2 className="text-2xl font-bold mb-6">ملخص السلوك</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded">
              <span className="font-medium">نوع المستخدم</span>
              <span className="text-accent font-bold">مستخدم نشط</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded">
              <span className="font-medium">التفاعل العام</span>
              <span className="text-accent font-bold">
                {data && data.total_interactions > 10 ? 'عالي جداً' : data && data.total_interactions > 5 ? 'عالي' : 'متوسط'}
              </span>
            </div>
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded">
              <span className="font-medium">متوسط التقييم</span>
              <span className="text-accent font-bold">
                {data && data.avg_score > 3 ? 'ممتاز' : data && data.avg_score > 2 ? 'جيد' : 'متوسط'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
