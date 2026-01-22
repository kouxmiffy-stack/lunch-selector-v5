'use client';

import { useState, useEffect } from 'react';
import { Restaurant, HistoryRecord } from '../types';
import Link from 'next/link';

export default function HistoryPage() {
    const [history, setHistory] = useState<HistoryRecord[]>([]);
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedRestaurantId, setSelectedRestaurantId] = useState('');

    useEffect(() => {
        fetchHistory();
        fetchRestaurants();
    }, []);

    const fetchHistory = async () => {
        const res = await fetch('/api/history');
        setHistory(await res.json());
    };

    const fetchRestaurants = async () => {
        const res = await fetch('/api/restaurants');
        setRestaurants(await res.json());
    };

    const getDaysInMonth = (year: number, month: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (year: number, month: number) => {
        return new Date(year, month, 1).getDay(); // 0 = Sun
    };

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    // Create calendar grid
    const days = [];
    // Empty slots for previous month
    for (let i = 0; i < firstDay; i++) {
        days.push(null);
    }
    // Days of current month
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(i);
    }

    const handleDateClick = (day: number) => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const existing = history.find(h => h.date === dateStr);

        setSelectedDate(dateStr);
        setSelectedRestaurantId(existing ? existing.restaurantId : '');
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        // Remove existing record for this date if any
        const filtered = history.filter(h => h.date !== selectedDate);

        let newData = filtered;

        // If selectedRestaurantId is present, add new record. If empty, it effectively deletes the old one.
        if (selectedRestaurantId) {
            const restaurantName = restaurants.find(r => r.id === selectedRestaurantId)?.name || '';
            const newRecord: HistoryRecord = {
                id: crypto.randomUUID(),
                date: selectedDate,
                restaurantId: selectedRestaurantId,
                restaurantName: restaurantName
            };
            newData = [...filtered, newRecord];
        }

        await fetch('/api/history', {
            method: 'POST',
            body: JSON.stringify(newData)
        });

        setHistory(newData);
        setIsModalOpen(false);
    };

    const handlePrevMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1));
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
            <div className="max-w-4xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">ランチ履歴カレンダー</h1>
                        <Link href="/" className="text-blue-500 hover:underline text-sm">← 検索画面に戻る</Link>
                    </div>
                </header>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex justify-between items-center mb-6">
                        <button onClick={handlePrevMonth} className="p-2 hover:bg-gray-100 rounded text-gray-600">◀ 前月</button>
                        <h2 className="text-xl font-bold text-gray-800">{year}年 {month + 1}月</h2>
                        <button onClick={handleNextMonth} className="p-2 hover:bg-gray-100 rounded text-gray-600">翌月 ▶</button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2">
                        {['日', '月', '火', '水', '木', '金', '土'].map(d => (
                            <div key={d} className="text-center text-sm font-bold text-gray-500 py-2">
                                {d}
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1 md:gap-2">
                        {days.map((day, idx) => {
                            if (day === null) return <div key={`empty-${idx}`} className="bg-gray-50 rounded min-h-[80px]"></div>;

                            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                            const record = history.find(h => h.date === dateStr);
                            const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

                            return (
                                <div
                                    key={day}
                                    onClick={() => handleDateClick(day)}
                                    className={`min-h-[80px] border rounded p-2 cursor-pointer hover:bg-blue-50 transition-colors relative
                                ${isToday ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-100'}
                            `}
                                >
                                    <span className={`text-sm font-bold ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>{day}</span>
                                    {record && (
                                        <div className="mt-1 text-xs bg-green-100 text-green-800 p-1 rounded break-words">
                                            {record.restaurantName}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
                        <h3 className="text-lg font-bold mb-4 text-gray-800">{selectedDate} のランチ</h3>

                        <div className="mb-4">
                            <label className="block text-sm font-bold text-gray-700 mb-2">行ったお店</label>
                            <select
                                value={selectedRestaurantId}
                                onChange={(e) => setSelectedRestaurantId(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded text-gray-900 bg-white"
                            >
                                <option value="">選択してください</option>
                                {restaurants.map(r => (
                                    <option key={r.id} value={r.id}>{r.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                            >
                                キャンセル
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                                保存
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
