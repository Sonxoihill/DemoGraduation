import React, { useState, useEffect } from 'react';
import axiosClient from '../../../api/axiosClient';
import { Building2, PlusCircle, Trash2, Edit, Save, X, AlertCircle, CheckCircle2 } from 'lucide-react';

const DepartmentManagementTab = () => {
  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(false);
  const [showCreateDept, setShowCreateDept] = useState(false);
  const [newDept, setNewDept] = useState({ name: '', description: '' });
  const [editingDept, setEditingDept] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoadingDepts(true);
    try {
      const res = await axiosClient.get('/departments');
      if (res.success) setDepartments(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDepts(false);
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosClient.post('/admin/departments', newDept);
      if (res.success) {
        setSuccessMsg('Thêm chuyên khoa thành công!');
        setShowCreateDept(false);
        setNewDept({ name: '', description: '' });
        fetchDepartments();
      }
    } catch (err) {
      setError(err.message || 'Lỗi khi thêm chuyên khoa');
    }
  };

  const handleUpdateDept = async (id) => {
    try {
      const res = await axiosClient.put(`/admin/departments/${id}`, editingDept);
      if (res.success) {
        setSuccessMsg('Cập nhật chuyên khoa thành công!');
        setEditingDept(null);
        fetchDepartments();
      }
    } catch (err) {
      setError(err.message || 'Lỗi khi cập nhật chuyên khoa');
    }
  };

  const handleDeleteDept = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa chuyên khoa này?')) return;
    try {
      await axiosClient.delete(`/admin/departments/${id}`);
      setSuccessMsg('Xóa chuyên khoa thành công!');
      fetchDepartments();
    } catch (err) {
      setError(err.message || 'Lỗi khi xóa chuyên khoa');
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
            <Building2 className="w-5 h-5 text-blue-600" />
            Danh Mục Chuyên Khoa Phòng Khám
          </h2>
          <p className="text-xs text-gray-500">Cấu hình các chuyên khoa khám bệnh và phòng ban trực thuộc</p>
        </div>
        <button
          onClick={() => setShowCreateDept(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4" />
          Thêm Chuyên Khoa
        </button>
      </div>

      {/* Create Department Modal */}
      {showCreateDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/60 ">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg border border-gray-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">Thêm Chuyên Khoa Mới</h3>
              <button onClick={() => setShowCreateDept(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateDept} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Tên chuyên khoa:</label>
                <input
                  type="text"
                  required
                  value={newDept.name}
                  onChange={(e) => setNewDept({ ...newDept, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  placeholder="Khoa Nội Tim Mạch"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">Mô tả / Giới thiệu:</label>
                <textarea
                  rows={3}
                  value={newDept.description}
                  onChange={(e) => setNewDept({ ...newDept, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  placeholder="Chẩn đoán và điều trị các bệnh lý tim mạch, cao huyết áp..."
                />
              </div>
              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateDept(false)}
                  className="w-1/2 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm"
                >
                  Lưu Chuyên Khoa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Departments Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase font-bold tracking-wider text-[10px]">
                <th className="py-3.5 px-4 w-16">ID</th>
                <th className="py-3.5 px-4">Tên Chuyên Khoa</th>
                <th className="py-3.5 px-4">Mô Tả Chi Tiết</th>
                <th className="py-3.5 px-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loadingDepts ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-gray-400">Đang tải danh sách chuyên khoa...</td>
                </tr>
              ) : departments.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-gray-400">Chưa có chuyên khoa nào</td>
                </tr>
              ) : (
                departments.map((d) => {
                  const isEditing = editingDept && editingDept.id === d.id;
                  return (
                    <tr key={d.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3 px-4 font-mono font-bold text-gray-400">#{d.id}</td>
                      <td className="py-3 px-4 font-bold text-gray-900">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingDept.name}
                            onChange={(e) => setEditingDept({ ...editingDept, name: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded-md w-full"
                          />
                        ) : (
                          d.name
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingDept.description || ''}
                            onChange={(e) => setEditingDept({ ...editingDept, description: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded-md w-full"
                          />
                        ) : (
                          d.description || '-'
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleUpdateDept(d.id)}
                              className="p-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition"
                              title="Lưu"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingDept(null)}
                              className="p-1.5 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg transition"
                              title="Hủy"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setEditingDept({ ...d })}
                              className="p-1.5 hover:bg-gray-100 text-gray-600 hover:text-blue-600 rounded-lg transition"
                              title="Sửa chuyên khoa"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteDept(d.id)}
                              className="p-1.5 hover:bg-red-50 text-gray-600 hover:text-red-600 rounded-lg transition"
                              title="Xóa chuyên khoa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DepartmentManagementTab;
