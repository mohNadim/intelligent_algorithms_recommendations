import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
  return (
    <div className="py-12 bg-gray-50 min-h-screen flex items-center justify-center" dir="rtl">
      <div className="text-center">
        <div className="text-9xl mb-4">404</div>
        <h1 className="text-4xl font-bold mb-2">الصفحة غير موجودة</h1>
        <p className="text-xl text-gray-600 mb-8">
          عذراً، الصفحة التي تبحث عنها لم تعد موجودة
        </p>
        <Link
          to="/"
          className="inline-block bg-accent text-white px-8 py-3 rounded-lg hover:bg-blue-600 transition text-lg font-medium"
        >
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
};
