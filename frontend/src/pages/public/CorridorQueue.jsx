import React, { useState, useEffect } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import axiosClient from '../../api/axiosClient';
import { Volume2, MonitorPlay, HeartPulse, Building2, User, Sparkles } from 'lucide-react';

const CorridorQueue = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(1);
  const [currentCall, setCurrentCall] = useState(null);
  const [callHistory, setCallHistory] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    // Connect STOMP WebSocket via SockJS
    const socket = new SockJS('http://localhost:8080/ws');
    const client = new Client({
      webSocketFactory: () => socket,
      debug: (str) => console.log(str),
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
        console.log('Connected to STOMP WebSocket broker!');

        // Subscribe to current department topic
        client.subscribe(`/topic/queue/${selectedDepartmentId}`, (message) => {
          if (message.body) {
            const data = JSON.parse(message.body);
            setCurrentCall(data);
            setCallHistory((prev) => [data, ...prev.slice(0, 4)]);

            // Play audio chime beep sound
            try {
              const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
              const osc = audioCtx.createOscillator();
              const gain = audioCtx.createGain();
              osc.connect(gain);
              gain.connect(audioCtx.destination);
              osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
              gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
              osc.start();
              osc.stop(audioCtx.currentTime + 0.6);
            } catch (e) {
              console.log(e);
            }
          }
        });
      },
      onDisconnect: () => {
        setConnected(false);
      }
    });

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [selectedDepartmentId]);

  const fetchDepartments = async () => {
    try {
      const res = await axiosClient.get('/departments');
      if (res.success && res.data.length > 0) {
        setDepartments(res.data);
        setSelectedDepartmentId(res.data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectedDeptName = departments.find((d) => d.id === Number(selectedDepartmentId))?.name || 'Phòng Khám';

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col justify-between p-6 sm:p-10 font-sans relative overflow-hidden select-none">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-gray-800">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
            <HeartPulse className="w-8 h-8 animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-blue-300">
              BẢNG GỌI SỐ THỜI GIAN THỰC
            </h1>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold mt-0.5">
              Hệ thống Điều phối Bệnh nhân - Bệnh viện Đa khoa Mini-HIS
            </p>
          </div>
        </div>

        {/* Department Selector */}
        <div className="flex items-center gap-3 bg-gray-900 p-2 rounded-lg border border-gray-800">
          <Building2 className="w-5 h-5 text-blue-400 ml-2" />
          <select
            value={selectedDepartmentId}
            onChange={(e) => setSelectedDepartmentId(Number(e.target.value))}
            className="bg-gray-900 text-blue-300 font-bold text-sm focus:outline-none cursor-pointer pr-4 py-1"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <span className={`w-3 h-3 rounded-full mr-2 ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} title={connected ? 'Đã kết nối WebSocket STOMP' : 'Mất kết nối'} />
        </div>
      </div>

      {/* Main Calling TV Display */}
      <div className="my-auto py-8">
        {currentCall ? (
          <div className="bg-gray-900 border-2 border-blue-500/50 rounded-xl p-8 sm:p-14 shadow-lg text-center space-y-6 animate-in zoom-in duration-300 relative">
            <div className="absolute top-4 right-6 flex items-center gap-2 px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs font-bold border border-blue-500/30">
              <Volume2 className="w-4 h-4 animate-bounce" /> ĐANG MỜI VÀO PHÒNG
            </div>

            <span className="text-sm font-bold uppercase tracking-widest text-blue-400">
              {currentCall.departmentName || selectedDeptName}
            </span>

            {/* Queue Number Callout */}
            <div>
              <span className="text-xs uppercase tracking-widest text-gray-400 block mb-1">MỜI SỐ THỨ TỰ</span>
              <span className="text-7xl sm:text-9xl font-bold text-red-400 font-mono tracking-tighter drop-shadow-lg">
                #{currentCall.queueNumber}
              </span>
            </div>

            {/* Patient Name Callout */}
            <div className="pt-4 border-t border-gray-800/80 max-w-2xl mx-auto">
              <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
                {currentCall.patientName}
              </h2>
              <p className="text-sm sm:text-base text-blue-300 font-semibold mt-2">
                Bác sĩ phụ trách: <strong className="text-white">{currentCall.doctorName}</strong>
              </p>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-gray-900/50 rounded-xl border border-gray-800 space-y-4">
            <MonitorPlay className="w-16 h-16 text-gray-600 mx-auto animate-pulse" />
            <h2 className="text-xl font-bold text-gray-300">Đang chờ bác sĩ gọi số tiếp theo...</h2>
            <p className="text-xs text-gray-500">
              Màn hình sẽ tự động cập nhật ngay khi Bác sĩ tại {selectedDeptName} nhấn nút "Gọi Bệnh Nhận Tiếp Theo"
            </p>
          </div>
        )}
      </div>

      {/* History Call Footer Bar */}
      {callHistory.length > 0 && (
        <div className="pt-6 border-t border-gray-800">
          <span className="text-xs font-bold uppercase text-gray-400 mb-3 block">Các số vừa gọi gần nhất:</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {callHistory.slice(1).map((call, idx) => (
              <div key={idx} className="bg-gray-900 p-3 rounded-lg border border-gray-800 flex items-center justify-between">
                <div>
                  <span className="block text-xs font-bold text-blue-300">{call.patientName}</span>
                  <span className="text-[10px] text-gray-500">{call.doctorName}</span>
                </div>
                <span className="text-lg font-bold text-amber-400 font-mono">#{call.queueNumber}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CorridorQueue;
