import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  BookOpen, 
  CheckCircle2, 
  ChevronLeft, 
  Clock, 
  Hash, 
  Layout, 
  Star, 
  Trophy, 
  XCircle,
  Brain,
  Pointer,
  Keyboard,
  Library
} from 'lucide-react';
import { SUBJECTS, Question } from './content';

type Screen = 'home' | 'subject' | 'mode_select' | 'game' | 'result';
type GameMode = 'quiz' | 'tf' | 'fill' | 'match';

export default function App() {
  const [userName, setUserName] = useState<string>('');
  const [showNameModal, setShowNameModal] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [screen, setScreen] = useState<Screen>('home');
  const [selectedSubject, setSelectedSubject] = useState<keyof typeof SUBJECTS | null>(null);
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [totalStars, setTotalStars] = useState(0);
  const [inputVal, setInputVal] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [tempPairs, setTempPairs] = useState<{ id: number, text: string, type: 'q' | 'a' }[]>([]);

  useEffect(() => {
    const savedName = localStorage.getItem('estudiar_app_user_name');
    if (savedName) {
      setUserName(savedName);
    } else {
      setShowNameModal(true);
    }
  }, []);

  const saveName = () => {
    const finalName = nameInput.trim() || 'Amigo';
    setUserName(finalName);
    localStorage.setItem('estudiar_app_user_name', finalName);
    setShowNameModal(false);
  };

  // Timer logic for tests
  const calculateDaysLeft = (date: Date) => {
    const today = new Date('2026-05-01'); // Fixed today from context
    const diffTime = Math.abs(date.getTime() - today.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const startLevel = (subject: keyof typeof SUBJECTS, mode: GameMode) => {
    const pool = SUBJECTS[subject].pools[mode] as Question[];
    const count = mode === 'quiz' ? 10 : (mode === 'tf' ? 8 : (mode === 'fill' ? 6 : 8));
    const shuffled = [...pool].sort(() => 0.5 - Math.random()).slice(0, count);
    
    if (mode === 'match') {
      // Prepare memory cards: questions and answers
      const cards = shuffled.flatMap(q => [
        { id: q.id, text: q.question, type: 'q' as const },
        { id: q.id, text: q.answer as string, type: 'a' as const }
      ]).sort(() => 0.5 - Math.random());
      setCurrentQuestions(cards as any);
    } else {
      setCurrentQuestions(shuffled);
    }

    setSelectedSubject(subject);
    setSelectedMode(mode);
    setCurrentIdx(0);
    setScore(0);
    setFeedback(null);
    setScreen('game');
    setMatchedPairs([]);
    setSelectedCard(null);
    setTempPairs([]);
  };

  const handleAnswer = (userAnswer: string | boolean) => {
    if (feedback) return;

    const q = currentQuestions[currentIdx];
    const isCorrect = typeof q.answer === 'string' 
      ? (userAnswer as string).toLowerCase().trim() === q.answer.toLowerCase().trim()
      : userAnswer === q.answer;

    if (isCorrect) {
      setScore(s => s + 1);
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }

    setTimeout(() => {
      setFeedback(null);
      setInputVal('');
      if (currentIdx < currentQuestions.length - 1) {
        setCurrentIdx(i => i + 1);
      } else {
        finishGame();
      }
    }, 1500);
  };

  const handleMatch = (cardIdx: number) => {
    if (matchedPairs.includes(cardIdx) || selectedCard === cardIdx) return;
    
    const card = currentQuestions[cardIdx] as unknown as { id: number, text: string, type: 'q' | 'a' };
    
    if (selectedCard === null) {
      setSelectedCard(cardIdx);
    } else {
      const prevCard = currentQuestions[selectedCard] as unknown as { id: number, text: string, type: 'q' | 'a' };
      
      if (prevCard.id === card.id && prevCard.type !== card.type) {
        // Match!
        setMatchedPairs([...matchedPairs, selectedCard, cardIdx]);
        setScore(s => s + 1);
        setSelectedCard(null);
        if (matchedPairs.length + 2 === currentQuestions.length) {
          setTimeout(finishGame, 800);
        }
      } else {
        // No match
        setFeedback('wrong');
        const first = selectedCard;
        const second = cardIdx;
        setSelectedCard(second);
        setTimeout(() => {
          setSelectedCard(null);
          setFeedback(null);
        }, 1000);
      }
    }
  };

  const finishGame = () => {
    const total = selectedMode === 'match' ? currentQuestions.length / 2 : currentQuestions.length;
    const percentage = (score / total) * 100;
    let earnedStars = 0;
    if (percentage === 100) {
      earnedStars = 3;
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    } else if (percentage >= 70) earnedStars = 2;
    else if (percentage >= 40) earnedStars = 1;

    setTotalStars(t => t + earnedStars);
    setScreen('result');
  };

  const progress = (currentIdx / currentQuestions.length) * 100;

  const Encouragement = () => {
    const total = selectedMode === 'match' ? currentQuestions.length / 2 : currentQuestions.length;
    const percentage = (score / total) * 100;
    if (percentage === 100) return `¡Sos un crack, ${userName}! 🌟`;
    if (percentage >= 70) return `¡Genial ${userName}! Seguí así 💪`;
    if (percentage >= 40) return "¡Bien hecho! Un poquito más de estudio y listo 📚";
    return "¡Casi! No te rindas, seguí intentando 💪";
  };

  return (
    <div className="min-h-screen max-w-lg mx-auto relative bg-[#FFFBEB] pb-10">
      <AnimatePresence>
        {showNameModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-sm border-b-[12px] border-yellow-400 shadow-2xl text-center"
            >
              <div className="text-6xl mb-4">✨</div>
              <h2 className="text-3xl font-black text-gray-800 mb-2">¡Bienvenido!</h2>
              <p className="text-gray-500 font-bold mb-6">¿Cómo te llamás?</p>
              <input 
                autoFocus
                type="text" 
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveName()}
                placeholder="Escribí tu nombre..."
                className="w-full bg-gray-50 border-4 border-gray-100 rounded-2xl p-4 text-center text-xl font-bold mb-6 focus:border-yellow-400 outline-none transition-all shadow-inner"
              />
              <button 
                onClick={saveName}
                className="w-full bg-yellow-400 text-yellow-900 p-5 rounded-2xl font-black text-xl btn-press shadow-lg"
              >
                ¡LISTO PARA ESTUDIAR! 🚀
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {screen === 'home' && (
          <motion.div 
            key="home"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-6 pt-12 flex flex-col items-center gap-8"
          >
            <header className="flex justify-between items-center w-full mb-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center border-4 border-white shadow-lg text-3xl">👦</div>
                <div>
                  <h1 className="text-4xl font-black text-gray-800 tracking-tight">¡Hola, {userName}! 👋</h1>
                  <p className="text-lg font-bold text-gray-500 uppercase tracking-widest text-xs">¿Qué vamos a repasar hoy?</p>
                </div>
              </div>
            </header>

            <div className="bg-white px-8 py-4 rounded-full border-4 border-yellow-400 shadow-xl flex items-center gap-3 mb-4">
              <Star size={32} className="text-yellow-400 fill-current" />
              <span className="text-4xl font-black text-gray-800">{totalStars}</span>
              <span className="text-gray-400 font-bold uppercase text-sm">puntos</span>
            </div>

            <div className="w-full space-y-8">
              {Object.entries(SUBJECTS).map(([key, sub]) => {
                const isNaturales = key === 'naturales';
                const daysLeft = calculateDaysLeft(sub.date);
                return (
                  <motion.button
                    key={key}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { setSelectedSubject(key as any); setScreen('mode_select'); }}
                    className={`w-full overflow-hidden text-left p-8 relative flex flex-col transition-all cursor-pointer ${isNaturales ? 'naturales-card' : 'matematica-card'}`}
                  >
                    <div className="absolute -right-4 -top-4 text-9xl opacity-10 rotate-12">{sub.icon}</div>
                    
                    <div className="flex justify-between items-start mb-6 z-10">
                      <div>
                        <h2 className={`text-3xl font-black mb-2 ${isNaturales ? 'text-[#1B5E20]' : 'text-[#1A237E]'}`}>{sub.name}</h2>
                        <p className={`font-bold inline-block px-3 py-1 rounded-lg shadow-sm text-sm ${isNaturales ? 'text-[#2D9E47] bg-white' : 'text-[#3F51B5] bg-white'}`}>
                          📅 {sub.date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
                        </p>
                      </div>
                      <div className={`${daysLeft < 5 ? 'bg-red-500' : 'bg-orange-500'} text-white px-4 py-2 rounded-2xl text-center shadow-lg transform rotate-3`}>
                        <span className="block text-[10px] font-bold uppercase leading-tight">Faltan</span>
                        <span className="text-2xl font-black">{daysLeft} días</span>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4 z-10">
                      {isNaturales ? (
                        <>
                          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border-2 border-[#A5D6A7]">
                            <span className="text-xl">🌍</span>
                            <span className="font-bold text-gray-700 text-sm">Ecosistemas y Biodiversidad</span>
                          </div>
                          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border-2 border-[#A5D6A7]">
                            <span className="text-xl">🐊</span>
                            <span className="font-bold text-gray-700 text-sm">Biomas de Santa Fe</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border-2 border-[#C5CAE9]">
                            <span className="text-xl">📍</span>
                            <span className="font-bold text-gray-700 text-sm">Planos, Coordenadas y Puntos</span>
                          </div>
                          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border-2 border-[#C5CAE9]">
                            <span className="text-xl">📏</span>
                            <span className="font-bold text-gray-700 text-sm">Rectas y Segmentos</span>
                          </div>
                        </>
                      )}
                    </div>
                    
                    <div className="mt-auto z-10 self-end">
                      <span className={`font-black uppercase tracking-widest text-xs px-4 py-2 rounded-full border-2 ${isNaturales ? 'border-[#2D9E47] text-[#1B5E20]' : 'border-[#3F51B5] text-[#1A237E]'}`}>
                        ¡A Repasar! 🚀
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <footer className="mt-8 bg-yellow-400 p-6 rounded-[32px] flex items-center justify-center gap-4 border-b-8 border-yellow-600 shadow-inner w-full">
              <div className="text-3xl">🏆</div>
              <p className="text-sm font-black text-yellow-900 uppercase tracking-tighter text-center">¡Sos un crack, {userName}! Seguí así y vas a brillar. 🚀</p>
              <div className="text-3xl">🔥</div>
            </footer>
          </motion.div>
        )}

        {screen === 'mode_select' && selectedSubject && (
          <motion.div 
            key="modes"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="p-6 min-h-screen flex flex-col justify-center"
          >
            <button onClick={() => setScreen('home')} className="absolute top-6 left-6 w-12 h-12 flex items-center justify-center bg-white rounded-full shadow-lg border-2 border-gray-100 mb-6">
              <ChevronLeft className="text-gray-600" />
            </button>
            
            <div className={`rounded-[40px] p-8 pb-10 border-b-[12px] shadow-2xl mb-8 flex flex-col items-center text-center relative overflow-hidden ${selectedSubject === 'naturales' ? 'bg-[#E7F5E9] border-[#2D9E47]' : 'bg-[#E8EAF6] border-[#3F51B5]'}`}>
              <div className="text-7xl mb-4 z-10">{SUBJECTS[selectedSubject].icon}</div>
              <h2 className={`text-4xl font-black mb-2 z-10 ${selectedSubject === 'naturales' ? 'text-[#1B5E20]' : 'text-[#1A237E]'}`}>
                {SUBJECTS[selectedSubject].name}
              </h2>
              <p className="font-bold opacity-60 z-10">Elegí un modo de juego para practicar</p>
              <div className="absolute -right-10 -bottom-10 text-9xl opacity-10">{SUBJECTS[selectedSubject].icon}</div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { id: 'quiz', name: 'Quiz Rápido', icon: <Brain />, color: selectedSubject === 'naturales' ? 'bg-[#2D9E47]' : 'bg-[#3F51B5]', info: '10 Preguntas', emoji: '⚡' },
                { id: 'tf', name: '🎯 V o F', icon: <Pointer />, color: 'bg-white', text: selectedSubject === 'naturales' ? 'text-[#2D9E47]' : 'text-[#3F51B5]', border: selectedSubject === 'naturales' ? 'border-[#2D9E47]' : 'border-[#3F51B5]', info: '8 Desafíos' },
                { id: 'fill', name: '🧩 Completar', icon: <Keyboard />, color: 'bg-white', text: selectedSubject === 'naturales' ? 'text-[#2D9E47]' : 'text-[#3F51B5]', border: selectedSubject === 'naturales' ? 'border-[#2D9E47]' : 'border-[#3F51B5]', info: '6 Oraciones' },
                { id: 'match', name: '🃏 Memoria', icon: <Library />, color: 'bg-white', text: selectedSubject === 'naturales' ? 'text-[#2D9E47]' : 'text-[#3F51B5]', border: selectedSubject === 'naturales' ? 'border-[#2D9E47]' : 'border-[#3F51B5]', info: 'Match Cards' }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => startLevel(selectedSubject, m.id as GameMode)}
                  className={`flex flex-col items-center justify-center gap-1 p-5 rounded-[32px] font-black text-lg card-shadow btn-press ${m.color} ${m.text || 'text-white'} ${m.border ? `border-2 ${m.border}` : ''}`}
                >
                  <span>{m.name}</span>
                  <span className="text-[10px] font-bold opacity-70 uppercase tracking-widest">{m.info}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {screen === 'game' && currentQuestions.length > 0 && selectedSubject && (
          <motion.div 
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 min-h-screen flex flex-col"
          >
            <div className="flex items-center justify-between mb-8">
              <button 
                onClick={() => setScreen('mode_select')} 
                className="w-12 h-12 flex items-center justify-center bg-white rounded-full shadow-lg border-2 border-gray-50"
              >
                <ChevronLeft />
              </button>
              <div className="flex-1 px-4">
                <div className="h-6 bg-white rounded-full overflow-hidden shadow-inner border-4 border-white">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full rounded-full" 
                    style={{ backgroundColor: selectedSubject === 'naturales' ? '#2D9E47' : '#3F51B5' }}
                  />
                </div>
              </div>
              <div className={`w-14 h-14 flex items-center justify-center rounded-2xl shadow-lg border-b-4 font-black text-2xl ${selectedSubject === 'naturales' ? 'bg-[#E7F5E9] border-[#2D9E47] text-[#1B5E20]' : 'bg-[#E8EAF6] border-[#3F51B5] text-[#1A237E]'}`}>
                {score}
              </div>
            </div>

            <div className="flex-1 flex flex-col">
              {selectedMode !== 'match' ? (
                <>
                  <motion.div 
                    key={currentIdx}
                    initial={{ scale: 0.95, opacity: 0, y: 10 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    className={`rounded-[40px] p-8 pb-10 border-b-[12px] shadow-2xl mb-8 min-h-[220px] flex items-center justify-center text-center relative overflow-hidden ${selectedSubject === 'naturales' ? 'bg-[#E7F5E9] border-[#2D9E47]' : 'bg-[#E8EAF6] border-[#3F51B5]'}`}
                  >
                    <h3 className={`text-2xl font-black z-10 ${selectedSubject === 'naturales' ? 'text-[#1B5E20]' : 'text-[#1A237E]'}`}>
                      {currentQuestions[currentIdx].question}
                    </h3>
                    <div className="absolute top-4 left-4 text-4xl opacity-10">❓</div>
                    <AnimatePresence>
                      {feedback && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1.2 }}
                          className={`absolute inset-0 flex items-center justify-center z-20 ${feedback === 'correct' ? 'bg-green-500/90' : 'bg-red-500/90'}`}
                        >
                          {feedback === 'correct' ? <CheckCircle2 size={100} color="white" strokeWidth={3} /> : <XCircle size={100} color="white" strokeWidth={3} />}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <div className="grid grid-cols-1 gap-4">
                    {selectedMode === 'quiz' && currentQuestions[currentIdx].options?.map((opt, i) => (
                      <motion.button
                        key={i}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleAnswer(opt)}
                        className={`p-6 rounded-[28px] font-black text-lg text-left bg-white shadow-lg border-2 border-transparent hover:border-gray-200 transition-all flex items-center gap-4 ${feedback ? 'pointer-events-none' : ''}`}
                      >
                        <span className={`w-10 h-10 rounded-full text-white text-center flex items-center justify-center font-black ${selectedSubject === 'naturales' ? 'bg-[#2D9E47]' : 'bg-[#3F51B5]'}`}>{String.fromCharCode(65 + i)}</span>
                        {opt}
                      </motion.button>
                    ))}

                    {selectedMode === 'tf' && (
                      <div className="grid grid-cols-2 gap-4 mt-4">
                        <button 
                          onClick={() => handleAnswer(true)}
                          className="bg-white text-green-600 border-4 border-green-500 rounded-[32px] p-8 flex flex-col items-center gap-2 font-black text-3xl shadow-xl btn-press"
                        >
                          <span className="text-4xl">✅</span>
                          SÍ
                        </button>
                        <button 
                          onClick={() => handleAnswer(false)}
                          className="bg-white text-red-600 border-4 border-red-500 rounded-[32px] p-8 flex flex-col items-center gap-2 font-black text-3xl shadow-xl btn-press"
                        >
                          <span className="text-4xl">❌</span>
                          NO
                        </button>
                      </div>
                    )}

                    {selectedMode === 'fill' && (
                      <div className="space-y-6">
                        <input
                          autoFocus
                          type="text"
                          value={inputVal}
                          onChange={(e) => setInputVal(e.target.value)}
                          placeholder="Escribí aquí..."
                          className={`w-full bg-white border-4 rounded-[32px] p-8 text-center text-3xl font-black outline-none transition-all shadow-xl ${selectedSubject === 'naturales' ? 'border-[#A5D6A7] focus:border-[#2D9E47]' : 'border-[#C5CAE9] focus:border-[#3F51B5]'}`}
                          onKeyDown={(e) => e.key === 'Enter' && handleAnswer(inputVal)}
                        />
                        <button 
                          onClick={() => handleAnswer(inputVal)}
                          className={`w-full text-white p-6 rounded-[32px] font-black text-2xl btn-press shadow-xl ${selectedSubject === 'naturales' ? 'bg-[#2D9E47]' : 'bg-[#3F51B5]'}`}
                        >
                          COMPROBAR ✅
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {(currentQuestions as any).map((card: any, idx: number) => {
                    const isMatched = matchedPairs.includes(idx);
                    const isSelected = selectedCard === idx;
                    return (
                      <motion.button
                        key={idx}
                        whileHover={!isMatched ? { scale: 1.05 } : {}}
                        onClick={() => handleMatch(idx)}
                        className={`aspect-square rounded-2xl p-2 text-[10px] font-black transition-all relative border-4 flex items-center justify-center text-center leading-tight
                          ${isMatched 
                            ? (selectedSubject === 'naturales' ? 'bg-[#E7F5E9] border-[#2D9E47] text-[#1B5E20] opacity-50' : 'bg-[#E8EAF6] border-[#3F51B5] text-[#1A237E] opacity-50') 
                            : isSelected 
                              ? (selectedSubject === 'naturales' ? 'bg-[#2D9E47] text-white border-[#1B5E20] shadow-xl' : 'bg-[#3F51B5] text-white border-[#1A237E] shadow-xl') 
                              : 'bg-white border-gray-100 shadow-md hover:border-gray-200'}`}
                      >
                        {isMatched || isSelected ? card.text : <span className="text-2xl">❓</span>}
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {screen === 'result' && selectedSubject && (
          <motion.div 
            key="result"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-6 pt-12 flex flex-col items-center gap-8 text-center"
          >
            <div className="relative">
              <div className={`w-40 h-40 rounded-full flex items-center justify-center mb-4 border-[10px] border-white shadow-2xl ${selectedSubject === 'naturales' ? 'bg-[#2D9E47]' : 'bg-[#3F51B5]'}`}>
                <Trophy size={80} className="text-white" />
              </div>
              <motion.div 
                initial={{ rotate: -45, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                className="absolute -top-4 -right-4 bg-yellow-400 p-4 rounded-full shadow-lg text-4xl border-4 border-white"
              >
                🎉
              </motion.div>
            </div>

            <div>
              <h2 className="text-4xl font-black text-gray-800 mb-2">¡Puntaje Final!</h2>
              <div className={`text-6xl font-black ${selectedSubject === 'naturales' ? 'text-[#1B5E20]' : 'text-[#1A237E]'}`}>
                {score} <span className="text-2xl opacity-50 uppercase tracking-widest">puntos</span>
              </div>
            </div>

            <div className="flex gap-4">
              {[1, 2, 3].map((star) => {
                const total = selectedMode === 'match' ? currentQuestions.length / 2 : currentQuestions.length;
                const percentage = (score / total) * 100;
                let active = false;
                if (star === 1 && percentage >= 40) active = true;
                if (star === 2 && percentage >= 70) active = true;
                if (star === 3 && percentage === 100) active = true;
                return (
                  <motion.div
                    key={star}
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.2 * star, type: "spring" }}
                  >
                    <Star 
                      size={64} 
                      className={active ? "text-yellow-400 fill-current drop-shadow-lg" : "text-gray-200 fill-current"} 
                    />
                  </motion.div>
                );
              })}
            </div>

            <div className="bg-white p-6 rounded-[32px] border-4 border-gray-100 shadow-xl max-w-sm">
              <p className="text-2xl font-black text-gray-700 leading-tight">
                <Encouragement />
              </p>
            </div>

            <button
              onClick={() => setScreen('home')}
              className={`w-full p-8 rounded-[40px] font-black text-2xl shadow-2xl btn-press mt-4 text-white uppercase tracking-tighter ${selectedSubject === 'naturales' ? 'bg-[#2D9E47]' : 'bg-[#3F51B5]'}`}
            >
              ¡SEGUIR PRACTICANDO!
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background emojis */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] text-8xl flex flex-wrap gap-20 items-center justify-center overflow-hidden -z-10 select-none">
        {selectedSubject === 'naturales' ? '🌿🌳🦋🦁💧🍎♻️🌻'.split('').map((e, i) => <span key={i}>{e}</span>) : '📐📏➕🔢📍🗺️🧭🧩'.split('').map((e, i) => <span key={i}>{e}</span>)}
      </div>
    </div>
  );
}
