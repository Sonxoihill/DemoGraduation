import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasAllowedRole = user.roles?.some((r) =>
      allowedRoles.includes(typeof r === 'string' ? r : r.name)
    );

    if (!hasAllowedRole) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-2xl">
              !
            </div>
            <h2 className="text-xl font-bold text-slate-800 mb-2">Không có quyền truy cập</h2>
            <p className="text-slate-600 mb-6 text-sm">
              Tài khoản của bạn không thuộc vai trò được phép truy cập phân vùng này.
            </p>
            <a
              href="/"
              className="inline-block bg-teal-600 text-white font-medium px-6 py-2.5 rounded-xl hover:bg-teal-700 transition"
            >
              Về trang chủ
            </a>
          </div>
        </div>
      );
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
