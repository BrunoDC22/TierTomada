
import React, { useState, useRef } from 'react';
import { TierItem, Tier, CATEGORIES } from '../types.ts';

interface SetupPanelProps {
  onComplete: (items: TierItem[], theme: string, categories: Tier[]) => void;
}

const SetupPanel: React.FC<SetupPanelProps> = ({ onComplete }) => {
  const [previews, setPreviews] = useState<TierItem[]>([]);
  const [theme, setTheme] = useState('');
  const [categories, setCategories] = useState<Tier[]>(CATEGORIES.map(c => ({ ...c, items: [] })));
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const REQUIRED_COUNT = 22;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newFiles = Array.from(files);
    // Explicitly typing file as File to avoid 'unknown' type errors during mapping
    const readers = newFiles.map((file: File) => {
      return new Promise<TierItem>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          resolve({
            id: Math.random().toString(36).substr(2, 9),
            url: event.target?.result as string,
            name: file.name,
            revealed: false
          });
        };
        reader.readAsDataURL(file);
      });
    });

    setLoading(true);
    Promise.all(readers).then(newItems => {
      setPreviews(prev => {
        const combined = [...prev, ...newItems];
        return combined.slice(0, REQUIRED_COUNT);
      });
      setLoading(false);
    });
  };

  const removeImage = (id: string) => {
    setPreviews(prev => prev.filter(p => p.id !== id));
  };

  const handleStart = () => {
    if (previews.length === REQUIRED_COUNT) {
      onComplete(previews, theme, categories);
    }
  };

  const addCategory = () => {
    const newId = `custom-${Date.now()}`;
    setCategories([...categories, { id: newId, label: 'Novo', color: 'bg-slate-500', items: [] }]);
  };

  const removeCategory = (id: string) => {
    if (categories.length > 1) {
      setCategories(categories.filter(c => c.id !== id));
    }
  };

  const updateCategoryLabel = (id: string, label: string) => {
    setCategories(categories.map(c => c.id === id ? { ...c, label } : c));
  };

  const cycleColor = (id: string) => {
    const colors = ['bg-indigo-600', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-blue-500', 'bg-slate-600', 'bg-pink-500', 'bg-purple-500'];
    setCategories(categories.map(c => {
      if (c.id === id) {
        const currentIndex = colors.indexOf(c.color);
        const nextIndex = (currentIndex + 1) % colors.length;
        return { ...c, color: colors[nextIndex] };
      }
      return c;
    }));
  };

  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-8 bg-[#0a0a0c]">
      <div className="max-w-4xl w-full flex flex-col items-center gap-10">
        <div className="text-center space-y-3">
          <h2 className="text-4xl font-black text-white tracking-tighter italic">INICIAR <span className="text-indigo-500">PRODUÇÃO</span></h2>
          <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Carregue exatamente <span className="text-indigo-400">{REQUIRED_COUNT}</span> filmes para começar.</p>
        </div>

        <div className="w-full bg-[#121216] rounded-3xl p-10 min-h-[400px] flex flex-col items-center justify-center border border-white/5 shadow-2xl">
          <div className="w-full max-w-md mb-8">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-3 text-center">Tema da Tier List</label>
            <input 
              type="text" 
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="Ex: Melhores de 2024"
              className="w-full bg-black/40 border border-white/10 rounded-xl px-6 py-4 text-white text-center focus:outline-none focus:border-indigo-500/50 transition-all placeholder:text-slate-700 font-bold"
            />
          </div>

          <div className="w-full mb-8">
            <div className="flex items-center justify-between mb-4">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Categorias</label>
              <button 
                onClick={addCategory}
                className="text-[10px] font-black text-indigo-400 uppercase tracking-widest hover:text-indigo-300 transition-colors"
              >
                + Adicionar Categoria
              </button>
            </div>
            <div className="flex flex-wrap gap-3 justify-center">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center bg-black/40 border border-white/10 rounded-lg overflow-hidden">
                  <button 
                    onClick={() => cycleColor(cat.id)}
                    className={`w-8 h-8 ${cat.color} hover:opacity-80 transition-opacity`}
                    title="Mudar cor"
                  />
                  <input 
                    type="text" 
                    value={cat.label}
                    onChange={(e) => updateCategoryLabel(cat.id, e.target.value)}
                    className="bg-transparent border-none text-white text-[10px] font-bold uppercase tracking-widest px-3 py-2 w-24 focus:outline-none"
                  />
                  <button 
                    onClick={() => removeCategory(cat.id)}
                    className="px-2 text-slate-600 hover:text-red-500 transition-colors"
                  >
                    <i className="fa-solid fa-xmark text-[10px]"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {previews.length === 0 ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="group cursor-pointer w-72 h-72 border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center gap-6 hover:border-indigo-500 hover:bg-indigo-500/5 transition-all"
            >
              <div className="w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-plus text-slate-500 text-3xl group-hover:text-indigo-400"></i>
              </div>
              <span className="text-slate-500 font-black text-xs uppercase tracking-[0.3em] group-hover:text-indigo-400">Carregar Filmes</span>
            </div>
          ) : (
            <div className="w-full space-y-10">
              <div className="grid grid-cols-11 gap-3">
                {previews.map((item) => (
                  <div key={item.id} className="relative aspect-[2/3] group rounded overflow-hidden bg-slate-900 border border-white/5 shadow-lg">
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => removeImage(item.id)}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                    >
                      <i className="fa-solid fa-xmark text-white text-[8px]"></i>
                    </button>
                  </div>
                ))}
                {previews.length < REQUIRED_COUNT && (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-[2/3] border border-dashed border-white/5 rounded flex items-center justify-center hover:bg-indigo-500/5 hover:border-indigo-500/30 transition-all text-slate-700 hover:text-indigo-400"
                  >
                    <i className="fa-solid fa-plus"></i>
                  </button>
                )}
              </div>

              <div className="flex flex-col items-center gap-6 pt-6 border-t border-white/5">
                <div className="flex items-center gap-4">
                  <div className="w-64 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-700" 
                      style={{ width: `${(previews.length / REQUIRED_COUNT) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-black text-slate-500 italic uppercase">{previews.length} / {REQUIRED_COUNT}</span>
                </div>

                <button
                  disabled={previews.length !== REQUIRED_COUNT || loading}
                  onClick={handleStart}
                  className={`
                    px-12 py-4 rounded-xl font-black text-xs uppercase tracking-[0.4em] transition-all
                    ${previews.length === REQUIRED_COUNT 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-500 hover:scale-105 shadow-2xl shadow-indigo-600/30' 
                      : 'bg-white/5 text-slate-700 cursor-not-allowed'}
                  `}
                >
                  {loading ? 'Processando...' : previews.length === REQUIRED_COUNT ? 'Gerar Tier List' : `Faltam ${REQUIRED_COUNT - previews.length} itens`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <input 
        type="file" 
        multiple 
        accept="image/*" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange}
      />
    </div>
  );
};

export default SetupPanel;
