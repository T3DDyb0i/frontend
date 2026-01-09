'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as random from 'maath/random/dist/maath-random.esm';

// --- หมวดหมู่แนะนำ ---
const SUGGESTED_CATEGORIES = [
    "คอมเซ็ต", "ซีพียู", "เมนบอร์ด", "การ์ดจอ", "แรม", "ฮาร์ดไดร์ฟ", "พาวเวอร์ซัพพลาย", 
    "ชุดระบายความร้อน", "โน๊ตบุ๊ค", "จอมอนิเตอร์", "คีย์บอร์ด", "เมาส์", 
    "อุปกรณ์เสริม", "เคส", "จัดสเปกคอม"
];

// --- StarField ---
function StarField({ isDark }: { isDark: boolean }) {
  const ref = useRef<any>();
  const [sphere] = useState(() => random.inSphere(new Float32Array(5000), { radius: 1.5 }));
  useFrame((state, delta) => {
    ref.current.rotation.x -= delta / 10;
    ref.current.rotation.y -= delta / 15;
  });
  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color={isDark ? "#ffa0e0" : "#1e293b"}
          size={0.005}
          sizeAttenuation={true}
          depthWrite={false}
          opacity={isDark ? 1 : 0.6}
        />
      </Points>
    </group>
  );
}

