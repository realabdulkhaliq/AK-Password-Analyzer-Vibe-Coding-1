import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShieldAlert, 
  Zap, 
  History, 
  BarChart3, 
  Eye, 
  EyeOff,
  Clock,
  Fingerprint,
  ShieldCheck,
  Moon,
  Sun,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { cn } from './lib/utils';

interface AnalysisResult {
  score: number;
  entropy: number;
  patterns: string[];
  behaviors: string[];
  feedback: {
    warning: string;
    suggestions: string[];
  };
  crackTimes: {
    online_no_throttling_10_per_second: string;
    online_throttling_100_per_hour: string;
    offline_slow_hashing_1e4_per_second: string;
    offline_fast_hashing_1e10_per_second: string;
  };
  metrics: { name: string; value: number }[];
}

export default function App() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const analyzePassword = useCallback(async (pwd: string) => {
    if (!pwd) {
      setResult(null);
      return;
    }
    
    setIsAnalyzing(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pwd, history }),
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [history]);

  useEffect(() => {
    const timer = setTimeout(() => {
      analyzePassword(password);
    }, 400);
    return () => clearTimeout(timer);
  }, [password, analyzePassword]);

  const handleSaveToHistory = () => {
    if (password && !history.includes(password)) {
      setHistory(prev => [...prev.slice(-4), password]);
    }
  };

  const generatePassword = () => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=";
    const length = 16;
    let retVal = "";
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
        retVal += charset[array[i] % charset.length];
    }
    setPassword(retVal);
  };

  const scorePercentage = result ? (result.score + 1) * 20 : 0;
  const strokeDasharray = 552;
  const strokeDashoffset = strokeDasharray - (strokeDasharray * scorePercentage) / 100;

  return (
    <div className={cn(
      "min-h-screen font-sans flex flex-col p-4 md:p-8 overflow-x-hidden transition-colors duration-500 selection:bg-[#27BC7D]/30",
      isDarkMode ? "bg-[#050505] text-[#e0e0e0]" : "bg-[#F0F4F8] text-[#102A43]"
    )}>
      
      {/* Header Section */}
      <header className={cn(
        "flex flex-col md:flex-row justify-between items-start md:items-end border-b pb-8 mb-10 gap-4 relative",
        isDarkMode ? "border-white/5" : "border-black/5"
      )}>
        <div className="relative">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 mb-2"
          >
            <div className="w-2 h-2 rounded-full bg-[#27BC7D] animate-pulse shadow-[0_0_8px_rgba(39,188,125,0.6)]" />
            <span className={cn(
              "text-[10px] uppercase tracking-[0.4em]",
              isDarkMode ? "text-white/30" : "text-[#486581]"
            )}>Active Forensic Uplink</span>
          </motion.div>
          <h1 className={cn(
            "text-5xl font-serif italic tracking-tighter leading-none",
            isDarkMode ? "text-white" : "text-[#102A43]"
          )}>AK Password Analyzer</h1>
          <p className={cn(
            "text-[9px] uppercase tracking-[0.3em] mt-2 font-mono",
            isDarkMode ? "text-white/20" : "text-[#486581]"
          )}>
            Enterprise Level Password Behavior Analyzer
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-6 md:gap-12 text-right w-full md:w-auto justify-between md:justify-end items-end pb-1">
          <div className="space-y-1">
            <p className={cn(
              "text-[10px] uppercase tracking-widest font-mono text-right",
              isDarkMode ? "text-white/20" : "text-[#486581]"
            )}>Environment</p>
            <div className="flex items-center justify-end gap-2">
              <span className="text-xs text-[#27BC7D] font-medium tracking-tight">SECURE_LEVEL_ALPHA</span>
              <ShieldCheck className="w-3 h-3 text-[#27BC7D]" />
            </div>
          </div>

          <div className={cn(
            "hidden sm:block space-y-1 border-l pl-12 text-left",
            isDarkMode ? "border-white/5" : "border-black/5"
          )}>
            <p className={cn(
              "text-[10px] uppercase tracking-widest font-mono",
              isDarkMode ? "text-white/20" : "text-[#486581]"
            )}>Load Factor</p>
            <p className={cn(
              "text-xs font-medium",
              isDarkMode ? "text-white/60" : "text-[#486581]"
            )}>0.042ms Latency</p>
          </div>
          <div className="space-y-1 text-right">
            <p className={cn(
              "text-[10px] uppercase tracking-widest font-mono",
              isDarkMode ? "text-white/20" : "text-[#486581]"
            )}>Analysis State</p>
            <p className={cn(
              "text-xs font-bold transition-all duration-500", 
              isAnalyzing ? "text-amber-500" : (isDarkMode ? "text-white/80" : "text-[#102A43]")
            )}>
              {isAnalyzing ? "RUNNING_CHECKS..." : "NOMINAL_IDLE"}
            </p>
          </div>

          <button 
            onClick={toggleTheme}
            className={cn(
              "p-2 rounded-full transition-all duration-300 border",
              isDarkMode 
                ? "bg-white/5 border-white/10 text-white/50 hover:text-white hover:border-white/20" 
                : "bg-white border-[#486581]/20 text-[#486581] hover:text-[#102A43] hover:border-[#486581]/40 shadow-sm"
            )}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Analyzer Layout */}
      <div className="grid grid-cols-12 gap-8 flex-grow">
        
        {/* Full-width Input Analysis Header */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(
            "col-span-12 border rounded-2xl p-8 shadow-2xl relative group transition-colors duration-500",
            isDarkMode ? "bg-[#0c0c0c] border-white/10" : "bg-white border-[#486581]/10 shadow-xl shadow-[#486581]/5"
          )}
        >
          <div className="flex items-center justify-between mb-4">
            <label className={cn(
              "text-[10px] uppercase tracking-[0.3em] block flex items-center gap-3 font-mono",
              isDarkMode ? "text-white/40" : "text-[#486581]"
            )}>
              <Fingerprint className="w-4 h-4 text-[#27BC7D]/50" />
              Source String Observation
            </label>
            <div className={cn(
              "flex items-center gap-4 text-[9px] font-mono uppercase tracking-widest",
              isDarkMode ? "text-white/20" : "text-[#486581]"
            )}>
              <span>Entropy Bitmasking: Active</span>
              <div className={cn("w-1 h-1 rounded-full", isDarkMode ? "bg-white/10" : "bg-[#486581]/30")} />
              <span>TLS 1.3 Encryption: Applied</span>
            </div>
          </div>
          
          <div className="relative">
            <input 
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cn(
                "w-full border rounded-xl px-8 py-5 text-2xl font-mono focus:outline-none transition-all tracking-widest",
                isDarkMode 
                  ? "bg-black/40 border-white/5 text-emerald-400 focus:border-emerald-500/30 placeholder:text-white/[0.03]" 
                  : "bg-[#F0F4F8] border-[#486581]/20 text-[#27BC7D] focus:border-[#27BC7D]/30 placeholder-[#486581]/30"
              )}
              placeholder="Inject secret for behavior forensic analysis..."
            />
            
            <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-8">
              <button 
                onClick={() => setShowPassword(!showPassword)}
                className={cn(
                  "transition-all duration-300 transform hover:scale-110",
                  isDarkMode ? "text-white/20 hover:text-emerald-500" : "text-[#486581]/40 hover:text-[#27BC7D]"
                )}
                title={showPassword ? "Hide Content" : "Verify Content"}
              >
                {showPassword ? <EyeOff className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
              </button>
              
              <div className={cn(
                "flex gap-1.5 border-x px-8 items-center h-8",
                isDarkMode ? "border-white/10" : "border-[#486581]/20"
              )}>
                {[0, 1, 2, 3].map((i) => (
                  <motion.div 
                    key={i} 
                    animate={result && i <= result.score ? { height: 28, opacity: 1 } : { height: 16, opacity: 0.3 }}
                    className={cn(
                      "w-1 rounded-full transition-colors duration-500", 
                      result && i <= result.score 
                        ? "bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]" 
                        : (isDarkMode ? "bg-white/20" : "bg-[#486581]/20")
                    )} 
                  />
                ))}
              </div>

              <button 
                onClick={generatePassword}
                className="group relative flex items-center justify-center"
                title="Generate High-Entropy Buffer"
              >
                <div className="absolute inset-0 bg-[#27BC7D]/10 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                <Zap className={cn(
                  "w-6 h-6 transition-colors relative z-10",
                  isDarkMode ? "text-white/20 group-hover:text-emerald-400" : "text-[#486581]/40 group-hover:text-[#27BC7D]"
                )} />
              </button>
            </div>
          </div>

          {password && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn(
                "mt-6 flex items-center justify-between border-t pt-4",
                isDarkMode ? "border-white/[0.03]" : "border-[#486581]/10"
              )}
            >
              <div className="flex items-center gap-4">
                <span className="text-[9px] text-[#27BC7D]/60 font-mono tracking-widest animate-pulse">LIVE_FEED:</span>
                <p className={cn(
                  "text-[10px] italic font-serif tracking-wide",
                  isDarkMode ? "text-white/30" : "text-[#486581]"
                )}>
                   Sequential scan proceeding. Memory buffers isolated.
                </p>
              </div>
              <button 
                onClick={handleSaveToHistory}
                className={cn(
                  "text-[9px] uppercase tracking-[0.2em] transition-all flex items-center gap-3 px-6 py-2.5 rounded-full border font-mono",
                  isDarkMode 
                    ? "text-white/40 hover:text-emerald-400 bg-white/[0.02] hover:bg-white/[0.04] border-white/5 hover:border-emerald-500/20" 
                    : "text-[#486581]/60 hover:text-[#27BC7D] bg-[#F0F4F8] hover:bg-[#F0F4F8]/80 border-[#486581]/20 hover:border-[#27BC7D]/30 shadow-sm"
                )}
              >
                <History className="w-3 h-3" />
                Commit buffer to sequence
              </button>
            </motion.div>
          )}

          {/* Decorative Corner Accents */}
          <div className={cn("absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 rounded-tl-2xl pointer-events-none", isDarkMode ? "border-white/10" : "border-[#486581]/20")} />
          <div className={cn("absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 rounded-tr-2xl pointer-events-none", isDarkMode ? "border-white/10" : "border-[#486581]/20")} />
          <div className={cn("absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 rounded-bl-2xl pointer-events-none", isDarkMode ? "border-white/10" : "border-[#486581]/20")} />
          <div className={cn("absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 rounded-br-2xl pointer-events-none", isDarkMode ? "border-white/10" : "border-[#486581]/20")} />
        </motion.div>

        {/* Left Column: Primary Metric */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className={cn(
            "border rounded-2xl p-10 flex flex-col items-center justify-start min-h-[420px] lg:flex-grow relative overflow-hidden shadow-xl transition-colors duration-500",
            isDarkMode ? "bg-[#0f0f0f] border-white/5" : "bg-white border-[#486581]/10 shadow-[#486581]/5"
          )}>
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div 
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                  transition={{ type: "spring", damping: 20 }}
                  className="relative flex flex-col items-center w-full"
                >
                  <div className="relative w-56 h-56 mb-10">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="112" cy="112" r="104" stroke="currentColor" strokeWidth="1" fill="transparent" className={isDarkMode ? "text-white/[0.03]" : "text-[#486581]/5"} />
                      <motion.circle 
                        cx="112" cy="112" r="104" 
                        stroke="currentColor" strokeWidth="2" fill="transparent" 
                        strokeDasharray={strokeDasharray * 1.18} // Adjusted for radius 104
                        initial={{ strokeDashoffset: strokeDasharray * 1.18 }}
                        animate={{ strokeDashoffset: (strokeDasharray * 1.18) - ((strokeDasharray * 1.18) * scorePercentage) / 100 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className={cn(
                          "transition-colors duration-1000", 
                          result.score < 2 ? "text-orange-600/60" : "text-orange-500/60"
                        )}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <motion.span 
                        key={result.score}
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        className={cn(
                          "text-7xl font-serif tracking-tighter",
                          isDarkMode ? "text-white" : "text-[#102A43]"
                        )}
                      >
                        {Math.round(scorePercentage)}
                      </motion.span>
                      <span className={cn(
                        "text-[10px] uppercase tracking-[0.3em] mt-2 font-mono",
                        isDarkMode ? "text-white/30" : "text-[#486581]"
                      )}>Security Index</span>
                    </div>
                  </div>

                  <div className={cn(
                    "w-full border-t pt-8 mt-2 space-y-6",
                    isDarkMode ? "border-white/5" : "border-[#486581]/10"
                  )}>
                    <div>
                      <h4 className="text-[10px] uppercase tracking-[0.2em] text-[#27BC7D] mb-4 font-bold font-mono flex items-center gap-2">
                        <Zap className="w-3 h-3" />
                        Optimization Vectors
                      </h4>
                      <div className="space-y-4">
                        {result.feedback.suggestions.length > 0 ? (
                          result.feedback.suggestions.map((suggestion, idx) => (
                            <motion.div 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.2 + idx * 0.1 }}
                              key={idx} 
                              className="flex gap-4 items-start group"
                            >
                              <div className="w-1.5 h-1.5 rounded-full bg-[#27BC7D]/40 mt-1.5 shrink-0 group-hover:bg-[#27BC7D] transition-colors" />
                              <p className={cn(
                                "text-xs leading-relaxed italic font-serif transition-colors",
                                isDarkMode ? "text-white/50 group-hover:text-white/80" : "text-[#486581]/60 group-hover:text-[#102A43]"
                              )}>
                                {suggestion}
                              </p>
                            </motion.div>
                          ))
                        ) : (
                          <p className={cn(
                            "text-xs italic font-serif text-center py-4",
                            isDarkMode ? "text-white/20" : "text-[#486581]/40"
                          )}>
                            Operational integrity exceeds standard baseline requirements.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center opacity-10 py-12">
                  <ShieldAlert className={cn("w-24 h-24 mb-6 stroke-1", isDarkMode ? "text-white" : "text-[#102A43]")} />
                  <p className={cn("text-[11px] uppercase tracking-[0.5em] text-center font-mono", isDarkMode ? "text-white" : "text-[#102A43]")}>Awaiting Payload</p>
                </div>
              )}
            </AnimatePresence>

            {/* Decorative background scanline */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-emerald-500/[0.03] to-transparent h-40 w-full animate-[scan_6s_linear_infinite]" 
                 style={{ height: '4px', top: '-20%' }} 
            />
          </div>
        </div>

        {/* Right Column: Dashboard Data */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
          
          {/* Top Row: Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { 
                label: 'Offline Breach Risk', 
                value: result ? result.crackTimes.offline_fast_hashing_1e10_per_second : '—', 
                sub: 'Massive Hardware Cluster',
                icon: Clock,
                color: 'text-white'
              },
              { 
                label: 'Logarithmic Entropy', 
                value: result ? `${result.entropy} bits` : '—', 
                sub: result ? (result.entropy > 60 ? 'Ultra-Dense' : 'Structural Baseline') : 'Density Analysis',
                icon: Fingerprint,
                color: result && result.entropy > 50 ? 'text-[#27BC7D]' : 'text-white'
              },
              { 
                label: 'Logic Recurrence', 
                value: result ? (result.patterns.length > 2 ? 'Critical' : result.patterns.length > 0 ? 'Elevated' : 'None') : '—', 
                sub: `${result ? result.patterns.length : 0} Anomaly Identifiers`,
                icon: BarChart3,
                color: result && result.patterns.length > 0 ? 'text-amber-500' : 'text-white'
              }
            ].map((metric, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className={cn(
                  "border rounded-2xl p-6 transition-all duration-500 shadow-lg group",
                  isDarkMode ? "bg-[#0f0f0f] border-white/5 hover:border-white/10" : "bg-white border-[#486581]/10 hover:border-[#27BC7D]/30 shadow-[#486581]/5"
                )}
              >
                <p className={cn(
                  "text-[10px] uppercase mb-4 flex items-center justify-between font-mono tracking-widest",
                  isDarkMode ? "text-white/20" : "text-[#486581]"
                )}>
                  {metric.label}
                  <metric.icon className={cn("w-3 h-3 transition-colors", isDarkMode ? "text-white/10 group-hover:text-emerald-500/40" : "text-[#486581]/40 group-hover:text-[#27BC7D]")} />
                </p>
                <p className={cn("text-3xl font-serif tracking-tight mb-2", isDarkMode ? metric.color : metric.color.replace('white', '[#102A43]'))}>
                  {metric.value}
                </p>
                <div className="flex items-center gap-2">
                   <div className={cn("w-1 h-1 rounded-full", result ? "bg-[#27BC7D]" : (isDarkMode ? "bg-white/10" : "bg-[#486581]/20"))} />
                   <p className={cn("text-[10px] uppercase tracking-widest", isDarkMode ? "text-white/20" : "text-[#486581]/40")}>{metric.sub}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom Row: Patterns & Graph */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={cn(
                "border rounded-2xl p-8 flex flex-col shadow-xl transition-colors duration-500",
                isDarkMode ? "bg-[#0f0f0f] border-white/5" : "bg-white border-[#486581]/10 shadow-[#486581]/5"
              )}
            >
              <h3 className={cn(
                "text-[10px] uppercase tracking-[0.3em] mb-8 border-b pb-4 flex justify-between items-center font-mono",
                isDarkMode ? "text-white/30 border-white/[0.05]" : "text-[#486581]/40 border-[#486581]/10"
              )}>
                Behavioral Forensic Log
                <History className="w-3 h-3" />
              </h3>
              <div className="flex-grow space-y-6 overflow-y-auto max-h-[360px] pr-4 custom-scrollbar">
                {result && (result.patterns.length > 0 || result.behaviors.length > 0) ? (
                  <>
                    {result.patterns.map((p, i) => (
                      <div key={`p-${i}`} className={cn(
                        "flex items-start gap-4 group p-4 rounded-xl transition-colors border border-transparent",
                        isDarkMode ? "hover:bg-white/[0.02] hover:border-white/5" : "hover:bg-[#486581]/5 hover:border-[#486581]/10"
                      )}>
                        <div className="w-2 h-2 rounded-full bg-amber-600 mt-1.5 shadow-[0_0_8px_rgba(217,119,6,0.3)]" />
                        <div>
                          <p className={cn("text-xs font-bold tracking-tight", isDarkMode ? "text-white/90" : "text-[#102A43]")}>{p}</p>
                          <p className={cn("text-[11px] mt-1 font-serif leading-relaxed italic", isDarkMode ? "text-white/30" : "text-[#486581]/60")}>
                            Static logic sequence identified within the primary payload core.
                          </p>
                        </div>
                      </div>
                    ))}
                    {result.behaviors.map((b, i) => (
                      <div key={`b-${i}`} className={cn(
                        "flex items-start gap-4 group p-4 rounded-xl transition-colors border border-transparent",
                        isDarkMode ? "hover:bg-white/[0.02] hover:border-white/5" : "hover:bg-[#486581]/5 hover:border-[#486581]/10"
                      )}>
                        <div className="w-2 h-2 rounded-full bg-[#27BC7D] mt-1.5 shadow-[0_0_8px_rgba(39,188,125,0.3)]" />
                        <div>
                          <p className={cn("text-xs font-bold tracking-tight", isDarkMode ? "text-white/90" : "text-[#102A43]")}>{b}</p>
                          <p className={cn("text-[11px] mt-1 font-serif leading-relaxed italic", isDarkMode ? "text-white/30" : "text-[#486581]/60")}>
                            Recurrent mental habit identified across multiple session submissions.
                          </p>
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-20 text-center px-8">
                     <ShieldAlert className={cn("w-8 h-8 mb-4 stroke-1", isDarkMode ? "text-white" : "text-[#102A43]")} />
                     <p className={cn("text-[11px] italic font-serif", isDarkMode ? "text-white" : "text-[#102A43]")}>No significant forensic indicators detected in current session buffer.</p>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div 
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               className={cn(
                 "border rounded-2xl p-8 flex flex-col min-h-[380px] shadow-xl transition-colors duration-500",
                 isDarkMode ? "bg-[#0f0f0f] border-white/5" : "bg-white border-[#486581]/10 shadow-[#486581]/5"
               )}
            >
              <h3 className={cn(
                "text-[10px] uppercase tracking-[0.3em] mb-8 border-b pb-4 flex justify-between items-center font-mono",
                isDarkMode ? "text-white/30 border-white/[0.05]" : "text-[#486581]/40 border-[#486581]/10"
              )}>
                Structural Weight Distribution
                <BarChart3 className="w-3 h-3" />
              </h3>
              <div className="flex-grow w-full mt-6 flex flex-col justify-center">
                {result ? (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.metrics} margin={{ top: 20, right: 30, left: -40, bottom: 20 }}>
                        <XAxis dataKey="name" hide />
                        <YAxis hide domain={[0, 100]} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: isDarkMode ? '#0c0c0c' : '#ffffff', 
                            border: isDarkMode ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(72,101,129,0.1)', 
                            fontSize: '10px',
                            borderRadius: '8px',
                            fontFamily: 'monospace'
                          }}
                          itemStyle={{ color: isDarkMode ? '#e0e0e0' : '#102A43', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                          cursor={{ fill: isDarkMode ? 'rgba(255,255,255,0.02)' : 'rgba(72,101,129,0.02)' }}
                        />
                        <Bar dataKey="value" radius={[2, 2, 0, 0]} barSize={48}>
                          {result.metrics.map((_, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={
                                index === 0 ? 'rgba(59, 130, 246, 0.5)' : 
                                index === 1 ? 'rgba(249, 115, 22, 0.5)' : 
                                'rgba(39, 188, 125, 0.5)'
                              } 
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center opacity-10">
                    <Zap className={cn("w-12 h-12 mb-4", isDarkMode ? "text-white" : "text-[#102A43]")} />
                    <p className={cn("text-[11px] font-mono tracking-widest uppercase", isDarkMode ? "text-white" : "text-[#102A43]")}>Signal Pending</p>
                  </div>
                )}
              </div>
              <div className={cn(
                "flex justify-between text-[8px] uppercase tracking-[0.4em] pt-6 border-t font-mono",
                isDarkMode ? "text-white/20 border-white/[0.05]" : "text-[#486581]/40 border-[#486581]/10"
              )}>
                <span>Vector: BIT_DENSITY</span>
                <span>Vector: STRUCT_RANK</span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Footer Details */}
      <footer className={cn(
        "mt-12 md:mt-auto flex flex-col md:flex-row justify-between items-center text-[9px] uppercase tracking-[0.4em] pt-6 border-t gap-4 font-mono transition-colors duration-500",
        isDarkMode ? "text-white/10 border-white/[0.03]" : "text-[#486581]/50 border-[#486581]/10"
      )}>
        <div className="flex items-center gap-6">
          <p>Cipher: XF-{history.length > 0 ? (history.length * 1234).toString(16).toUpperCase() : '0000'}</p>
          <div className={cn("w-1 h-1 rounded-full", isDarkMode ? "bg-white/10" : "bg-[#486581]/20")} />
          <p>Auth: SESSION_02_VALID</p>
        </div>
        <p className="hidden md:block opacity-40">&copy; 2024 SENTINEL_DEFENSE_LABS</p>
        <div className="flex items-center gap-6">
          <p>Buffer: {history.length} Objects</p>
          <div className={cn("w-1 h-1 rounded-full", isDarkMode ? "bg-white/10" : "bg-[#486581]/20")} />
          <p>Status: CLOUD_SYNC_OK</p>
        </div>
      </footer>

      <style>{`
        @keyframes scan {
          from { top: -20%; opacity: 0; }
          30% { opacity: 1; }
          70% { opacity: 1; }
          to { top: 120%; opacity: 0; }
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: ${isDarkMode ? 'rgba(255, 255, 255, 0.01)' : 'rgba(72, 101, 129, 0.02)'};
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: ${isDarkMode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(72, 101, 129, 0.08)'};
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(72, 101, 129, 0.15)'};
        }
      `}</style>
    </div>
  );
}
