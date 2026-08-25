import React, { useState, useEffect } from 'react';
import axiosClient from '../../../api/axiosClient';
import { Pill, PlusCircle, Trash2, Edit, Save, X, AlertCircle, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

const MedicationManagementTab = () => {
  const [medications, setMedications] = useState([]);
  const [loadingMeds, setLoadingMeds] = useState(false);
  const [showCreateMed, setShowCreateMed] = useState(false);
  const [newMed, setNewMed] = useState({
    name: '',
    activeIngredient: '',
    unit: 'Viên',
    stockQuantity: 0,
    minThreshold: 10,
    price: 0,
    expirationDate: '',
    shelfLocation: ''
  });
  const [editingMed, setEditingMed] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchMedications();
  }, []);

  const fetchMedications = async () => {
    setLoadingMeds(true);
    try {
      const res = await axiosClient.get('/admin/medications');
      if (res.success) setMedications(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMeds(false);
    }
  };

  const handleCreateMed = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosClient.post('/admin/medications', {
        ...newMed,
        stockQuantity: Number(newMed.stockQuantity),
        minThreshold: Number(newMed.minThreshold),
        price: Number(newMed.price)
      });
      if (res.success) {
        setSuccessMsg('Thêm thuốc vào kho thành công!');
        setShowCreateMed(false);
        setNewMed({ name: '', activeIngredient: '', unit: 'Viên', stockQuantity: 0, minThreshold: 10, price: 0, expirationDate: '', shelfLocation: '' });
        fetchMedications();
      }
    } catch (err) {
      setError(err.message || 'Lỗi khi thêm thuốc');
    }
  };

  const handleUpdateMed = async (id) => {
    try {
      const res = await axiosClient.put(`/admin/medications/${id}`, {
        ...editingMed,
        stockQuantity: Number(editingMed.stockQuantity),
        minThreshold: Number(editingMed.minThreshold),
        price: Number(editingMed.price)
      });
      if (res.success) {
        setSuccessMsg('Cập nhật thuốc thành công!');
        setEditingMed(null);
        fetchMedications();
      }
    } catch (err) {
      setError(err.message || 'Lỗi khi cập nhật thuốc');
    }
  };

  const handleDeleteMed = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa thuốc này?')) return;
    try {
      await axiosClient.delete(`/admin/medications/${id}`);
      setSuccessMsg('Xóa thuốc thành công!');
      fetchMedications();
    } catch (err) {
      setError(err.message || 'Lỗi khi xóa thuốc');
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
            <Pill className="w-5 h-5 text-blue-600" />
            Quản Lý Danh Mục & Kho Dược Phẩm
          </h2>
          <p className="text-xs text-gray-500">Kiểm kê số lượng tồn kho, giá bán, hạn sử dụng và ngưỡng cảnh báo hết hàng</p>
        </div>
        <button
          onClick={() => setShowCreateMed(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4" />
          Thêm Thuốc Mới
        </button>
      </div>

      {/* Create Medication Modal */}
      {showCreateMed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/60 ">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-lg border border-gray-100 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <h3 className="text-base font-bold text-gray-900">Thêm Thuốc Mới Vào Kho</h3>
              <button onClick={() => setShowCreateMed(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateMed} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Tên biệt dược:</label>
                  <input
                    type="text"
                    required
                    value={newMed.name}
                    onChange={(e) => setNewMed({ ...newMed, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                    placeholder="Paracetamol 500mg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Hoạt chất chính:</label>
                  <input
                    type="text"
                    value={newMed.activeIngredient}
                    onChange={(e) => setNewMed({ ...newMed, activeIngredient: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                    placeholder="Acetaminophen"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Đơn vị tính:</label>
                  <select
                    value={newMed.unit}
                    onChange={(e) => setNewMed({ ...newMed, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  >
                    <option value="Viên">Viên</option>
                    <option value="Vỉ">Vỉ</option>
                    <option value="Hộp">Hộp</option>
                    <option value="Gói">Gói</option>
                    <option value="Chai">Chai</option>
                    <option value="Ống">Ống</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Số lượng tồn kho ban đầu:</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newMed.stockQuantity}
                    onChange={(e) => setNewMed({ ...newMed, stockQuantity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Ngưỡng cảnh báo tối thiểu:</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newMed.minThreshold}
                    onChange={(e) => setNewMed({ ...newMed, minThreshold: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Đơn giá (VNĐ):</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={newMed.price}
                    onChange={(e) => setNewMed({ ...newMed, price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Hạn sử dụng:</label>
                  <input
                    type="date"
                    value={newMed.expirationDate}
                    onChange={(e) => setNewMed({ ...newMed, expirationDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Vị trí khay kệ:</label>
                  <input
                    type="text"
                    value={newMed.shelfLocation}
                    onChange={(e) => setNewMed({ ...newMed, shelfLocation: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-hidden"
                    placeholder="Kệ A - Khay 03"
                  />
                </div>
              </div>
              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateMed(false)}
                  className="w-1/2 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm"
                >
                  Lưu Thuốc
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Medications Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 uppercase font-bold tracking-wider text-[10px]">
                <th className="py-3.5 px-4">Tên Thuốc</th>
                <th className="py-3.5 px-4">Hoạt Chất</th>
                <th className="py-3.5 px-4">Đơn Vị</th>
                <th className="py-3.5 px-4">Tồn Kho</th>
                <th className="py-3.5 px-4">Đơn Giá</th>
                <th className="py-3.5 px-4">Hạn Dùng</th>
                <th className="py-3.5 px-4">Vị Trí</th>
                <th className="py-3.5 px-4 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loadingMeds ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-gray-400">Đang tải kho thuốc...</td>
                </tr>
              ) : medications.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-gray-400">Kho thuốc hiện chưa có dữ liệu</td>
                </tr>
              ) : (
                medications.map((m) => {
                  const isEditing = editingMed && editingMed.id === m.id;
                  const isLow = m.minThreshold && m.stockQuantity <= m.minThreshold;
                  return (
                    <tr key={m.id} className={`hover:bg-gray-50/80 transition ${isLow ? 'bg-amber-50/40' : ''}`}>
                      <td className="py-3 px-4 font-bold text-gray-900">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingMed.name}
                            onChange={(e) => setEditingMed({ ...editingMed, name: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded-md w-full"
                          />
                        ) : (
                          <div className="flex items-center gap-2">
                            <span>{m.name}</span>
                            {isLow && (
                              <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-sm flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3 text-amber-600" /> Sắp hết
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingMed.activeIngredient || ''}
                            onChange={(e) => setEditingMed({ ...editingMed, activeIngredient: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded-md w-full"
                          />
                        ) : (
                          m.activeIngredient || '-'
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-700">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingMed.unit}
                            onChange={(e) => setEditingMed({ ...editingMed, unit: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded-md w-16"
                          />
                        ) : (
                          m.unit
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editingMed.stockQuantity}
                            onChange={(e) => setEditingMed({ ...editingMed, stockQuantity: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded-md w-20 font-bold"
                          />
                        ) : (
                          <span className={isLow ? 'text-amber-700 font-bold' : 'text-gray-900'}>
                            {m.stockQuantity}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-blue-700 font-bold">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editingMed.price}
                            onChange={(e) => setEditingMed({ ...editingMed, price: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded-md w-24"
                          />
                        ) : (
                          `${Number(m.price || 0).toLocaleString('vi-VN')} đ`
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600 font-mono">
                        {isEditing ? (
                          <input
                            type="date"
                            value={editingMed.expirationDate || ''}
                            onChange={(e) => setEditingMed({ ...editingMed, expirationDate: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded-md"
                          />
                        ) : (
                          m.expirationDate || '-'
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editingMed.shelfLocation || ''}
                            onChange={(e) => setEditingMed({ ...editingMed, shelfLocation: e.target.value })}
                            className="px-2 py-1 border border-gray-300 rounded-md w-24"
                          />
                        ) : (
                          m.shelfLocation || '-'
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleUpdateMed(m.id)}
                              className="p-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition"
                              title="Lưu"
                            >
                              <Save className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingMed(null)}
                              className="p-1.5 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-lg transition"
                              title="Hủy"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setEditingMed({ ...m })}
                              className="p-1.5 hover:bg-gray-100 text-gray-600 hover:text-blue-600 rounded-lg transition"
                              title="Sửa thuốc"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteMed(m.id)}
                              className="p-1.5 hover:bg-red-50 text-gray-600 hover:text-red-600 rounded-lg transition"
                              title="Xóa thuốc"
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

export default MedicationManagementTab;
