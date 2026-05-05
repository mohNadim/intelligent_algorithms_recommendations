import { useState } from 'react';
import { useAuthStore } from '../stores';
import { AlertCircle, Mail, Lock } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal = ({ isOpen, onClose }: LoginModalProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { setUserId: storeUserId } = useAuthStore();

  const handleLogin = () => {
    setError('');
    
    if (!email || !password) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    if (!email.includes('@')) {
      setError('يرجى إدخال بريد إلكتروني صحيح');
      return;
    }

    // Generate a consistent pseudo-random user ID between 1 and 1000 based on email
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
        hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    const id = Math.abs(hash) % 1000 + 1;

    storeUserId(id);
    setEmail('');
    setPassword('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full mx-4 relative overflow-hidden">
        
        {/* Header Decor */}
        <div className="absolute top-0 start-0 w-full h-2 bg-gradient-to-r from-blue-500 to-accent"></div>

        <div className="text-center mb-8 mt-2">
          <h2 className="text-3xl font-black text-gray-800 mb-2">تسجيل الدخول</h2>
          <p className="text-gray-500 text-sm">مرحباً بعودتك! سجل دخولك للمتابعة.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 rounded-xl p-3 mb-6 flex items-center gap-3 text-red-600">
            <AlertCircle size={20} />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        <div className="space-y-4 mb-8">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">البريد الإلكتروني</label>
            <div className="relative">
              <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none text-gray-400">
                <Mail size={18} />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full ps-10 pe-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">كلمة المرور</label>
            <div className="relative">
              <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none text-gray-400">
                <Lock size={18} />
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                placeholder="••••••••"
                className="w-full ps-10 pe-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all"
                dir="ltr"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleLogin}
            className="w-full bg-accent text-white py-3.5 rounded-xl hover:bg-blue-600 hover:shadow-lg transition-all font-bold text-lg"
          >
            تسجيل الدخول
          </button>
          <button
            onClick={onClose}
            className="w-full bg-white border border-gray-200 text-gray-600 py-3.5 rounded-xl hover:bg-gray-50 transition-all font-bold"
          >
            الاستمرار كزائر
          </button>
        </div>
      </div>
    </div>
  );
};
