import React, { useState, useEffect } from 'react';
import axiosClient from '../../../api/axiosClient';
import { Users, PlusCircle, Lock, Unlock, KeyRound, CheckCircle2, AlertCircle, X, Save } from 'lucide-react';

const roleLabels = {
  ROLE_ADMIN: 'Admin',
  ROLE_DOCTOR: 'Bác sĩ',
  ROLE_RECEPTIONIST: 'Tiếp tân',
  ROLE_PHARMACIST: 'Dược sĩ',
  ROLE_PATIENT: 'Bệnh nhân'
};

const UserManagementTab = () => {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
    role: 'ROLE_RECEPTIONIST'
  });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await axiosClient.get('/admin/users');
      if (res.success) setUsers(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axiosClient.post('/admin/users', newUser);
      if (res.success) {
        setSuccessMsg('Tạo tài khoản thành công!');
        setShowCreateUser(false);
        setNewUser({ username: '', password: '', email: '', fullName: '', role: 'ROLE_RECEPTIONIST' });
        fetchUsers();
      }
    } catch (err) {
      setError(err.message || 'Lỗi khi tạo tài khoản');
    }
  };

  const handleToggleUserStatus = async (id) => {
    try {
      const res = await axiosClient.put(`/admin/users/${id}/status`);
      if (res.success) {
        setSuccessMsg(res.message || 'Đã cập nhật trạng thái');
        fetchUsers();
      }
    } catch (err) {
      setError(err.message || 'Lỗi cập nhật trạng thái');
    }
  };

  const handleResetPassword = async (id) => {
    const newPass = window.prompt('Nhập mật khẩu mới cho tài khoản (tối thiểu 6 ký tự):');
    if (!newPass) return;
    try {
      const res = await axiosClient.put(`/admin/users/${id}/reset-password`, { newPassword: newPass });
      if (res.success) {
        setSuccessMsg(res.message || 'Đặt lại mật khẩu thành công');
      }
    } catch (err) {
      setError(err.message || 'Lỗi đặt lại mật khẩu');
    }
  };

  return (
    <div className="space-y-6">
      {successMsg && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-xs rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-xs rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Danh Sách Nhân Sự & Người Dùng
          </h2>
          <p className="text-xs text-gray-500">Quản lý phân quyền, trạng thái tài khoản và cấp lại mật khẩu</p>
        </div>
        <button
          onClick={() => setShowCreateUser(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4" />
          Thêm Tài Khoản
        </button>
      </div>

      {/* Create User Modal */}
      {showCreateUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/60 ">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg border border-gray-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">Tạo Tài Khoản Mới</h3>
              <button onClick={() => setShowCreateUser(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Tên đăng nhập:</label>
                <input
                  type="text"
                  required
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  placeholder="doctor_an"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Mật khẩu:</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  placeholder="Tối thiểu 6 ký tự"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Email:</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  placeholder="bacsi@benhvien.com"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Họ và tên:</label>
                <input
                  type="text"
                  required
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  placeholder="BS. Nguyễn Văn A"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Vai trò:</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden font-medium"
                >
                  <option value="ROLE_DOCTOR">Bác sĩ (ROLE_DOCTOR)</option>
                  <option value="ROLE_RECEPTIONIST">Tiếp tân (ROLE_RECEPTIONIST)</option>
                  <option value="ROLE_PHARMACIST">Dược sĩ (ROLE_PHARMACIST)</option>
                  <option value="ROLE_ADMIN">Quản trị viên (ROLE_ADMIN)</option>
                  <option value="ROLE_PATIENT">Bệnh nhân (ROLE_PATIENT)</option>
                </select>
              </div>
              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateUser(false)}
                  className="w-1/2 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm"
                >
                  Lưu Tài Khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase font-bold tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Tên Đăng Nhập</th>
                <th className="py-3.5 px-4">Họ Và Tên</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">Vai Trò</th>
                <th className="py-3.5 px-4">Trạng Thái</th>
                <th className="py-3.5 px-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loadingUsers ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-400">Đang tải danh sách người dùng...</td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-400">Chưa có người dùng nào</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50/80 transition">
                    <td className="py-3 px-4 font-mono font-bold text-gray-800">{u.username}</td>
                    <td className="py-3 px-4 font-medium text-gray-900">{u.fullName}</td>
                    <td className="py-3 px-4 text-gray-600">{u.email}</td>
                    <td className="py-3 px-4">
                      <div className="flex gap-1 flex-wrap">
                        {u.roles?.map((r, idx) => (
                          <span key={idx} className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold rounded-md">
                            {roleLabels[r] || r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${
                        u.status === 'ACTIVE'
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}>
                        {u.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleResetPassword(u.id)}
                        className="p-1.5 hover:bg-gray-100 text-gray-600 hover:text-amber-600 rounded-lg transition"
                        title="Đặt lại mật khẩu"
                      >
                        <KeyRound className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleUserStatus(u.id)}
                        className={`p-1.5 rounded-lg transition ${
                          u.status === 'ACTIVE'
                            ? 'hover:bg-red-50 text-gray-600 hover:text-red-600'
                            : 'hover:bg-green-50 text-gray-600 hover:text-green-600'
                        }`}
                        title={u.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}
                      >
                        {u.status === 'ACTIVE' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagementTab;
