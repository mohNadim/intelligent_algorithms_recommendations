export const Footer = () => {
  return (
    <footer className="bg-secondary text-gray-400 mt-12" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="text-white font-bold mb-4">عن المتجر</h3>
            <p className="text-sm">
              متجر ذكي يستخدم تقنيات الخوارزميات الجينية لتقديم توصيات منتجات مخصصة لكل مستخدم.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-white font-bold mb-4">الروابط السريعة</h3>
            <ul className="text-sm space-y-2">
              <li>
                <a href="#" className="hover:text-accent transition">
                  سياسة الخصوصية
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition">
                  شروط الخدمة
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-accent transition">
                  تواصل معنا
                </a>
              </li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-white font-bold mb-4">معلومات</h3>
            <p className="text-sm">
              📧 البريد: info@smartstore.com
              <br />
              📱 الهاتف: +966 123 456 789
            </p>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm">
          <p>© 2026 المتجر الذكي. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
};
