
import React, { useState } from 'react';
import { TierItem, Tier } from '../types.ts';

interface TierListBoardProps {
  items: TierItem[];
  setItems: React.Dispatch<React.SetStateAction<TierItem[]>>;
  tiers: Tier[];
  setTiers: React.Dispatch<React.SetStateAction<Tier[]>>;
}

const SIDE_POSTER_SIZE = "w-20 h-30";
const TIER_POSTER_SIZE = "w-16 h-24";

const TierListBoard: React.FC<TierListBoardProps> = ({ items, setItems, tiers, setTiers }) => {
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const onDragStart = (e: React.DragEvent, item: TierItem, source: string) => {
    if (!item.revealed) {
      e.preventDefault();
      return;
    }
    const dragData = JSON.stringify({ itemId: item.id, source });
    e.dataTransfer.setData("application/json", dragData);
    e.dataTransfer.effectAllowed = "move";
    setActiveDragId(item.id);
  };

  const onDragEnd = () => setActiveDragId(null);
  const onDragOver = (e: React.DragEvent) => { 
    e.preventDefault(); 
    e.dataTransfer.dropEffect = "move"; 
  };

  const onDrop = (e: React.DragEvent, target: string) => {
    e.preventDefault();
    setActiveDragId(null);
    const json = e.dataTransfer.getData("application/json");
    if (!json) return;
    try {
      const { itemId, source } = JSON.parse(json);
      if (source === target) return;
      const allItems = [...items, ...tiers.flatMap(t => t.items)];
      const itemToMove = allItems.find(i => i.id === itemId);
      if (!itemToMove) return;

      if (source === 'pool') setItems(prev => prev.filter(i => i.id !== itemId));
      else setTiers(prev => prev.map(t => t.id === source ? { ...t, items: t.items.filter(i => i.id !== itemId) } : t));

      if (target === 'pool') setItems(prev => [...prev, itemToMove]);
      else setTiers(prev => prev.map(t => t.id === target ? { ...t, items: [...t.items, itemToMove] } : t));
    } catch (err) { console.error("Drop error", err); }
  };

  const handleReveal = (itemId: string) => {
    setItems(prev => prev.map(item => item.id === itemId ? { ...item, revealed: true } : item));
    setTiers(prev => prev.map(t => ({ ...t, items: t.items.map(item => item.id === itemId ? { ...item, revealed: true } : item) })));
  };

  const leftPoolItems = items.slice(0, Math.ceil(items.length / 2));
  const rightPoolItems = items.slice(Math.ceil(items.length / 2));

  const ClapperboardBack = () => (
    <div className="absolute inset-0 bg-[#222] flex items-center justify-center overflow-hidden border border-white/5">
      <svg viewBox="0 0 400 400" className="w-full h-full opacity-90" xmlns="http://www.w3.org/2000/svg">
        <rect x="50" y="140" width="300" height="220" fill="#0c0c0e" rx="8" />
        <g stroke="white" strokeWidth="2" fill="none" opacity="0.4">
          <line x1="50" y1="210" x2="350" y2="210" />
          <line x1="50" y1="280" x2="350" y2="280" />
          <line x1="150" y1="210" x2="150" y2="360" />
          <line x1="250" y1="210" x2="250" y2="360" />
        </g>
        <g fill="white" fontFamily="monospace" fontSize="10" fontWeight="bold" opacity="0.6">
          <text x="60" y="200">PROD.</text>
          <text x="60" y="235">SCENE</text>
          <text x="160" y="235">TAKE</text>
          <text x="260" y="235">ROLL</text>
          <text x="60" y="305">DATE</text>
        </g>
        <g transform="rotate(-15, 50, 140)">
          <rect x="50" y="90" width="300" height="50" fill="#000" rx="4" />
          <path d="M80 90 L120 140 H160 L120 90 Z" fill="white" />
          <path d="M180 90 L220 140 H260 L220 90 Z" fill="white" />
          <path d="M280 90 L320 140 H360 L320 90 Z" fill="white" />
        </g>
        <text x="200" y="335" fontSize="28" fill="white" textAnchor="middle" fontWeight="900" fontFamily="serif" fontStyle="italic" opacity="0.8">TOMADA 3</text>
        
        {/* Capitão Logo - Simplificada para SVG */}
        <g transform="translate(50, 140) scale(0.5)">
          <circle cx="0" cy="0" r="40" fill="#cc0000" />
          <circle cx="0" cy="0" r="30" fill="white" />
          <circle cx="0" cy="0" r="20" fill="#cc0000" />
          <circle cx="0" cy="0" r="12" fill="#000066" />
        </g>
      </svg>
    </div>
  );

  const MoviePoster: React.FC<{ item: TierItem; source: string; inTier?: boolean }> = ({ item, source, inTier }) => (
    <div
      draggable={item.revealed}
      onDragStart={(e) => onDragStart(e, item, source)}
      onDragEnd={onDragEnd}
      onClick={() => !item.revealed && handleReveal(item.id)}
      className={`
        ${inTier ? TIER_POSTER_SIZE : SIDE_POSTER_SIZE} 
        relative overflow-hidden rounded-lg shadow-2xl border border-white/5 
        transition-all duration-300 group cursor-pointer flex-shrink-0
        ${!item.revealed ? 'hover:scale-105 hover:border-indigo-500/50' : 'bg-slate-900 revealed-glow hover:z-20 hover:scale-110 hover:ring-2 hover:ring-indigo-500'}
        ${activeDragId === item.id ? 'opacity-20' : 'opacity-100'}
      `}
    >
      {!item.revealed ? <ClapperboardBack /> : (
        <>
          <img src={item.url} alt={item.name} className="w-full h-full object-cover select-none pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2 flex items-end">
            <span className="text-[9px] text-white font-black leading-tight truncate drop-shadow-lg">{item.name}</span>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="h-full w-full flex overflow-hidden bg-[#0a0a0c]">
      
      {/* Vault Alpha */}
      <aside 
        className="w-[220px] flex-shrink-0 bg-[#0d0d0f] border-r border-white/5 flex flex-col items-center overflow-hidden z-20 shadow-2xl" 
        onDragOver={onDragOver} 
        onDrop={(e) => onDrop(e, 'pool')}
      >
        <div className="w-full p-3 bg-[#121216] border-b border-white/5 text-center">
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em]">Tomada 3</span>
        </div>
        <div className="flex-1 w-full overflow-y-auto custom-scrollbar p-4 grid grid-cols-2 gap-3 content-start">
          {leftPoolItems.map((item) => <MoviePoster key={item.id} item={item} source="pool" />)}
        </div>
      </aside>

      {/* Main Board */}
      <div className="flex-1 h-full overflow-y-auto custom-scrollbar bg-[radial-gradient(circle_at_center,_#16161c_0%,_#0a0a0c_100%)] z-10 py-6 px-4 flex items-center justify-center">
        <div className="max-w-5xl mx-auto w-full space-y-2 bg-white/5 p-6 rounded-[32px] border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)] backdrop-blur-sm">
          {tiers.map((tier) => (
            <div key={tier.id} onDragOver={onDragOver} onDrop={(e) => onDrop(e, tier.id)} className="flex w-full min-h-[80px] group/row rounded-xl overflow-hidden shadow-lg">
              <div className={`w-24 flex-shrink-0 flex items-center justify-center p-2 text-[#0a0a0c] font-black text-2xl italic text-center shadow-inner ${tier.color} transition-all duration-300 group-hover/row:scale-105`}>
                {tier.label}
              </div>
              <div className="flex-1 bg-black/50 border-y border-r border-white/5 p-2 flex flex-wrap content-start gap-2 shadow-2xl transition-colors group-hover/row:bg-black/60 min-h-[80px]">
                {tier.items.map((item) => <MoviePoster key={item.id} item={item} source={tier.id} inTier />)}
                {tier.items.length === 0 && (
                  <div className="flex-1 flex items-center justify-center opacity-[0.05] transition-opacity">
                    <span className="text-white text-[10px] font-black uppercase tracking-[2em] italic ml-[1em]">RANKING</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Vault Beta */}
      <aside 
        className="w-[220px] flex-shrink-0 bg-[#0d0d0f] border-l border-white/5 flex flex-col items-center overflow-hidden z-20 shadow-2xl" 
        onDragOver={onDragOver} 
        onDrop={(e) => onDrop(e, 'pool')}
      >
        <div className="w-full p-3 bg-[#121216] border-b border-white/5 text-center">
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em]">Tomada 3</span>
        </div>
        <div className="flex-1 w-full overflow-y-auto custom-scrollbar p-4 grid grid-cols-2 gap-3 content-start">
          {rightPoolItems.map((item) => <MoviePoster key={item.id} item={item} source="pool" />)}
        </div>
      </aside>

    </div>
  );
};

export default TierListBoard;
