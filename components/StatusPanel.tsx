import React from 'react';
import { Heart, Brain, AlertTriangle } from 'lucide-react';
import { GameState, Language } from '../types';
import { TEXTS } from '../constants';

interface StatusPanelProps {
  gameState: GameState;
  className?: string;
  language: Language;
}

export const StatusPanel: React.FC<StatusPanelProps> = ({ gameState, className, language }) => {
  const t = TEXTS[language];
  
  // Logic for colors
  const sanColor = gameState.san > 50 ? 'bg-emerald-600' : gameState.san > 20 ? 'bg-amber-500' : 'bg-deco-red';
  const intimacyColor = 'bg-rose-700';

  return (
    <div className={`flex flex-col gap-6 p-6 border-b-4 border-double border-deco-gold/30 bg-deco-black ${className}`}>
      
      {/* DECORATIVE HEADER LINE */}
      <div className="flex items-center justify-center mb-2">
        <div className="h-px bg-gradient-to-r from-transparent via-deco-gold to-transparent w-full opacity-50"></div>
        <div className="mx-2 text-deco-gold text-[10px] uppercase tracking-[0.3em]">Status</div>
        <div className="h-px bg-gradient-to-r from-transparent via-deco-gold to-transparent w-full opacity-50"></div>
      </div>

      {/* SANITY BAR */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-end text-xs uppercase tracking-widest font-deco text-deco-gold-dim">
          <div className="flex items-center gap-2">
            <Brain size={14} className={gameState.san < 30 ? "text-red-500 animate-pulse" : "text-emerald-500/80"} />
            <span>{t.sanity}</span>
          </div>
          <span className="font-serif italic text-lg text-deco-cream">
            {gameState.san}
          </span>
        </div>
        <div className="h-1 w-full bg-deco-charcoal border border-deco-gold/20">
          <div 
            className={`h-full transition-all duration-1000 ease-out ${sanColor} shadow-[0_0_10px_rgba(212,175,55,0.2)]`} 
            style={{ width: `${Math.max(0, Math.min(100, gameState.san))}%` }}
          />
        </div>
      </div>

      {/* INTIMACY BAR */}
      <div className="flex flex-col gap-2">
        <div className="flex justify-between items-end text-xs uppercase tracking-widest font-deco text-deco-gold-dim">
           <div className="flex items-center gap-2">
            <Heart size={14} className="text-rose-800" />
            <span>{t.attachment}</span>
           </div>
          <span className="font-serif italic text-lg text-deco-cream">{gameState.intimacy}</span>
        </div>
        <div className="h-1 w-full bg-deco-charcoal border border-deco-gold/20">
          <div 
            className={`h-full transition-all duration-1000 ease-out ${intimacyColor} shadow-[0_0_10px_rgba(190,18,60,0.3)]`} 
            style={{ width: `${Math.max(0, Math.min(100, gameState.intimacy))}%` }}
          />
        </div>
      </div>

      {gameState.san < 30 && (
        <div className="flex items-center justify-center gap-2 text-deco-red border border-deco-red/50 p-2 bg-deco-red/5 text-xs font-serif italic animate-pulse">
          <AlertTriangle size={14} />
          <span>{t.warning}</span>
        </div>
      )}

    </div>
  );
};