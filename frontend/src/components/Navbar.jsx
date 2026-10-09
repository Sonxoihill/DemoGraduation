import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosClient from '../api/axiosClient';
import {
  HeartPulse,
  Calendar,
  UserCheck,
  Stethoscope,
  Pill,
  BarChart3,
  MonitorPlay,
  LogOut,
  User,
  Menu,
  X,
  FileText,
  KeyRound,
  Lock,
  CheckCircle2,
  AlertCircle,
  FlaskConical
} from 'lucide-react';

const Navbar = () => {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Change Password state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passForm, setPassForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [passLoading, setPassLoading] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (passForm.newPassword !== passForm.confirmPassword) {
      setPassError('Mật khẩu mới và xác nhận mật khẩu không trùng khớp!');
      return;
    }
    if (passForm.newPassword.length < 6) {
      setPassError('Mật khẩu mới phải có ít nhất 6 ký tự!');
      return;
    }

    setPassLoading(true);
    try {
      const res = await axiosClient.post('/auth/change-password', {
        oldPassword: passForm.oldPassword,
        newPassword: passForm.newPassword
      });
      if (res.success) {
        setPassSuccess('Đổi mật khẩu thành công!');
        setPassForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
        setTimeout(() => {
          setShowPasswordModal(false);
          setPassSuccess('');
        }, 1500);
      }
    } catch (err) {
      setPassError(err.message || 'Đổi mật khẩu thất bại!');
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xl font-black bg-gradient-to-r from-teal-700 to-emerald-600 bg-clip-text text-transparent">
                MINI-HIS
              </span>
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 -mt-1">
                Bệnh Viện Đa Khoa
              </span>
            </div>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50 rounded-lg transition"
            >
              Trang chủ
            </Link>

            {/* Role Links */}
            {hasRole('ROLE_PATIENT') && (
              <>
                <Link
                  to="/patient/appointments"
                  className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50 rounded-lg transition"
                >
                  <Calendar className="w-4 h-4 text-teal-600" />
                  Lịch hẹn cá nhân
                </Link>
                <Link
                  to="/patient/profiles"
                  className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50 rounded-lg transition"
                >
                  <FileText className="w-4 h-4 text-teal-600" />
                  Hồ sơ người thân
                </Link>
              </>
            )}

            {hasRole('ROLE_RECEPTIONIST') && (
              <Link
                to="/reception"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition border border-emerald-200"
              >
                <UserCheck className="w-4 h-4" />
                Quầy Tiếp Đón
              </Link>
            )}

            {hasRole('ROLE_DOCTOR') && (
              <Link
                to="/doctor"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition border border-blue-200"
              >
                <Stethoscope className="w-4 h-4" />
                Phòng Bác Sĩ
              </Link>
            )}

            {(hasRole('ROLE_LAB_TECHNICIAN') || hasRole('ROLE_ADMIN')) && (
              <Link
                to="/lab"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-teal-50 text-teal-700 hover:bg-teal-100 rounded-lg transition border border-teal-200"
              >
                <FlaskConical className="w-4 h-4" />
                Phòng Xét Nghiệm
              </Link>
            )}

            {hasRole('ROLE_PHARMACIST') && (
              <Link
                to="/pharmacy"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-purple-50 text-purple-700 hover:bg-purple-100 rounded-lg transition border border-purple-200"
              >
                <Pill className="w-4 h-4" />
                Kho Dược
              </Link>
            )}

            {hasRole('ROLE_ADMIN') && (
              <Link
                to="/admin"
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg transition border border-amber-200"
              >
                <BarChart3 className="w-4 h-4" />
                Quản Trị Hệ Thống
              </Link>
            )}

            <Link
              to="/corridor-queue"
              target="_blank"
              className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
              title="Mở màn hình Tivi gọi số hành lang"
            >
              <MonitorPlay className="w-4 h-4 text-indigo-500" />
              Tivi Gọi Số
            </Link>
          </nav>

          {/* User Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-2 bg-slate-50 pl-3 pr-2 py-1.5 rounded-full border border-slate-200">
                <div className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold">
                  {user.fullName?.charAt(0) || 'U'}
                </div>
                <div className="text-left leading-tight pr-1">
                  <span className="block text-xs font-bold text-slate-800">{user.fullName}</span>
                  <span className="block text-[10px] text-slate-500 font-medium">@{user.username}</span>
                </div>
                <button
                  onClick={() => { setShowPasswordModal(true); setPassError(''); setPassSuccess(''); }}
                  className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-full transition"
                  title="Đổi mật khẩu"
                >
                  <KeyRound className="w-4 h-4" />
                </button>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50 rounded-xl transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-xs transition"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-slate-700 font-medium"
          >
            Trang chủ
          </Link>
          {user ? (
            <>
              <div className="py-2 border-t border-slate-100 text-sm font-bold text-teal-700">
                Xin chào, {user.fullName}
              </div>
              {hasRole('ROLE_PATIENT') && (
                <>
                  <Link
                    to="/patient/appointments"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-slate-700"
                  >
                    Lịch hẹn cá nhân
                  </Link>
                  <Link
                    to="/patient/profiles"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-2 text-slate-700"
                  >
                    Hồ sơ người thân
                  </Link>
                </>
              )}
              {hasRole('ROLE_RECEPTIONIST') && (
                <Link
                  to="/reception"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-emerald-700 font-bold"
                >
                  Quầy Tiếp Đón
                </Link>
              )}
              {hasRole('ROLE_DOCTOR') && (
                <Link
                  to="/doctor"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-blue-700 font-bold"
                >
                  Phòng Khám Bác Sĩ
                </Link>
              )}
              {(hasRole('ROLE_LAB_TECHNICIAN') || hasRole('ROLE_ADMIN')) && (
                <Link
                  to="/lab"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-teal-700 font-bold"
                >
                  Phòng Xét Nghiệm
                </Link>
              )}
              {hasRole('ROLE_PHARMACIST') && (
                <Link
                  to="/pharmacy"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-purple-700 font-bold"
                >
                  Kho Dược Phẩm
                </Link>
              )}
              {hasRole('ROLE_ADMIN') && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-amber-700 font-bold"
                >
                  Quản Trị Hệ Thống
                </Link>
              )}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowPasswordModal(true);
                  setPassError('');
                  setPassSuccess('');
                }}
                className="w-full text-left py-2 text-amber-600 font-medium flex items-center gap-1"
              >
                <KeyRound className="w-4 h-4" /> Đổi mật khẩu
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full text-left py-2 text-red-600 font-medium flex items-center gap-1"
              >
                <LogOut className="w-4 h-4" /> Đăng xuất
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 bg-slate-100 rounded-lg text-slate-800 font-medium"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2 bg-teal-600 text-white rounded-lg font-medium"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Change Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-sm w-full space-y-4 relative animate-in zoom-in duration-150">
            <button
              onClick={() => setShowPasswordModal(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">Đổi Mật Khẩu</h3>
                <p className="text-xs text-slate-500">Cập nhật mật khẩu tài khoản cá nhân</p>
              </div>
            </div>

            {passError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{passError}</span>
              </div>
            )}

            {passSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{passSuccess}</span>
              </div>
            )}

            <form onSubmit={handleChangePasswordSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mật khẩu hiện tại:</label>
                <input
                  type="password"
                  required
                  value={passForm.oldPassword}
                  onChange={(e) => setPassForm({ ...passForm, oldPassword: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mật khẩu mới (ít nhất 6 ký tự):</label>
                <input
                  type="password"
                  required
                  value={passForm.newPassword}
                  onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Xác nhận mật khẩu mới:</label>
                <input
                  type="password"
                  required
                  value={passForm.confirmPassword}
                  onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={passLoading}
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl shadow-md disabled:opacity-50"
                >
                  {passLoading ? 'Đang lưu...' : 'Xác nhận đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

