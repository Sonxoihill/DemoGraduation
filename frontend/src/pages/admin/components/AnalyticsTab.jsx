import React, { useState, useEffect } from 'react';
import axiosClient from '../../../api/axiosClient';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { BarChart3, TrendingUp, AlertTriangle, Pill, FileDown } from 'lucide-react';


const COLORS = ['#14b8a6', '#0284c7', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981'];

const AnalyticsTab = () => {
  const [revenueData, setRevenueData] = useState([]);
  const [topDiseases, setTopDiseases] = useState([]);
  const [lowStockMeds, setLowStockMeds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const startDate = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
      const endDate = new Date().toISOString().split('T')[0];

      const revenueRes = await axiosClient.get(`/admin/analytics/revenue?startDate=${startDate}&endDate=${endDate}`);
      if (revenueRes.success) {
        const rawBreakdown = revenueRes.data?.dailyBreakdown || [];
        setRevenueData(rawBreakdown.map((item) => {
          const rev = Number(item.totalRevenue ?? item.revenue ?? 0);
          return {
            ...item,
            totalRevenue: rev,
            revenue: rev,
            totalAppointments: Number(item.totalAppointments ?? 0),
          };
        }));
      }

      const diseasesRes = await axiosClient.get(`/admin/analytics/top-icd10?startDate=${startDate}&endDate=${endDate}`);
      if (diseasesRes.success) {
        const topData = diseasesRes.data?.topDiagnoses || [];
        setTopDiseases(topData.map(d => ({ code: d.icd10Code, nameVi: d.diseaseName, count: d.count })));
      }

      const lowStockRes = await axiosClient.get('/admin/medications/low-stock');
      if (lowStockRes.success) setLowStockMeds(lowStockRes.data || []);
    } catch (err) {
      console.error('Lỗi tải dữ liệu analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  const startDate = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
  const endDate = new Date().toISOString().split('T')[0];

  const handleExcelExport = (type) => {
    const base = '/api/v1/export/excel';
    if (type === 'revenue') window.open(`${base}/revenue?startDate=${startDate}&endDate=${endDate}`, '_blank');
    if (type === 'appointments') window.open(`${base}/appointments?startDate=${startDate}&endDate=${endDate}`, '_blank');
    if (type === 'medications') window.open(`${base}/medications`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Excel Export Row */}
      <div className="flex flex-wrap gap-2 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
        <span className="text-xs font-bold text-emerald-800 flex items-center gap-1 mr-2">
          <FileDown className="w-4 h-4" /> Xuất Excel:
        </span>
        <button onClick={() => handleExcelExport('revenue')}
          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition">
          <FileDown className="w-3.5 h-3.5" /> Doanh Thu (30 ngày)
        </button>
        <button onClick={() => handleExcelExport('appointments')}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition">
          <FileDown className="w-3.5 h-3.5" /> Danh Sách Lịch Hẹn
        </button>
        <button onClick={() => handleExcelExport('medications')}
          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition">
          <FileDown className="w-3.5 h-3.5" /> Tồn Kho Thuốc
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Revenue Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-600" />
              Doanh Thu Khám Bệnh 30 Ngày Gần Nhất
            </h3>
            <span className="text-[11px] text-gray-400 font-bold">VNĐ</span>
          </div>

          <div className="h-64 w-full">
            {revenueData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-400">
                Chưa có dữ liệu doanh thu trong khoảng thời gian này
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                  <defs>
                    <linearGradient id="revenueBarGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0d9488" stopOpacity={1} />
                      <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.85} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    tickLine={false}
                    tickFormatter={(v) => {
                      if (!v) return '';
                      const parts = v.split('-');
                      return parts.length === 3 ? `${parts[2]}/${parts[1]}` : v;
                    }}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#64748b' }}
                    tickLine={false}
                    tickFormatter={(v) => `${(v / 1000).toLocaleString('vi-VN')}k`}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      `${Number(value).toLocaleString('vi-VN')} đ`,
                      'Doanh thu'
                    ]}
                    labelFormatter={(label) => `Ngày: ${label}`}
                    contentStyle={{
                      borderRadius: '0.75rem',
                      border: '1px solid #cbd5e1',
                      fontSize: '12px',
                      backgroundColor: '#ffffff',
                      boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Bar
                    dataKey="revenue"
                    name="Doanh thu"
                    fill="#0d9488"
                    radius={[6, 6, 0, 0]}
                    minPointSize={4}
                  >
                    {revenueData.map((entry, index) => (
                      <Cell key={`bar-${index}`} fill="url(#revenueBarGradient)" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top ICD-10 Pie Chart */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-600" />
              Mô Hình Bệnh Tật (Top 10 ICD-10)
            </h3>
            <span className="text-[11px] text-gray-400 font-bold">Tỷ trọng ca khám</span>
          </div>

          <div className="h-64 w-full">
            {topDiseases.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-400">
                Chưa có dữ liệu chẩn đoán ICD-10
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topDiseases}
                    dataKey="count"
                    nameKey="nameVi"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={({ code }) => code}
                  >
                    {topDiseases.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name, item) => [`${value} ca (${item.payload.code})`, name]}
                    contentStyle={{ borderRadius: '1rem', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Low Stock Warning Box */}
      {lowStockMeds.length > 0 && (
        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <span>Cảnh Báo Kho Dược: {lowStockMeds.length} loại thuốc dưới ngưỡng an toàn</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {lowStockMeds.map((m) => (
              <div key={m.id} className="bg-white p-3.5 rounded-lg border border-amber-200 shadow-xs flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-gray-900">{m.name}</div>
                  <div className="text-[10px] text-gray-500">Vị trí: {m.shelfLocation || 'Chưa định vị'}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-red-600 font-mono">{m.stockQuantity} {m.unit}</div>
                  <div className="text-[10px] text-amber-700">Ngưỡng: {m.minThreshold}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyticsTab;
