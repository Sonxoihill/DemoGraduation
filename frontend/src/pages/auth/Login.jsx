import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HeartPulse, Lock, User, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await login(username, password);
      if (res && res.success && res.user) {
        const roles = res.user.roles || [];
        const roleNames = roles.map(r => typeof r === 'string' ? r : r.name);

        if (roleNames.includes('ROLE_ADMIN')) {
          navigate('/admin');
        } else if (roleNames.includes('ROLE_DOCTOR')) {
          navigate('/doctor');
        } else if (roleNames.includes('ROLE_RECEPTIONIST')) {
          navigate('/reception');
        } else if (roleNames.includes('ROLE_PHARMACIST')) {
          navigate('/pharmacy');
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      setError(err.message || 'Đăng nhập không thành công, vui lòng kiểm tra lại');
    }
  };

  const handleQuickLogin = (usr, pwd) => {
    setUsername(usr);
    setPassword(pwd);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-12 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full relative">
        {/* Logo Card */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white shadow-xl shadow-teal-500/20 mb-3">
            <HeartPulse className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-black text-slate-800">Đăng Nhập Hệ Thống</h2>
          <p className="text-slate-500 text-xs mt-1">Cổng thông tin đặt lịch & điều phối y tế Mini-HIS</p>
        </div>

        {/* Login Card */}
        <div className="bg-white/90 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-slate-100">
          {error && (
            <div className="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Tên đăng nhập / SĐT
              </label>
              <div className="relative">
                <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ví dụ: admin, reception01..."
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 transition transform active:scale-98 disabled:opacity-50"
            >
              {loading ? 'Đang xử lý...' : (
                <>
                  <span>Vào hệ thống</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Login Section for Testing */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
              Đăng nhập nhanh dữ liệu thử nghiệm:
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin', 'admin123')}
                className="px-2.5 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg font-medium hover:bg-amber-100 transition text-left"
              >
                🔑 Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('reception01', '123456')}
                className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg font-medium hover:bg-emerald-100 transition text-left"
              >
                📋 Tiếp tân
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('doctor01', '123456')}
                className="px-2.5 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-medium hover:bg-blue-100 transition text-left"
              >
                🩺 Bác sĩ
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('pharmacist01', '123456')}
                className="px-2.5 py-1.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg font-medium hover:bg-purple-100 transition text-left"
              >
                💊 Dược sĩ
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-500">
            Chưa có tài khoản bệnh nhân?{' '}
            <Link to="/register" className="font-bold text-teal-600 hover:underline">
              Đăng ký ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
