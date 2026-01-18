import React, { useState, useRef, useEffect } from 'react';
import { Send, RefreshCw, ShieldAlert, Brain, Globe, Sparkles, X, ChevronRight } from 'lucide-react';
import { generateNPDResponse } from './services/geminiService';
import { StatusPanel } from './components/StatusPanel';
import { MessageBubble } from './components/MessageBubble';
import { Message, GameState, Language } from './types';
import { INITIAL_INTIMACY, INITIAL_SAN, TEXTS, PHASE_TRANSLATIONS } from './constants';

const App: React.FC = () => {
  // -- State --
  const [language, setLanguage] = useState<Language>('zh'); 
  const [messages, setMessages] = useState<Message[]>([]);
  const [options, setOptions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [gameState, setGameState] = useState<GameState>({
    san: INITIAL_SAN,
    intimacy: INITIAL_INTIMACY,
    status: 'intro',
    turnCount: 0
  });
  
  const [currentPhase, setCurrentPhase] = useState<string>(TEXTS['zh'].initial_phase);
  
  // -- Refs --
  const chatEndRef = useRef<HTMLDivElement>(null);
  // Session ID allows us to invalidate async responses if the user restarts the game mid-request
  const sessionIdRef = useRef(0);

  // -- Derived --
  const t = TEXTS[language];

  // Helper to get displayed phase
  const displayPhase = (() => {
    for (const key in PHASE_TRANSLATIONS) {
      if (currentPhase.includes(key)) {
        return PHASE_TRANSLATIONS[key][language];
      }
    }
    return currentPhase;
  })();

  // -- Effects --
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, options]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'zh' : 'en');
  };

  // -- Game Logic --
  const startGame = () => {
    // Increment session ID to cancel any pending effects/responses from previous game
    sessionIdRef.current += 1;
    
    setIsLoading(false);
    setGameState({
      san: INITIAL_SAN,
      intimacy: INITIAL_INTIMACY,
      status: 'playing',
      turnCount: 0
    });
    setCurrentPhase(t.initial_phase);
    
    const initialMsg: Message = {
      id: `init-${sessionIdRef.current}`,
      sender: 'ai',
      text: t.initial_msg,
      subtext: t.initial_subtext,
      timestamp: Date.now(),
      isRevealed: false
    };
    setMessages([initialMsg]);
    setOptions(t.initial_options);
  };

  const handleOptionSelect = async (selectedOption: string) => {
    if (isLoading || gameState.status !== 'playing') return;

    // Capture current session ID
    const currentSessionId = sessionIdRef.current;

    setOptions([]);
    
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: selectedOption,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    const aiData = await generateNPDResponse(messages.concat(userMsg), selectedOption, language);

    // CRITICAL FIX: If user restarted game while waiting, ignore this old response
    if (currentSessionId !== sessionIdRef.current) {
      return;
    }

    setIsLoading(false);

    const newSan = Math.max(0, Math.min(100, gameState.san + aiData.sanChange));
    const newIntimacy = Math.max(0, Math.min(100, gameState.intimacy + aiData.intimacyChange));
    
    let newStatus: GameState['status'] = gameState.status;
    if (aiData.gameStatus === 'GAME_OVER_SANITY' || newSan <= 0) {
      newStatus = 'game_over_sanity';
    } else if (aiData.gameStatus === 'WIN_FREEDOM') {
      newStatus = 'win_freedom';
    }

    setGameState(prev => ({
      san: newSan,
      intimacy: newIntimacy,
      status: newStatus,
      turnCount: prev.turnCount + 1
    }));

    if (aiData.phaseAnalysis) {
      setCurrentPhase(aiData.phaseAnalysis);
    }

    if (aiData.options && aiData.options.length > 0) {
      setOptions(aiData.options);
    } else {
      if (newStatus === 'playing') {
        setOptions(language === 'zh' 
          ? ["继续...", "你什么意思？", "无语。"]
          : ["Continue...", "What do you mean?", "Speedless."]
        );
      }
    }

    const aiMsg: Message = {
      id: (Date.now() + 1).toString(),
      sender: 'ai',
      text: aiData.reply,
      subtext: aiData.subtext,
      timestamp: Date.now(),
      isRevealed: false
    };
    
    setMessages(prev => [...prev, aiMsg]);
  };

  const handleRevealSubtext = (id: string) => {
    setMessages(prev => prev.map(m => 
      m.id === id ? { ...m, isRevealed: true } : m
    ));
  };

  // -- Render Screens --

  if (gameState.status === 'intro') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black bg-deco-pattern p-6 relative overflow-hidden">
        {/* Ornate Border Frame */}
        <div className="absolute inset-4 border-2 border-deco-gold opacity-30 pointer-events-none"></div>
        <div className="absolute inset-6 border border-deco-gold opacity-20 pointer-events-none"></div>

        {/* Language Toggle */}
        <div className="absolute top-8 right-8 z-20">
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-4 py-2 bg-black border border-deco-gold text-deco-gold hover:bg-deco-gold hover:text-black transition-all text-xs font-deco tracking-widest uppercase"
            >
              <Globe size={14} />
              {language === 'en' ? 'Switch to 中文' : 'Switch to English'}
            </button>
        </div>

        {/* Invitation Card */}
        <div className="max-w-xl w-full bg-deco-charcoal/90 backdrop-blur-md p-10 border-4 border-double border-deco-gold shadow-2xl relative z-10 text-center">
          
          <div className="mb-6">
            <Sparkles className="mx-auto text-deco-gold mb-4" size={32} strokeWidth={1} />
            <h1 className="text-5xl md:text-6xl font-deco text-transparent bg-clip-text bg-gold-gradient mb-2 drop-shadow-sm leading-tight">
              {t.title}
            </h1>
            <div className="flex items-center justify-center gap-4 mt-4">
              <div className="h-px w-8 bg-deco-gold"></div>
              <p className="text-deco-gold-dim text-xs uppercase tracking-[0.4em]">{t.subtitle}</p>
              <div className="h-px w-8 bg-deco-gold"></div>
            </div>
          </div>
          
          <div className="space-y-4 text-center text-deco-cream mb-8 font-serif leading-relaxed border-y border-deco-gold/20 py-8">
            <p className="italic text-xl">{t.intro_p1}</p>
            <div className="flex justify-center gap-4 text-xs font-sans tracking-widest text-deco-gold pt-4">
               {t.intro_list.map((item, idx) => (
                <span key={idx} className="border border-deco-gold/30 px-3 py-1 bg-black/50">{item}</span>
              ))}
            </div>
          </div>

          <button 
            onClick={startGame}
            className="w-full py-4 bg-gradient-to-r from-deco-gold via-[#e6c86e] to-deco-gold text-black font-deco font-bold tracking-[0.2em] uppercase hover:brightness-110 transition-all shadow-lg flex items-center justify-center gap-2 group border border-yellow-200"
          >
            <span>{t.enter_sim}</span>
            <ChevronRight className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    );
  }

  // Common Layout for Game/End
  return (
    <div className="min-h-screen bg-black bg-deco-pattern flex flex-col md:flex-row max-w-screen-2xl mx-auto overflow-hidden shadow-2xl border-x border-deco-charcoal">
      
      {/* Sidebar / Status Panel */}
      <aside className="w-full md:w-80 bg-deco-black z-20 flex-shrink-0 md:border-r border-double border-deco-gold/30 flex flex-col relative">
        
        {/* Decorative corner */}
        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-deco-gold/20"></div>

        <div className="p-8 border-b border-deco-gold/20 flex justify-between items-center bg-deco-charcoal/50">
          <div>
            <h2 className="text-2xl font-deco text-transparent bg-clip-text bg-gold-gradient">{t.title}</h2>
            <div className="flex items-center gap-2 mt-2">
              <span className="w-1.5 h-1.5 rotate-45 bg-deco-red animate-pulse"></span>
              <span className="text-[10px] text-deco-gold-dim uppercase tracking-[0.2em] font-bold">{displayPhase}</span>
            </div>
          </div>
           <button 
              onClick={toggleLanguage}
              className="md:hidden p-2 text-deco-gold border border-deco-gold/30"
          >
              <Globe size={18} />
          </button>
        </div>

        <StatusPanel gameState={gameState} language={language} className="flex-1 md:flex-none" />
        
        <div className="hidden md:block p-8 text-xs text-deco-gold-dim space-y-4 font-serif italic border-t border-deco-gold/10">
          <p>{t.tip_logic}</p>
          <p>{t.tip_greyrock}</p>
          <button 
              onClick={toggleLanguage}
              className="mt-6 flex items-center gap-2 px-3 py-2 border border-deco-gold/30 text-deco-gold hover:bg-deco-gold hover:text-black transition-all w-full justify-center font-sans uppercase tracking-widest text-[10px]"
          >
              <Globe size={12} />
              {language === 'en' ? '中文' : 'English'}
          </button>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative h-[calc(100vh-160px)] md:h-screen bg-deco-pattern">
        
        {/* Decorative background lines */}
        <div className="absolute inset-0 pointer-events-none opacity-10" style={{ backgroundImage: 'linear-gradient(rgba(212, 175, 55, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(212, 175, 55, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

        {/* Game Over Overlays */}
        {gameState.status === 'game_over_sanity' && (
          <div className="absolute inset-0 z-50 bg-black/95 flex items-center justify-center p-6 animate-in fade-in duration-1000">
            <div className="max-w-md text-center border-4 border-double border-deco-red p-10 bg-deco-charcoal relative">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')] opacity-50"></div>
              <div className="relative z-10">
                <Brain size={48} className="mx-auto text-deco-red mb-6" />
                <h2 className="text-3xl font-deco text-deco-red mb-4 uppercase tracking-widest">{t.game_over_title}</h2>
                <p className="text-deco-cream mb-8 font-serif leading-relaxed">
                  {t.game_over_desc}
                </p>
                <button onClick={startGame} className="px-8 py-3 border border-deco-red text-deco-red hover:bg-deco-red hover:text-white transition-colors flex items-center gap-2 mx-auto font-deco text-xs tracking-[0.2em] uppercase">
                  <RefreshCw size={14} /> {t.try_again}
                </button>
              </div>
            </div>
          </div>
        )}

        {gameState.status === 'win_freedom' && (
          <div className="absolute inset-0 z-50 bg-black/95 flex items-center justify-center p-6 animate-in fade-in duration-1000">
            <div className="max-w-md text-center border-4 border-double border-emerald-500 p-10 bg-deco-charcoal relative">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/black-linen.png')] opacity-50"></div>
              <div className="relative z-10">
                <ShieldAlert size={48} className="mx-auto text-emerald-500 mb-6" />
                <h2 className="text-3xl font-deco text-emerald-500 mb-4 uppercase tracking-widest">{t.freedom_title}</h2>
                <p className="text-emerald-100/80 mb-8 font-serif leading-relaxed">
                  {t.freedom_desc}
                </p>
                <button onClick={startGame} className="px-8 py-3 border border-emerald-500 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-colors flex items-center gap-2 mx-auto font-deco text-xs tracking-[0.2em] uppercase">
                  <RefreshCw size={14} /> {t.play_again}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 md:p-12 scrollbar-hide">
          <div className="max-w-3xl mx-auto">
            {messages.map((msg) => (
              <MessageBubble 
                key={msg.id} 
                message={msg} 
                onReveal={handleRevealSubtext}
                language={language}
              />
            ))}
            {isLoading && (
              <div className="flex justify-start w-full mb-4 animate-pulse">
                <div className="p-4 border border-deco-gold/30 bg-deco-charcoal">
                   <div className="flex gap-1">
                     <div className="w-1.5 h-1.5 bg-deco-gold rounded-full animate-bounce"></div>
                     <div className="w-1.5 h-1.5 bg-deco-gold rounded-full animate-bounce delay-100"></div>
                     <div className="w-1.5 h-1.5 bg-deco-gold rounded-full animate-bounce delay-200"></div>
                   </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Choice Area */}
        <div className="p-6 bg-deco-black border-t-4 border-double border-deco-gold/30 relative z-20">
          <div className="max-w-4xl mx-auto">
            {isLoading ? (
               <div className="text-center text-deco-gold-dim text-xs tracking-[0.2em] py-4 italic font-serif">
                  {t.analyzing}
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleOptionSelect(option)}
                    disabled={gameState.status !== 'playing'}
                    className="p-5 bg-deco-charcoal border border-deco-gold/30 hover:border-deco-gold hover:bg-black transition-all group disabled:opacity-50 disabled:cursor-not-allowed text-left relative overflow-hidden"
                  >
                    {/* Hover Effect Background */}
                    <div className="absolute inset-0 bg-gradient-to-r from-deco-gold/0 via-deco-gold/5 to-deco-gold/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    
                    <div className="text-[10px] text-deco-gold mb-2 font-deco tracking-widest uppercase border-b border-deco-gold/10 pb-1 inline-block">
                        {t.option} {String.fromCharCode(65 + index)}
                    </div>
                    <div className="text-deco-cream text-sm font-serif group-hover:text-white leading-relaxed">
                        {option}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {!isLoading && options.length === 0 && gameState.status === 'playing' && (
              <div className="text-center text-deco-gold-dim text-sm font-serif italic">
                {t.no_options}
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  );
};

export default App;