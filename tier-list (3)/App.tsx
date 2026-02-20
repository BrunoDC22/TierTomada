
import React, { useState, useCallback, useRef } from 'react';
import SetupPanel from './components/SetupPanel.tsx';
import TierListBoard from './components/TierListBoard.tsx';
import { AppMode, TierItem, Tier, CATEGORIES } from './types.ts';
import html2canvas from 'html2canvas';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>('setup');
  const [items, setItems] = useState<TierItem[]>([]);
  const [theme, setTheme] = useState<string>('');
  const [isExporting, setIsExporting] = useState(false);
  const [tiers, setTiers] = useState<Tier[]>(
    CATEGORIES.map(cat => ({ ...cat, items: [] }))
  );
  
  const boardRef = useRef<HTMLDivElement>(null);

  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  const handleSetupComplete = useCallback((uploadedItems: TierItem[], customTheme: string, customCategories: Tier[]) => {
    const preparedItems = shuffleArray(uploadedItems.map(item => ({ ...item, revealed: false })));
    setItems(preparedItems);
    setTheme(customTheme);
    setTiers(customCategories);
    setMode('ranking');
  }, []);

  const handleReset = useCallback(() => {
    if (window.confirm('Deseja resetar tudo? Isso apagará seus uploads.')) {
      setItems([]);
      setTiers(CATEGORIES.map(cat => ({ ...cat, items: [] })));
      setMode('setup');
    }
  }, []);

  const exportAsImage = async () => {
    if (!boardRef.current) return;
    setIsExporting(true);
    try {
      // Pequeno delay para garantir que o estado de "exportação" remova elementos indesejados se necessário
      await new Promise(r => setTimeout(r, 100));
      const canvas = await html2canvas(boardRef.current, {
        backgroundColor: '#0a0a0c',
        scale: 2, // Alta qualidade
        useCORS: true,
        logging: false
      });
      const link = document.createElement('a');
      link.download = `Tomada3-TierList-${new Date().getTime()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error("Falha ao exportar", err);
      alert("Erro ao gerar imagem. Tente novamente.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="h-full w-full bg-[#0a0a0c] flex flex-col overflow-hidden text-slate-200">
      <header className="h-16 flex items-center justify-between px-8 border-b border-white/5 bg-[#0f0f12] flex-shrink-0 z-50 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 rotate-3">
            <i className="fa-solid fa-clapperboard text-white text-lg"></i>
          </div>
          <div>
            <h1 className="text-base font-black tracking-[0.2em] text-white uppercase italic leading-none">
              Tomada 3 <span className="text-indigo-500">{theme || 'Tier List'}</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-bold tracking-[0.1em] mt-1 uppercase h-4"></p>
          </div>
        </div>

        {mode === 'ranking' && (
          <div className="flex items-center gap-3">
            <button
              onClick={exportAsImage}
              disabled={isExporting}
              className={`
                px-4 py-2 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white 
                text-[10px] font-black rounded-lg border border-indigo-500/30 
                transition-all uppercase tracking-widest flex items-center gap-2
                ${isExporting ? 'opacity-50 cursor-not-allowed' : ''}
              `}
            >
              <i className={`fa-solid ${isExporting ? 'fa-spinner fa-spin' : 'fa-camera'}`}></i>
              {isExporting ? 'Gerando...' : 'Exportar PNG'}
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white text-[10px] font-black rounded-lg border border-red-500/20 transition-all uppercase tracking-widest flex items-center gap-2"
            >
              <i className="fa-solid fa-rotate-left"></i> Novo Ranking
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 relative overflow-hidden">
        {mode === 'setup' ? (
          <SetupPanel onComplete={handleSetupComplete} />
        ) : (
          <div ref={boardRef} className="h-full w-full">
            <TierListBoard 
              items={items} 
              setItems={setItems}
              tiers={tiers}
              setTiers={setTiers}
            />
          </div>
        )}
      </main>
      
      <footer className="h-6 flex items-center justify-center bg-[#070709] border-t border-white/5 text-[8px] text-slate-600 uppercase tracking-[0.6em] font-bold">
        © Tomada 3 - Producão & Ranking de Cinema
      </footer>
    </div>
  );
};

export default App;
