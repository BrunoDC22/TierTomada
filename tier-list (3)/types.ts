
export interface TierItem {
  id: string;
  url: string;
  name: string;
  revealed: boolean;
}

export interface Tier {
  id: string;
  label: string;
  color: string;
  items: TierItem[];
}

export type AppMode = 'setup' | 'ranking';

export const CATEGORIES = [
  { id: 'cult', label: 'Cult', color: 'bg-indigo-600' },
  { id: 'a', label: 'A', color: 'bg-red-500' },
  { id: 'b', label: 'B', color: 'bg-orange-500' },
  { id: 'c', label: 'C', color: 'bg-yellow-500' },
  { id: 'd', label: 'D', color: 'bg-green-500' },
  { id: 'e', label: 'E', color: 'bg-blue-500' },
  { id: 'trash', label: 'Trash', color: 'bg-slate-600' },
];
