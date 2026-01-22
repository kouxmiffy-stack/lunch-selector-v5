'use client';

import { useState, useEffect } from 'react';
import { Restaurant, OpenDays } from './types';
import HistoryCalendar from './components/HistoryCalendar';

const DAYS_MAP: { [key in keyof OpenDays]: string } = {
  mon: '月',
  tue: '火',
  wed: '水',
  thu: '木',
  fri: '金',
};

export default function Home() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [people, setPeople] = useState<number>(2);
  const [day, setDay] = useState<keyof OpenDays>('mon');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Set default day to today if it's a weekday
    const today = new Date().getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
    const days: (keyof OpenDays)[] = ['mon', 'mon', 'tue', 'wed', 'thu', 'fri', 'mon']; // 0(Sun)->Mon, 6(Sat)->Mon
    if (today >= 1 && today <= 5) {
      setDay(days[today]);
    }

    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      const res = await fetch('/api/restaurants');
      const data = await res.json();
      setRestaurants(data);
    } catch (error) {
      console.error('Failed to fetch restaurants', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRestaurants = restaurants.filter((r) => {
    const fitsPeople = r.maxPeople >= people;
    const isOpen = r.openDays[day];
    return fitsPeople && isOpen;
  });

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
      <div className="max-w-2xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">ランチのお店選び</h1>
          <p className="text-gray-600">人数と曜日を入れて、行けるお店を探そう</p>
        </header>

        <div className="bg-white p-6 rounded-xl shadow-sm mb-8 border border-gray-100">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">人数</label>
              <input
                type="number"
                min={2}
                max={8}
                value={people}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (val > 8) return; // Constraint
                  setPeople(val);
                }}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-gray-900 bg-white"
              />
              <p className="text-xs text-gray-400 mt-1">※最大8名まで</p>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold text-gray-700 mb-1">曜日</label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value as keyof OpenDays)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none text-gray-900 bg-white"
              >
                {Object.entries(DAYS_MAP).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}曜日
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-800">
            検索結果 ({filteredRestaurants.length}件)
          </h2>

          {loading ? (
            <p className="text-center text-gray-500 py-8">読み込み中...</p>
          ) : filteredRestaurants.length === 0 ? (
            <p className="text-center text-gray-500 py-8">条件に合うお店が見つかりませんでした。</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredRestaurants.map((restaurant) => (
                <div key={restaurant.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start h-full">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{restaurant.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">📍 {restaurant.address}</p>
                      <div className="mt-2 text-sm">
                        <span className="text-gray-500 text-xs">{restaurant.note}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0 ml-2">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address + " " + restaurant.name)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-500 hover:underline text-sm"
                      >
                        地図を見る ↗
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>


        <div className="mt-12">
          <HistoryCalendar />
        </div>

        <footer className="mt-12 text-center border-t pt-8 pb-8">
          <a href="/manage" className="text-gray-500 hover:text-gray-800 underline text-sm transition-colors">
            店舗データの編集
          </a>
        </footer>
      </div>
    </main >
  );
}
