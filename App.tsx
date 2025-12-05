import React, { useState, useEffect, useCallback } from 'react';
import { 
  ArrowRightLeft, 
  RefreshCw, 
  TrendingUp, 
  AlertCircle,
  Banknote,
  Globe2
} from 'lucide-react';
import { SUPPORTED_CURRENCIES, DEFAULT_FROM_CURRENCY, DEFAULT_TO_CURRENCY } from './constants';
import { Currency, ConversionRate, TrendData, AppTab } from './types';
import { getExchangeRate, getHistoricalTrends } from './services/geminiService';
import TrendChart from './components/TrendChart';
import AiInsights from './components/AiInsights';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.CONVERTER);
  const [fromCurrency, setFromCurrency] = useState<Currency>(DEFAULT_FROM_CURRENCY);
  const [toCurrency, setToCurrency] = useState<Currency>(DEFAULT_TO_CURRENCY);
  const [amount, setAmount] = useState<string>('100');
  
  const [rateData, setRateData] = useState<ConversionRate | null>(null);
  const [trendData, setTrendData] = useState<TrendData | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [isChartLoading, setIsChartLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRate = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const rate = await getExchangeRate(fromCurrency.code, toCurrency.code);
      setRateData(rate);
    } catch (err) {
      setError("Unable to fetch exchange rates. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  }, [fromCurrency.code, toCurrency.code]);

  const fetchTrends = useCallback(async () => {
    setIsChartLoading(true);
    try {
      const trends = await getHistoricalTrends(fromCurrency.code, toCurrency.code);
      setTrendData(trends);
    } catch (err) {
      console.error("Failed to load trends");
    } finally {
      setIsChartLoading(false);
    }
  }, [fromCurrency.code, toCurrency.code]);

  useEffect(() => {
    fetchRate();
    if (activeTab === AppTab.CONVERTER) {
        fetchTrends();
    }
  }, [fetchRate, fetchTrends, activeTab]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const convertedAmount = rateData 
    ? (parseFloat(amount || '0') * rateData.rate).toFixed(2) 
    : '---';

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Banknote className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700">
              Gemini Converter
            </h1>
          </div>
          <div className="flex items-center gap-4">
             <button 
                onClick={() => setActiveTab(AppTab.CONVERTER)}
                className={`text-sm font-medium transition-colors ${activeTab === AppTab.CONVERTER ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
             >
               Converter
             </button>
             <button 
                onClick={() => setActiveTab(AppTab.INSIGHTS)}
                className={`text-sm font-medium transition-colors ${activeTab === AppTab.INSIGHTS ? 'text-blue-600' : 'text-gray-500 hover:text-gray-900'}`}
             >
               AI Insights
             </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        
        {/* Error Banner */}
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl mb-6 flex items-center gap-3 border border-red-100">
            <AlertCircle className="w-5 h-5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Main Converter Card */}
          <div className="md:col-span-2 space-y-6">
            
            {activeTab === AppTab.CONVERTER ? (
              <>
                <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                  <div className="flex justify-between items-center mb-6">
                     <h2 className="text-lg font-semibold text-gray-800">Currency Exchange</h2>
                     <button 
                       onClick={fetchRate}
                       className="p-2 text-gray-400 hover:text-blue-600 transition-colors rounded-full hover:bg-blue-50"
                       title="Refresh Rates"
                     >
                       <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                     </button>
                  </div>

                  {/* Input Section */}
                  <div className="space-y-4">
                    <div className="relative">
                      <label className="block text-xs font-medium text-gray-500 mb-1 ml-1">Amount</label>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full text-3xl font-bold bg-transparent border-none p-2 focus:ring-0 text-gray-900 placeholder-gray-300"
                        placeholder="0.00"
                      />
                    </div>

                    <div className="grid grid-cols-[1fr,auto,1fr] gap-4 items-center bg-gray-50 p-4 rounded-xl border border-gray-200">
                      {/* From Currency */}
                      <div className="flex flex-col gap-1">
                        <label className="text-xs text-gray-500 font-medium">From</label>
                        <select
                          value={fromCurrency.code}
                          onChange={(e) => {
                            const curr = SUPPORTED_CURRENCIES.find(c => c.code === e.target.value);
                            if (curr) setFromCurrency(curr);
                          }}
                          className="bg-transparent font-semibold text-gray-900 focus:outline-none cursor-pointer"
                        >
                          {SUPPORTED_CURRENCIES.map(c => (
                            <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                          ))}
                        </select>
                        <span className="text-xs text-gray-400 truncate max-w-[100px]">{fromCurrency.name}</span>
                      </div>

                      {/* Swap Button */}
                      <button 
                        onClick={handleSwap}
                        className="p-3 bg-white shadow-sm border border-gray-200 rounded-full text-blue-600 hover:scale-110 transition-transform active:scale-95"
                      >
                        <ArrowRightLeft className="w-4 h-4" />
                      </button>

                      {/* To Currency */}
                      <div className="flex flex-col gap-1 text-right items-end">
                        <label className="text-xs text-gray-500 font-medium">To</label>
                        <select
                          value={toCurrency.code}
                          onChange={(e) => {
                            const curr = SUPPORTED_CURRENCIES.find(c => c.code === e.target.value);
                            if (curr) setToCurrency(curr);
                          }}
                          className="bg-transparent font-semibold text-gray-900 focus:outline-none cursor-pointer"
                          dir="rtl"
                        >
                          {SUPPORTED_CURRENCIES.map(c => (
                            <option key={c.code} value={c.code}>{c.flag} {c.code}</option>
                          ))}
                        </select>
                        <span className="text-xs text-gray-400 truncate max-w-[100px]">{toCurrency.name}</span>
                      </div>
                    </div>
                  </div>

                  {/* Result Section */}
                  <div className="mt-8 pt-6 border-t border-gray-100">
                     <div className="flex justify-between items-baseline">
                        <span className="text-gray-500 font-medium">Converted Amount</span>
                        {isLoading ? (
                           <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
                        ) : (
                           <div className="text-right">
                              <span className="text-4xl font-bold text-gray-900 block">{convertedAmount}</span>
                              <span className="text-sm text-gray-500 font-medium">{toCurrency.code}</span>
                           </div>
                        )}
                     </div>
                     {rateData && (
                       <div className="mt-2 text-right">
                          <p className="text-xs text-gray-400">
                            1 {fromCurrency.code} = {rateData.rate} {toCurrency.code}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1 flex items-center justify-end gap-1">
                             <Globe2 className="w-3 h-3" />
                             Estimated by Gemini AI • {rateData.lastUpdated}
                          </p>
                       </div>
                     )}
                  </div>
                </div>

                {/* Trend Chart Section */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                   <div className="flex items-center gap-2 mb-2">
                     <TrendingUp className="w-5 h-5 text-blue-600" />
                     <h2 className="text-lg font-semibold text-gray-800">Market Trend</h2>
                   </div>
                   {trendData?.analysis && (
                     <p className="text-sm text-gray-600 mb-4 italic">
                       "{trendData.analysis}"
                     </p>
                   )}
                   <TrendChart 
                      data={trendData?.points || []} 
                      fromCode={fromCurrency.code} 
                      toCode={toCurrency.code} 
                      isLoading={isChartLoading}
                   />
                </div>
              </>
            ) : (
              <div className="h-full">
                <AiInsights />
              </div>
            )}
          </div>

          {/* Sidebar / Info */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg">
              <h3 className="font-bold text-lg mb-2">Pro Tip</h3>
              <p className="text-blue-100 text-sm leading-relaxed">
                Exchange rates fluctuate constantly. Use the "AI Insights" tab to ask Gemini why a currency is moving before you convert!
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow p-6 border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4 text-sm uppercase tracking-wider">Popular Pairs</h3>
              <div className="space-y-3">
                {[
                  {from: 'USD', to: 'EUR'},
                  {from: 'GBP', to: 'USD'},
                  {from: 'USD', to: 'JPY'},
                  {from: 'EUR', to: 'GBP'},
                ].map((pair, idx) => (
                  <button 
                    key={idx}
                    onClick={() => {
                       const f = SUPPORTED_CURRENCIES.find(c => c.code === pair.from);
                       const t = SUPPORTED_CURRENCIES.find(c => c.code === pair.to);
                       if (f && t) {
                         setFromCurrency(f);
                         setToCurrency(t);
                         setActiveTab(AppTab.CONVERTER);
                       }
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all group"
                  >
                     <span className="font-medium text-gray-600 group-hover:text-blue-600">{pair.from} / {pair.to}</span>
                     <ArrowRightLeft className="w-3 h-3 text-gray-300 group-hover:text-blue-400" />
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;
