import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, Phone, Mail, MapPin, ShieldCheck, Clock, Calendar, ArrowRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 relative overflow-hidden">
      {/* Decorative */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top CTA Bar */}
      <div className="border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white shadow-lg shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-white text-base font-bold">Cần hỗ trợ khẩn cấp?</h3>
              <p className="text-sm text-slate-400">Gọi ngay Hotline cấp cứu 24/7 của chúng tôi</p>
            </div>
          </div>
          <a
            href="tel:19008888"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white font-bold text-sm rounded-2xl shadow-lg shadow-teal-500/20 transition-all hover:-translate-y-0.5"
          >
            <Phone className="w-4 h-4" />
            1900 - 8888
          </a>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Info */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white shadow-md">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black text-white tracking-wider">MINI-HIS</span>
              <span className="block text-[10px] uppercase tracking-wider text-slate-500 -mt-0.5">Bệnh Viện Đa Khoa</span>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Hệ thống đặt lịch khám trực tuyến, quản lý bệnh án điện tử và điều phối hàng đợi bệnh nhân thời gian thực.
          </p>
          <div className="flex items-center gap-2 text-xs text-teal-400 font-medium">
            <ShieldCheck className="w-4 h-4" /> Bảo mật thông tin y tế theo tiêu chuẩn
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-5 flex items-center gap-2">
            <div className="w-1 h-4 bg-teal-500 rounded-full" />
            Chức Năng Chính
          </h4>
          <ul className="space-y-3 text-sm">
            {[
              { to: '/', label: 'Đặt lịch khám theo bác sĩ', icon: Calendar },
              { to: '/patient/appointments', label: 'Tra cứu lịch hẹn & QR', icon: Clock },
              { to: '/reception', label: 'Check-in quầy tiếp đón', icon: ArrowRight }
            ].map((link, i) => (
              <li key={i}>
                <Link to={link.to} className="flex items-center gap-2 text-slate-400 hover:text-teal-400 transition group">
                  <link.icon className="w-3.5 h-3.5 text-slate-600 group-hover:text-teal-500 transition" />
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <a href="/corridor-queue" target="_blank" className="flex items-center gap-2 text-slate-400 hover:text-teal-400 transition group">
                <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-teal-500 transition" />
                Màn hình Tivi gọi số
              </a>
            </li>
          </ul>
        </div>

        {/* Specialized Clinics */}
        <div>
          <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-5 flex items-center gap-2">
            <div className="w-1 h-4 bg-teal-500 rounded-full" />
            Chuyên Khoa Nổi Bật
          </h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-teal-500/50" /> Khoa Nội tổng hợp</li>
            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-teal-500/50" /> Khoa Ngoại phẫu thuật</li>
            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-teal-500/50" /> Khoa Tim mạch & Thần kinh</li>
            <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-teal-500/50" /> Khoa Nhi & Sản phụ khoa</li>
          </ul>
        </div>

        {/* Contact info */}
        <div>
          <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-5 flex items-center gap-2">
            <div className="w-1 h-4 bg-teal-500 rounded-full" />
            Liên Hệ Hỗ Trợ
          </h4>
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-500/10 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <span className="block text-xs text-slate-500">Hotline Cấp cứu</span>
                <span className="text-white font-bold">1900 - 8888</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-500/10 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <span className="block text-xs text-slate-500">Email</span>
                <span className="text-slate-300">contact@mini-his.hospital.vn</span>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-teal-500/10 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <span className="block text-xs text-slate-500">Địa chỉ</span>
                <span className="text-slate-300">Tòa nhà Y Tế Trung Tâm, Đồ Án Tốt Nghiệp</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>&copy; {new Date().getFullYear()} Mini-HIS System. Đồ án Tốt Nghiệp — Hệ thống Đặt lịch khám và Điều phối bệnh nhân.</span>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-300 cursor-pointer transition">Chính sách bảo mật</span>
            <span className="hover:text-slate-300 cursor-pointer transition">Điều khoản sử dụng</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