export default function EditProduct() {
  const router = useRouter();
  const params = useParams(); // ดึง ID จาก URL
  const [isDark, setIsDark] = useState(true);
  
  const [formData, setFormData] = useState({ 
    name: '', 
    price: '', 
    description: '', 
    category: '', 
    image: '',
    colors: '' // ✅ Assignment 1: เพิ่ม state สำหรับสี
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // 1. จดจำธีมจาก LocalStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme-preference');
    if (savedTheme) {
        setIsDark(savedTheme === 'dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('theme-preference', newTheme ? 'dark' : 'light');
  };

  // 2. ดึงข้อมูลสินค้าเดิมมาใส่ใน Form
  useEffect(() => {
    const fetchProduct = async () => {
        try {
            const res = await axios.get(`http://localhost:3000/products/${params.id}`);
            
            // ✅ แปลง Array สีกลับเป็น String คั่นด้วย comma เพื่อแสดงใน input
            const colorsString = res.data.colors ? res.data.colors.join(', ') : '';

            setFormData({
                name: res.data.name,
                price: res.data.price.toString(),
                description: res.data.description,
                category: res.data.category,
                image: res.data.image,
                colors: colorsString // ใส่ค่าสีลงไป
            });
        } catch (error) {
            alert('ไม่พบสินค้า หรือ ระบบมีปัญหา');
            router.push('/product');
        } finally {
            setLoading(false);
        }
    };

    if (params.id) fetchProduct();
  }, [params.id, router]);

  // 3. ฟังก์ชันบันทึกการแก้ไข (PATCH)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const finalCategory = formData.category.trim() || "ทั่วไป";
    const finalImage = formData.image || `https://placehold.co/600x400/${isDark ? '1a1a1a/FFF' : 'e2e8f0/1e293b'}?text=${formData.name}`;
    
    // ✅ แปลง String สีกลับเป็น Array ก่อนส่งไป Backend
    const colorsArray = formData.colors 
      ? formData.colors.split(',').map(c => c.trim()).filter(c => c !== '') 
      : [];

    try {
      await axios.patch(`http://localhost:3000/products/${params.id}`, { 
        ...formData, 
        price: Number(formData.price),
        category: finalCategory,
        image: finalImage,
        colors: colorsArray // ส่ง Array สีไป
      });
      router.push('/product'); 
    } catch { 
        alert('บันทึกไม่สำเร็จ!'); 
        setSaving(false); 
    }
  };

  if (loading) return (
    <div className={`min-h-screen flex items-center justify-center font-mono animate-pulse ${isDark ? 'bg-black text-cyan-500' : 'bg-slate-100 text-blue-600'}`}>
        [ ACCESSING_DATABASE_#{params.id}... ]
    </div>
  );

  return (
    <div className={`relative min-h-screen w-full font-sans transition-colors duration-700 flex items-center justify-center p-4
        ${isDark ? 'bg-black text-white selection:bg-cyan-500 selection:text-black' : 'bg-slate-200 text-slate-900 selection:bg-blue-600 selection:text-white'}`}
    >
      <div className="fixed inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 1] }}>
           <color attach="background" args={[isDark ? '#000000' : '#e2e8f0']} />
           <StarField isDark={isDark} />
        </Canvas>
      </div>

      <div className={`fixed inset-0 z-0 pointer-events-none bg-[size:32px_32px] 
            ${isDark 
                ? 'bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]' 
                : 'bg-[linear-gradient(to_right,#33415520_2px,transparent_2px),linear-gradient(to_bottom,#33415520_2px,transparent_2px)] [mask-image:radial-gradient(ellipse_90%_70%_at_50%_0%,#000_80%,transparent_100%)]'}`}
      ></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`relative z-10 w-full max-w-2xl p-1 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl border
            ${isDark ? 'border-white/10 bg-black/60' : 'border-slate-400 bg-slate-100/80'}`}
      >
        {/* Toggle Theme */}
        <button 
            type="button"
            onClick={toggleTheme}
            className={`absolute top-6 right-6 z-20 w-10 h-10 rounded-full flex items-center justify-center border transition-all
                ${isDark ? 'border-white/20 text-yellow-400 hover:bg-white/10' : 'border-slate-400 text-slate-600 hover:bg-white'}`}
        >
            {isDark ? '☀' : '☾'}
        </button>

        <div className="p-8 md:p-12">
            <h1 className={`text-4xl font-black mb-2 tracking-tighter
                ${isDark ? 'text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500' : 'text-slate-900'}`}
            >
                แก้ไข <span className={isDark ? 'text-white' : 'text-blue-600'}>Product</span>
            </h1>
            <p className={`font-mono text-[10px] tracking-[0.2em] mb-10
                ${isDark ? 'text-cyan-500' : 'text-slate-500'}`}
            >
                // TARGET_ID: {params.id} // SECURE_EDIT_MODE
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* 1. Name */}
                <div className="group">
                    <label className={`block text-[10px] font-bold font-mono mb-2 tracking-widest uppercase
                        ${isDark ? 'text-gray-500 group-hover:text-cyan-400' : 'text-slate-500 group-hover:text-blue-600'}`}
                    >Product Name</label>
                    <input 
                        type="text" required
                        value={formData.name}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                        className={`w-full bg-transparent border-b-2 py-3 px-2 font-mono text-lg outline-none transition-all
                            ${isDark 
                                ? 'border-gray-700 text-white focus:border-cyan-500 focus:bg-white/5' 
                                : 'border-slate-300 text-slate-900 focus:border-blue-600 focus:bg-white'}`}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 2. Price */}
                    <div className="group">
                        <label className={`block text-[10px] font-bold font-mono mb-2 tracking-widest uppercase
                            ${isDark ? 'text-gray-500 group-hover:text-purple-400' : 'text-slate-500 group-hover:text-blue-600'}`}
                        >Price (THB)</label>
                        <input 
                            type="number" required
                            value={formData.price}
                            onChange={e => setFormData({...formData, price: e.target.value})}
                            className={`w-full bg-transparent border-b-2 py-3 px-2 font-mono text-lg outline-none transition-all
                                ${isDark 
                                    ? 'border-gray-700 text-white focus:border-purple-500 focus:bg-white/5' 
                                    : 'border-slate-300 text-slate-900 focus:border-blue-600 focus:bg-white'}`}
                        />
                    </div>

                    {/* 3. Category */}
                    <div className="group">
                         <label className={`block text-[10px] font-bold font-mono mb-2 tracking-widest uppercase
                            ${isDark ? 'text-gray-500 group-hover:text-green-400' : 'text-slate-500 group-hover:text-blue-600'}`}
                        >Category</label>
                        
                        <input 
                            type="text" required
                            value={formData.category}
                            onChange={e => setFormData({...formData, category: e.target.value})}
                            className={`w-full bg-transparent border-b-2 py-3 px-2 font-mono text-lg outline-none transition-all mb-3
                                ${isDark 
                                    ? 'border-gray-700 text-white focus:border-green-500 focus:bg-white/5' 
                                    : 'border-slate-300 text-slate-900 focus:border-blue-600 focus:bg-white'}`}
                        />

                        {/* Quick Selection Chips */}
                        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                            {SUGGESTED_CATEGORIES.map((cat) => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => setFormData({...formData, category: cat})}
                                    className={`px-3 py-1 rounded-full text-[10px] font-mono border whitespace-nowrap transition-all
                                        ${formData.category === cat 
                                            ? (isDark ? 'bg-green-500 text-black border-green-500' : 'bg-blue-600 text-white border-blue-600')
                                            : (isDark ? 'bg-white/5 border-white/10 text-gray-400 hover:border-green-400' : 'bg-white border-slate-300 text-slate-500 hover:border-blue-400')
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 4. Colors (Assignment 1) */}
                <div className="group">
                    <label className={`block text-[10px] font-bold font-mono mb-2 tracking-widest uppercase flex items-center gap-2
                        ${isDark ? 'text-gray-500 group-hover:text-yellow-400' : 'text-slate-500 group-hover:text-blue-600'}`}
                    >
                        Colors <span className="text-[9px] opacity-50 lowercase">(e.g. Red, Blue, Black)</span>
                    </label>
                    <input 
                        type="text"
                        value={formData.colors}
                        onChange={e => setFormData({...formData, colors: e.target.value})}
                        className={`w-full bg-transparent border-b-2 py-3 px-2 font-mono text-lg outline-none transition-all
                            ${isDark 
                                ? 'border-gray-700 text-white focus:border-yellow-500 focus:bg-white/5' 
                                : 'border-slate-300 text-slate-900 focus:border-blue-600 focus:bg-white'}`}
                        placeholder="Red, Blue, Black"
                    />
                </div>

                {/* 5. Image URL */}
                <div className="group">
                    <label className={`block text-[10px] font-bold font-mono mb-2 tracking-widest uppercase
                        ${isDark ? 'text-gray-500 group-hover:text-pink-400' : 'text-slate-500 group-hover:text-blue-600'}`}
                    >Image URL</label>
                    <input 
                        type="text"
                        value={formData.image}
                        onChange={e => setFormData({...formData, image: e.target.value})}
                        className={`w-full bg-transparent border-b-2 py-3 px-2 font-mono text-lg outline-none transition-all
                            ${isDark 
                                ? 'border-gray-700 text-white focus:border-pink-500 focus:bg-white/5' 
                                : 'border-slate-300 text-slate-900 focus:border-blue-600 focus:bg-white'}`}
                    />
                </div>

                {/* 6. Description */}
                <div className="group">
                    <label className={`block text-[10px] font-bold font-mono mb-2 tracking-widest uppercase
                        ${isDark ? 'text-gray-500 group-hover:text-cyan-400' : 'text-slate-500 group-hover:text-blue-600'}`}
                    >Tech Specs</label>
                    <textarea 
                        rows={2}
                        value={formData.description}
                        onChange={e => setFormData({...formData, description: e.target.value})}
                        className={`w-full bg-transparent border-2 rounded-lg p-3 font-mono text-xs outline-none transition-all
                            ${isDark 
                                ? 'border-gray-700 text-gray-300 focus:border-cyan-500 focus:bg-white/5' 
                                : 'border-slate-300 text-slate-700 focus:border-blue-600 focus:bg-white'}`}
                    />
                </div>

                {/* Actions */}
                <div className="flex gap-4 pt-4">
                    <Link href="/product" className="flex-1">
                        <button type="button" className={`w-full py-4 rounded font-bold tracking-widest transition-all border text-xs
                            ${isDark 
                                ? 'border-gray-600 text-gray-400 hover:bg-gray-800' 
                                : 'border-slate-400 text-slate-600 hover:bg-white'}`}
                        >
                            [ ยกเลิก ]
                        </button>
                    </Link>
                    <button 
                        type="submit" 
                        disabled={saving}
                        className={`flex-[2] py-4 rounded font-bold tracking-widest transition-all shadow-lg flex justify-center items-center gap-2 text-xs
                            ${isDark 
                                ? 'bg-cyan-600 text-black hover:bg-cyan-400 shadow-cyan-500/20' 
                                : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-500/20'}
                            ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {saving ? 'UPDATING...' : '[ บันทึกการแก้ไข ]'}
                    </button>
                </div>
            </form>
        </div>
      </motion.div>
    </div>
  );
}