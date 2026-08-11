import React from 'react';
import { HeartPulse, Phone, Mail, MapPin, ShieldCheck } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-6 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        {/* Brand Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-white">
            <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
              <HeartPulse className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-black tracking-wider">MINI-HIS</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Hệ thống đặt lịch khám trực tuyến, quản lý bệnh án điện tử và điều phối hàng đợi bệnh nhân thời gian thực cho Bệnh viện & Phòng khám Đa khoa.
          </p>
          <div className="flex items-center gap-2 text-xs text-teal-400">
            <ShieldCheck className="w-4 h-4" /> Bảo mật thông tin y tế theo tiêu chuẩn
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">Chức Năng Chính</h4>
          <ul className="space-y-2 text-xs">
            <li><a href="/" className="hover:text-teal-400 transition">Đặt lịch khám theo bác sĩ</a></li>
            <li><a href="/patient/appointments" className="hover:text-teal-400 transition">Tra cứu lịch hẹn & QR Code</a></li>
            <li><a href="/reception" className="hover:text-teal-400 transition">Check-in quầy tiếp đón</a></li>
            <li><a href="/corridor-queue" target="_blank" className="hover:text-teal-400 transition">Màn hình Tivi gọi số hành lang</a></li>
          </ul>
        </div>

        {/* Specialized Clinics */}
        <div>
          <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">Chuyên Khoa Nổi Bật</h4>
          <ul className="space-y-2 text-xs">
            <li className="text-slate-400">Khoa Nội tổng hợp</li>
            <li className="text-slate-400">Khoa Ngoại phẫu thuật</li>
            <li className="text-slate-400">Khoa Tim mạch & Thần kinh</li>
            <li className="text-slate-400">Khoa Nhi & Sản phụ khoa</li>
          </ul>
        </div>

        {/* Contact info */}
        <div>
          <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">Liên Hệ Hỗ Trợ</h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-teal-400" />
              <span>Hotline Cấp cứu: 1900 - 8888</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-teal-400" />
              <span>contact@mini-his.hospital.vn</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>Tòa nhà Y Tế Trung Tâm, Đồ Án Tốt Nghiệp Mini-HIS</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Mini-HIS System. Đồ án Tốt Nghiệp Hệ thống Đặt lịch khám và Điều phối bệnh nhân.
      </div>
    </footer>
  );
};

export default Footer;
