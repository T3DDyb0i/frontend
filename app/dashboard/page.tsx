'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import axios from 'axios';
import { motion } from 'framer-motion';
import { 
    LineChart, Line, AreaChart, Area, BarChart, Bar, 
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

export default function AdminDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    
    //  ระบบจัดการ Theme
    const [isDark, setIsDark] = useState(true);

    // 1. ตรวจสอบสิทธิ์ และดึง Theme จากหน้าอื่น
    useEffect(() => {
        // ดึงค่า Theme เดิมที่เคยบันทึกไว้
        const savedTheme = localStorage.getItem('theme-preference');
        if (savedTheme) {
            setIsDark(savedTheme === 'dark');
        }

        // ในระบบจริงต้องเช็คสิทธิ์ที่นี่ (สมมติว่าเป็น true ไปก่อน)
        setIsAdmin(true); 

        // ฟังก์ชันดึงข้อมูล
        const fetchStats = async () => {
            try {
                const res = await axios.get('http://localhost:3000/products/stats');
                setStats(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();

        //  ตั้งเวลาดึงข้อมูลใหม่ทุก 5 วินาที (Real-time)
        const interval = setInterval(fetchStats, 5000);
        return () => clearInterval(interval);
    }, []);

    //  ฟังก์ชันสลับ Theme และบันทึก
    const toggleTheme = () => {
        const newTheme = !isDark;
        setIsDark(newTheme);
        localStorage.setItem('theme-preference', newTheme ? 'dark' : 'light');
    };

    if (!isAdmin) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center text-red-500 font-mono">
                <h1 className="text-6xl font-black animate-pulse">ACCESS DENIED</h1>
                <p className="mt-4 border border-red-500 p-2">RESTRICTED AREA: ADMIN ONLY</p>
                <Link href="/product" className="mt-8 text-white underline hover:text-red-400">Return to Shop</Link>
            </div>
        );
    }

    if (loading || !stats) {
        return (
            <div className={`min-h-screen flex items-center justify-center font-mono animate-pulse ${isDark ? 'bg-black text-cyan-500' : 'bg-slate-100 text-blue-600'}`}>
                LOADING ANALYTICS...
            </div>
        );
    }

    return (
        <div className={`min-h-screen font-sans p-8 relative overflow-hidden transition-colors duration-700
            ${isDark ? 'bg-black text-white selection:bg-cyan-500 selection:text-black' : 'bg-[#f0f4f8] text-slate-900 selection:bg-blue-500 selection:text-white'}`}
        >
            {/* Background Grid */}
            <div className={`absolute inset-0 pointer-events-none bg-[size:40px_40px] 
                ${isDark 
                    ? 'bg-[linear-gradient(rgba(0,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,255,255,0.03)_1px,transparent_1px)]' 
                    : 'bg-[linear-gradient(rgba(0,0,0,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.03)_1px,transparent_1px)]'}`}
            ></div>

            {/* Header */}
            <header className="relative z-10 flex justify-between items-center mb-10 border-b pb-6 transition-colors border-white/10">
                <div>
                    <h1 className={`text-4xl font-black tracking-tighter transition-colors
                        ${isDark ? 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500' : 'text-blue-700'}`}>
                        กราฟวิเคราะห์ยอดขาย
                    </h1>
                    <p className={`font-mono text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-slate-500'}`}>ระบบตรวจสอบยอดขายแบบเรียลไทม์</p>
                </div>
                <div className="flex gap-4">
                    {/* ปุ่มสลับโหมด */}
                    <button 
                        onClick={toggleTheme}
                        className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-300
                            ${isDark ? 'bg-white/10 border-white/20 text-yellow-400 hover:bg-white/20' : 'bg-slate-200 border-slate-300 text-slate-600 hover:bg-slate-300'}`}
                    >
                        {isDark ? '☀' : '☾'}
                    </button>
                    <Link href="/product">
                        <button className={`px-6 py-2 border rounded transition text-sm font-mono
                            ${isDark ? 'border-white/20 hover:bg-white/10' : 'border-slate-300 hover:bg-white bg-white/50'}`}>
                            ← กลับไปที่หน้าร้าน
                        </button>
                    </Link>
                </div>
            </header>

            {/*  Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 relative z-10">
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`p-6 rounded-xl border backdrop-blur-md ${isDark ? 'bg-gray-900/50 border-cyan-500/30' : 'bg-white/70 border-blue-200 shadow-sm'}`}>
                    <h3 className="text-gray-400 text-xs font-mono mb-2">รายได้รวม</h3>
                    <div className={`text-4xl font-bold ${isDark ? 'text-cyan-400' : 'text-blue-600'}`}>฿{stats.totalRevenue.toLocaleString()}</div>
                </motion.div>
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className={`p-6 rounded-xl border backdrop-blur-md ${isDark ? 'bg-gray-900/50 border-purple-500/30' : 'bg-white/70 border-purple-200 shadow-sm'}`}>
                    <h3 className="text-gray-400 text-xs font-mono mb-2">ยอดสั่งซื้อทั้งหมด</h3>
                    <div className={`text-4xl font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>{stats.totalOrders.toLocaleString()}</div>
                </motion.div>
                <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className={`p-6 rounded-xl border backdrop-blur-md ${isDark ? 'bg-gray-900/50 border-green-500/30' : 'bg-white/70 border-green-200 shadow-sm'}`}>
                    <h3 className="text-gray-400 text-xs font-mono mb-2">สถานะระบบ</h3>
                    <div className={`text-4xl font-bold ${isDark ? 'text-green-400' : 'text-green-600'}`}>ออนไลน์</div>
                </motion.div>
            </div>

            {/*  Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
                {/* 1. Daily Sales */}
                <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`p-6 rounded-xl border transition-colors ${isDark ? 'bg-gray-900/40 border-white/10' : 'bg-white/80 border-slate-200 shadow-lg shadow-blue-100'}`}>
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <span className="w-2 h-6 bg-cyan-500 rounded-full"></span> ยอดขายรายสัปดาห์
                    </h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.dailyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#333" : "#e2e8f0"} />
                                <XAxis dataKey="name" stroke="#888" fontSize={12} />
                                <YAxis stroke="#888" fontSize={12} />
                                <Tooltip contentStyle={{ backgroundColor: isDark ? '#000' : '#fff', borderColor: '#ccc', borderRadius: '8px' }} />
                                <Bar dataKey="total" fill={isDark ? "#06b6d4" : "#2563eb"} radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* 2. 24h Traffic */}
                <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.1 }} className={`p-6 rounded-xl border transition-colors ${isDark ? 'bg-gray-900/40 border-white/10' : 'bg-white/80 border-slate-200 shadow-lg shadow-blue-100'}`}>
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <span className="w-2 h-6 bg-purple-500 rounded-full"></span> รายได้ตลอด 24 ชั่วโมง
                    </h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.hourlyData}>
                                <defs>
                                    <linearGradient id="colorTraffic" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#333" : "#e2e8f0"} />
                                <XAxis dataKey="name" stroke="#888" fontSize={12} interval={3} />
                                <YAxis stroke="#888" fontSize={12} />
                                <Tooltip contentStyle={{ backgroundColor: isDark ? '#000' : '#fff', borderColor: '#ccc', borderRadius: '8px' }} />
                                <Area type="monotone" dataKey="total" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorTraffic)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* 3. Yearly Growth */}
                <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }} className={`col-span-1 lg:col-span-2 p-6 rounded-xl border transition-colors ${isDark ? 'bg-gray-900/40 border-white/10' : 'bg-white/80 border-slate-200 shadow-lg shadow-blue-100'}`}>
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <span className="w-2 h-6 bg-green-500 rounded-full"></span> ยอดเติบโตประจำปี
                    </h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={stats.yearlyData}>
                                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#333" : "#e2e8f0"} />
                                <XAxis dataKey="name" stroke="#888" />
                                <YAxis stroke="#888" />
                                <Tooltip contentStyle={{ backgroundColor: isDark ? '#000' : '#fff', borderColor: '#ccc', borderRadius: '8px' }} />
                                <Line type="monotone" dataKey="total" stroke="#22c55e" strokeWidth={3} dot={{ r: 6, fill: '#22c55e' }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}