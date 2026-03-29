import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { ArrowLeft, ChevronLeft, ChevronRight, RotateCcw, Shuffle } from "lucide-react";

export default function FlashcardView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [material, setMaterial] = useState(null);
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMaterial = async () => {
      try {
        const res = await api.get(`/study/${id}`);
        setMaterial(res.data.data);
        setCards(res.data.data.flashcards || []);
      } catch (err) {
        console.error("Failed to load study material", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMaterial();
  }, [id]);

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev < cards.length - 1 ? prev + 1 : prev));
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev > 0 ? prev - 1 : prev));
    }, 150);
  };

  const handleShuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!material || cards.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-slate-500">Flashcards not found.</p>
        <button onClick={() => navigate("/study-materials")} className="mt-4 text-indigo-600 font-medium">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/study-materials")} className="p-2 bg-white hover:bg-slate-100 border border-slate-200 rounded-full text-slate-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-800 line-clamp-1">{material.title}</h1>
            <p className="text-xs text-slate-500 font-medium">
              Card {currentIndex + 1} of {cards.length}
            </p>
          </div>
        </div>
        <button 
          onClick={handleShuffle}
          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-600 hover:text-indigo-600 hover:border-indigo-200 transition-colors"
        >
          <Shuffle className="w-4 h-4" /> <span className="hidden sm:inline">Shuffle</span>
        </button>
      </div>

      {/* Card Container */}
      <div className="flex-1 flex flex-col justify-center perspective-[1000px]">
        <div
          onClick={() => setIsFlipped(!isFlipped)}
          className="relative w-full max-w-2xl mx-auto h-[350px] md:h-[400px] cursor-pointer transition-transform duration-500 preserve-3d"
          style={{ transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
        >
          {/* Front (Question) */}
          <div className="absolute inset-0 w-full h-full bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col items-center justify-center p-8 md:p-12 backface-hidden">
            <div className="absolute top-6 left-6 flex items-center gap-1.5 text-indigo-600 font-bold tracking-widest text-xs uppercase opacity-80">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              Question
            </div>
            <h2 className="text-2xl md:text-3xl font-medium text-slate-800 text-center leading-relaxed">
              {cards[currentIndex].question}
            </h2>
            <div className="absolute bottom-6 flex items-center gap-1.5 text-slate-400 text-sm font-medium">
              <RotateCcw className="w-4 h-4" /> Click to flip
            </div>
          </div>

          {/* Back (Answer) */}
          <div 
            className="absolute inset-0 w-full h-full bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-3xl shadow-xl shadow-indigo-500/30 flex flex-col items-center justify-center p-8 md:p-12 backface-hidden"
            style={{ transform: "rotateY(180deg)" }}
          >
             <div className="absolute top-6 left-6 flex items-center gap-1.5 text-white font-bold tracking-widest text-xs uppercase opacity-80">
              <span className="w-2 h-2 rounded-full bg-white"></span>
              Answer
            </div>
            <div className="w-full max-h-full overflow-y-auto custom-scrollbar flex items-center justify-center">
              <p className="text-xl md:text-2xl font-medium text-white text-center leading-relaxed">
                {cards[currentIndex].answer}
              </p>
            </div>
             <div className="absolute bottom-6 flex items-center gap-1.5 text-indigo-200 text-sm font-medium">
              <RotateCcw className="w-4 h-4" /> Click to flip back
            </div>
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex justify-center items-center gap-6 mt-12 shrink-0">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="w-14 h-14 flex items-center justify-center rounded-full bg-white shadow-md border border-slate-100 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>
          
          <div className="h-2 w-32 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-500 transition-all duration-300" 
              style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
            />
          </div>

          <button
            onClick={handleNext}
            disabled={currentIndex === cards.length - 1}
            className="w-14 h-14 flex items-center justify-center rounded-full bg-white shadow-md border border-slate-100 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none transition-all"
          >
            <ChevronRight className="w-8 h-8" />
          </button>
        </div>
      </div>
    </div>
  );
}
