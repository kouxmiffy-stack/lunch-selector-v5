'use client';

import { useState, useEffect } from 'react';
import { Restaurant, OpenDays } from '../types';
import Link from 'next/link';

const EMPTY_RESTAURANT: Restaurant = {
    id: '',
    name: '',
    address: '',
    maxPeople: 4,
    openDays: {
        mon: true,
        tue: true,
        wed: true,
        thu: true,
        fri: true,
    },
    note: '',
};

export default function Manage() {
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRestaurant, setEditingRestaurant] = useState<Restaurant>(EMPTY_RESTAURANT);

    useEffect(() => {
        fetchRestaurants();
    }, []);

    const fetchRestaurants = async () => {
        try {
            const res = await fetch('/api/restaurants');
            const data = await res.json();
            setRestaurants(data);
        } catch (error) {
            console.error('Failed to fetch', error);
        } finally {
            setLoading(false);
        }
    };

    const saveRestaurants = async (newData: Restaurant[]) => {
        try {
            await fetch('/api/restaurants', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newData),
            });
            setRestaurants(newData);
        } catch (error) {
            console.error('Failed to save', error);
            alert('保存に失敗しました');
        }
    };

    const handleAdd = () => {
        setEditingRestaurant({ ...EMPTY_RESTAURANT, id: crypto.randomUUID() });
        setIsModalOpen(true);
    };

    const handleEdit = (r: Restaurant) => {
        setEditingRestaurant({ ...r });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('本当に削除しますか？')) return;
        const newData = restaurants.filter((r) => r.id !== id);
        await saveRestaurants(newData);
    };

    const handleSaveModal = async () => {
        if (!editingRestaurant.name) {
            alert('店名は必須です');
            return;
        }

        let newData = [...restaurants];
        const index = newData.findIndex((r) => r.id === editingRestaurant.id);

        if (index >= 0) {
            newData[index] = editingRestaurant;
        } else {
            newData.push(editingRestaurant);
        }

        await saveRestaurants(newData);
        setIsModalOpen(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
            <div className="max-w-4xl mx-auto">
                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">店舗データ管理</h1>
                        <Link href="/" className="text-blue-500 hover:underline text-sm">← 検索画面に戻る</Link>
                    </div>
                    <button
                        onClick={handleAdd}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        + 新規追加
                    </button>
                </header>

                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-100 text-gray-600 text-sm">
                            <tr>
                                <th className="p-4 font-semibold">店名</th>
                                <th className="p-4 font-semibold hidden md:table-cell">最大人数</th>
                                <th className="p-4 font-semibold hidden md:table-cell">場所・アクセス</th>
                                <th className="p-4 font-semibold text-right">操作</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {restaurants.map((r) => (
                                <tr key={r.id} className="hover:bg-gray-50">
                                    <td className="p-4">
                                        <div className="font-bold text-gray-900">{r.name}</div>
                                        <div className="md:hidden text-xs text-gray-500 mt-1">最大: {r.maxPeople}名</div>
                                    </td>
                                    <td className="p-4 hidden md:table-cell text-gray-900">{r.maxPeople}名</td>
                                    <td className="p-4 hidden md:table-cell text-sm text-gray-600 truncate max-w-xs">{r.address}</td>
                                    <td className="p-4 text-right space-x-2">
                                        <button
                                            onClick={() => handleEdit(r)}
                                            className="text-gray-600 hover:text-blue-600 px-2 py-1 border rounded text-sm"
                                        >
                                            編集
                                        </button>
                                        <button
                                            onClick={() => handleDelete(r.id)}
                                            className="text-red-500 hover:text-red-700 px-2 py-1 border border-red-200 rounded text-sm"
                                        >
                                            削除
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {restaurants.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="p-8 text-center text-gray-500">
                                        データがありません
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4 text-gray-800">{editingRestaurant.id && restaurants.find(r => r.id === editingRestaurant.id) ? '店舗編集' : '新規追加'}</h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">店名</label>
                                <input
                                    className="w-full border p-2 rounded text-gray-900 bg-white"
                                    value={editingRestaurant.name}
                                    onChange={e => setEditingRestaurant({ ...editingRestaurant, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">場所・アクセス（例：駅の裏、〇〇ビルの隣）</label>
                                <input
                                    className="w-full border p-2 rounded text-gray-900 bg-white"
                                    value={editingRestaurant.address}
                                    onChange={e => setEditingRestaurant({ ...editingRestaurant, address: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">最大人数</label>
                                <input
                                    type="number"
                                    className="w-full border p-2 rounded text-gray-900 bg-white"
                                    value={editingRestaurant.maxPeople}
                                    onChange={e => setEditingRestaurant({ ...editingRestaurant, maxPeople: parseInt(e.target.value) })}
                                />
                                <p className="text-xs text-gray-500 mt-1">※アプリ仕様上は最大8名までフィルタ対象</p>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">営業日</label>
                                <div className="flex gap-2">
                                    {(['mon', 'tue', 'wed', 'thu', 'fri'] as const).map(day => (
                                        <label key={day} className="flex flex-col items-center border p-2 rounded cursor-pointer hover:bg-gray-50">
                                            <span className="text-xs font-bold uppercase mb-1 text-gray-700">{day}</span>
                                            <input
                                                type="checkbox"
                                                checked={editingRestaurant.openDays[day]}
                                                onChange={e => setEditingRestaurant({
                                                    ...editingRestaurant,
                                                    openDays: {
                                                        ...editingRestaurant.openDays,
                                                        [day]: e.target.checked
                                                    }
                                                })}
                                            />
                                        </label>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1">備考</label>
                                <textarea
                                    className="w-full border p-2 rounded text-gray-900 bg-white"
                                    value={editingRestaurant.note}
                                    onChange={e => setEditingRestaurant({ ...editingRestaurant, note: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                            >
                                キャンセル
                            </button>
                            <button
                                onClick={handleSaveModal}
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
