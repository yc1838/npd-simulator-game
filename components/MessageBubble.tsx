import React from 'react';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { Message, Language } from '../types';
import { TEXTS } from '../constants';

interface MessageBubbleProps {
  message: Message;
  onReveal: (id: string) => void;
  language: Language;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onReveal, language }) => {
  const t = TEXTS[language];
  const isUser = message.sender === 'user';
  
  // Animation for appearance
  const [isVisible, setIsVisible] = React.useState(false);

  React.useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div 
      className={`flex w-full mb-8 ${isUser ? 'justify-end' : 'justify-start'} transition-opacity duration-700 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className={`relative max-w-[90%] md:max-w-[75%] group`}>
        
        {/* Decorative Sender Label */}
        <div className={`text-[10px] uppercase tracking-[0.2em] mb-1 font-deco text-deco-gold-dim ${isUser ? 'text-right' : 'text-left'}`}>
          {isUser ? t.you : t.him}
        </div>

        {/* Main Message Bubble */}
        <div 
          className={`
            p-6 border relative shadow-2xl backdrop-blur-sm
            ${isUser 
              ? 'bg-gradient-to-br from-deco-gold via-[#e6c86e] to-deco-gold text-deco-black border-deco-gold rounded-sm' 
              : 'bg-deco-charcoal/90 text-deco-cream border-deco-gold/40 border-double border-4 rounded-none'
            }
          `}
        >
          {/* Corner Decorations for AI */}
          {!isUser && (
            <>
              <div className="absolute top-1 left-1 w-2 h-2 border-t border-l border-deco-gold"></div>
              <div className="absolute top-1 right-1 w-2 h-2 border-t border-r border-deco-gold"></div>
              <div className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-deco-gold"></div>
              <div className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-deco-gold"></div>
            </>
          )}

          <p className={`whitespace-pre-wrap leading-relaxed text-sm md:text-base ${isUser ? 'font-medium font-sans' : 'font-serif tracking-wide'}`}>
            {message.text}
          </p>
        </div>

        {/* Subtext Reveal Feature (Only for AI) */}
        {!isUser && message.subtext && (
          <div className="mt-[-4px] relative z-0 mx-4">
             {/* Interaction Trigger */}
            {!message.isRevealed ? (
              <button 
                onClick={() => onReveal(message.id)}
                className="w-full flex items-center justify-center gap-2 py-1 text-[10px] uppercase tracking-widest text-deco-gold/60 hover:text-deco-gold transition-colors border-x border-b border-deco-gold/20 bg-black/50 hover:bg-black/80 cursor-pointer focus:outline-none"
              >
                <Eye size={10} />
                <span>{t.reveal}</span>
              </button>
            ) : (
              <div className="relative p-4 bg-deco-red/10 border-x border-b border-deco-red/40 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="flex items-center gap-2 mb-2 text-deco-red text-[10px] font-bold uppercase tracking-[0.2em] justify-center border-b border-deco-red/20 pb-1">
                  <EyeOff size={10} />
                  <span>{t.translation}</span>
                </div>
                <p className="text-rose-200/90 text-sm italic font-serif text-center">
                  "{message.subtext}"
                </p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};