export interface OpenDays {
  mon: boolean;
  tue: boolean;
  wed: boolean;
  thu: boolean;
  fri: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  maxPeople: number;
  openDays: OpenDays;
  note: string;
}

export interface HistoryRecord {
  id: string;
  date: string; // YYYY-MM-DD
  restaurantId: string;
  restaurantName: string;
}
