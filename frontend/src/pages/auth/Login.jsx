import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HeartPulse, Lock, User, AlertCircle, ArrowRight, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import loginMedicalImg from '../../assets/login-medical.jpg';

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

  const handleQuickLogin = async (usr, pwd) => {
    setUsername(usr);
    setPassword(pwd);
    setError('');
    try {
      const res = await login(usr, pwd);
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

  return (
    <div className="min-h-[calc(100vh-4rem)] flex">
      {/* Left: Image Panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img
          src={loginMedicalImg}
          alt="Đội ngũ y tế Mini-HIS"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-teal-900/40 to-transparent" />

        {/* Overlay content */}
        <div className="absolute bottom-0 left-0 right-0 p-10 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/20 rounded-full text-xs font-semibold text-teal-300 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" /> Mini-HIS Healthcare System
          </div>
          <h2 className="text-3xl font-black text-white leading-tight">
            Chào Mừng Đến Với
            <br />
            <span className="bg-gradient-to-r from-teal-400 to-emerald-300 bg-clip-text text-transparent">
              Hệ Thống Y Tế Thông Minh
            </span>
          </h2>
          <div className="flex gap-6 pt-2">
            {[
              { icon: CheckCircle2, text: 'Đặt lịch 24/7' },
              { icon: ShieldCheck, text: 'Bảo mật tuyệt đối' },
              { icon: HeartPulse, text: 'Bác sĩ uy tín' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-white/80 text-xs">
                <item.icon className="w-4 h-4 text-teal-400" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 bg-slate-50 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-teal-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-md w-full relative z-10">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-600 to-emerald-500 text-white shadow-xl shadow-teal-500/20 mb-4">
              <HeartPulse className="w-9 h-9" />
            </div>
            <h2 className="text-2xl font-black text-slate-800">Đăng Nhập Hệ Thống</h2>
            <p className="text-slate-500 text-sm mt-1">Cổng thông tin đặt lịch & điều phối y tế Mini-HIS</p>
          </div>

          {/* Form Card */}
          <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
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
                  <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ví dụ: admin, reception01..."
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2 transition transform active:scale-[0.98] disabled:opacity-50 text-sm"
              >
                {loading ? 'Đang xử lý...' : (
                  <>
                    <span>Đăng nhập</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Quick Login */}
            <div className="mt-8 pt-6 border-t border-slate-100">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                Đăng nhập nhanh (Demo):
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: '🔑 Admin', user: 'admin', pass: 'admin123', style: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100' },
                  { label: '📋 Tiếp tân', user: 'reception01', pass: '123456', style: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' },
                  { label: '🩺 Bác sĩ', user: 'doctor01', pass: '123456', style: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
                  { label: '💊 Dược sĩ', user: 'pharmacist01', pass: '123456', style: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100' }
                ].map((btn, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleQuickLogin(btn.user, btn.pass)}
                    className={`px-3 py-2 border rounded-xl text-xs font-semibold transition text-left ${btn.style}`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 text-center text-sm text-slate-500">
              Chưa có tài khoản?{' '}
              <Link to="/register" className="font-bold text-teal-600 hover:underline">
                Đăng ký ngay
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
