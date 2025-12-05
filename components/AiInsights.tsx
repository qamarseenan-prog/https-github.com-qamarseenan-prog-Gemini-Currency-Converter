import React, { useState } from 'react';
import { Send, Bot, Loader2 } from 'lucide-react';
import { getMarketInsight } from '../services/geminiService';

const AiInsights: React.FC = () => {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsLoading(true);
    setResponse(null);
    try {
      const result = await getMarketInsight(query);
      setResponse(result);
    } catch (err) {
      setResponse("Failed to fetch insight. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const suggestedQuestions = [
    "Why is the US Dollar strong right now?",
    "What factors affect the EUR/USD rate?",
    "Is it a good time to buy Japanese Yen?",
  ];

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 h-full flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-100 rounded-lg">
          <Bot className="w-6 h-6 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Market Insights</h2>
          <p className="text-sm text-gray-500">Ask Gemini about global currency trends</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mb-4 space-y-4 min-h-[300px]">
        {!response && !isLoading && (
           <div className="text-center py-12 px-4">
             <p className="text-gray-400 mb-4">Try asking one of these questions:</p>
             <div className="flex flex-wrap justify-center gap-2">
               {suggestedQuestions.map((q, i) => (
                 <button
                   key={i}
                   onClick={() => setQuery(q)}
                   className="text-xs bg-gray-50 hover:bg-gray-100 text-gray-600 px-3 py-2 rounded-full border border-gray-200 transition-colors"
                 >
                   {q}
                 </button>
               ))}
             </div>
           </div>
        )}

        {isLoading && (
          <div className="flex items-start gap-3 animate-pulse">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex-shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            </div>
          </div>
        )}

        {response && (
          <div className="bg-indigo-50 rounded-lg p-4 text-gray-800 leading-relaxed text-sm border border-indigo-100">
             <div className="font-semibold text-indigo-900 mb-2 flex items-center gap-2">
               <Bot className="w-4 h-4" /> Gemini Analysis
             </div>
             {response}
          </div>
        )}
      </div>

      <form onSubmit={handleAsk} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask about currency trends..."
          className="w-full pl-4 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
        />
        <button
          type="submit"
          disabled={isLoading || !query.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
};

export default AiInsights;
