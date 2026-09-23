import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import {
  BarChart3,
  CalendarCheck,
  Calendar,
  QrCode,
  Users,
  Building2,
  Pill,
  AlertTriangle,
  X,
  Sparkles,
  Radio,
  PackageOpen,
  FlaskConical
} from 'lucide-react';

import DoctorShiftsTab from './components/DoctorShiftsTab';
import AnalyticsTab from './components/AnalyticsTab';
import PaymentConfigTab from './components/PaymentConfigTab';
import UserManagementTab from './components/UserManagementTab';
import DepartmentManagementTab from './components/DepartmentManagementTab';
import MedicationManagementTab from './components/MedicationManagementTab';
import ScheduleGeneratorTab from './components/ScheduleGeneratorTab';
import StockImportTab from './components/StockImportTab';
import LabServiceManagementTab from './components/LabServiceManagementTab';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('doctor-shifts');
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [realtimeAlerts, setRealtimeAlerts] = useState([]);
  const [wsConnected, setWsConnected] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  // WebSocket for Real-time Admin Alerts
  useEffect(() => {
    let client = null;
    try {
      const socket = new SockJS('http://localhost:8080/ws');
      client = new Client({
        webSocketFactory: () => socket,
        reconnectDelay: 5000,
        onConnect: () => {
          setWsConnected(true);
          client.subscribe('/topic/admin/alerts', (message) => {
            if (message.body) {
              const alertData = JSON.parse(message.body);
              setRealtimeAlerts((prev) => [
                { id: Date.now(), ...alertData },
                ...prev.slice(0, 4)
              ]);
            }
          });
        },
        onDisconnect: () => {
          setWsConnected(false);
        }
      });
      client.activate();
    } catch (e) {
      console.warn('Không thể kết nối WebSocket Admin Alerts:', e);
    }

    return () => {
      if (client) client.deactivate();
    };
  }, []);

  const fetchInitialData = async () => {
    try {
      const [docRes, deptRes] = await Promise.all([
        axiosClient.get('/doctors'),
        axiosClient.get('/departments')
      ]);
      if (docRes.success) setDoctors(docRes.data || []);
      if (deptRes.success) setDepartments(deptRes.data || []);
    } catch (err) {
      console.error('Lỗi tải dữ liệu bác sĩ/chuyên khoa:', err);
    }
  };

  const tabs = [
    { key: 'doctor-shifts', label: 'Ca Khám & Doanh Thu Bác Sĩ', icon: CalendarCheck },
    { key: 'schedule-gen', label: 'Sinh Ca Khám Tự Động', icon: Calendar },
    { key: 'analytics', label: 'Báo Cáo Tổng Hợp & ICD-10', icon: BarChart3 },
    { key: 'payment-settings', label: 'Cài Đặt Thanh Toán QR', icon: QrCode },
    { key: 'users', label: 'Quản Lý Nhân Sự', icon: Users },
    { key: 'departments', label: 'Chuyên Khoa', icon: Building2 },
    { key: 'medications', label: 'Kho Thuốc', icon: Pill },
    { key: 'stock-import', label: 'Nhập Kho & Tồn Kho', icon: PackageOpen },
    { key: 'lab-services', label: 'Dịch Vụ CLS', icon: FlaskConical },
  ];

  const removeAlert = (id) => {
    setRealtimeAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Real-time Alerts Banner */}
      {realtimeAlerts.length > 0 && (
        <div className="space-y-2">
          {realtimeAlerts.map((alert) => (
            <div
              key={alert.id}
              className="p-4 bg-amber-500/10 border-2 border-amber-500/30 text-amber-900 rounded-lg flex items-center justify-between shadow-md animate-in slide-in-from-top duration-300"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500 text-white rounded-xl">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="text-xs">
                  <span className="font-bold text-amber-950 uppercase tracking-wider text-[10px] block">
                    CẢNH BÁO TỒN KHO THỜI GIAN THỰC (REAL-TIME)
                  </span>
                  <span>
                    Thuốc <strong>{alert.medicationName}</strong> (ID: {alert.medicationId}) vừa giảm xuống còn{' '}
                    <strong className="text-red-700 font-mono text-sm">{alert.currentStock}</strong>, chạm ngưỡng cảnh báo ({alert.minThreshold}).
                  </span>
                </div>
              </div>
              <button
                onClick={() => removeAlert(alert.id)}
                className="p-1 hover:bg-amber-500/20 rounded-lg text-amber-900 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-gray-800 p-8 rounded-xl text-white shadow-xl border border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold tracking-wider text-blue-400">Phân Hệ Quản Trị Trung Tâm</span>
            {wsConnected && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-500/20 text-green-300 border border-green-500/30">
                <Radio className="w-3 h-3 animate-pulse" /> Live WebSocket
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mt-1 flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-blue-400" />
            Dashboard Quản Trị Phòng Khám & Bác Sĩ
          </h1>
          <p className="text-xs text-gray-300 mt-1">
            Theo dõi ca khám trong ngày, doanh thu bác sĩ, cấu hình mã VietQR và quản lý phân quyền hệ thống
          </p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition shrink-0 ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Component Render */}
      <div>
        {activeTab === 'doctor-shifts' && (
          <DoctorShiftsTab doctors={doctors} departments={departments} />
        )}
        {activeTab === 'schedule-gen' && (
          <ScheduleGeneratorTab doctors={doctors} />
        )}
        {activeTab === 'analytics' && (
          <AnalyticsTab />
        )}
        {activeTab === 'payment-settings' && (
          <PaymentConfigTab />
        )}
        {activeTab === 'users' && (
          <UserManagementTab />
        )}
        {activeTab === 'departments' && (
          <DepartmentManagementTab />
        )}
        {activeTab === 'medications' && (
          <MedicationManagementTab />
        )}
        {activeTab === 'stock-import' && (
          <StockImportTab />
        )}
        {activeTab === 'lab-services' && (
          <LabServiceManagementTab />
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
