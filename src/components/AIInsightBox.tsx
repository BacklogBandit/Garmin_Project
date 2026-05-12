import React, { useState, useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { getAIInsight } from '../services/aiService';
import { motion, AnimatePresence } from 'framer-motion';

interface AIInsightBoxProps {
  data: any;
  context: string;
}

export default function AIInsightBox({ data, context }: AIInsightBoxProps) {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchInsight = async () => {
      if (!data || data.length === 0) return;

      // 1. Generate a "Fingerprint" of the current data
      // This changes only if the underlying Garmin data actually changes
      const fingerprint = JSON.stringify(data);
      const cacheKey = `ai_insight_${context.replace(/\s+/g, '_').toLowerCase()}`;
      
      // 2. Check local storage for a cached version
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          const { cachedFingerprint, cachedText, timestamp } = JSON.parse(cached);
          const isFresh = (Date.now() - timestamp) < 24 * 60 * 60 * 1000; // Cache valid for 24h

          if (cachedFingerprint === fingerprint && isFresh) {
            setInsight(cachedText);
            return; // EXIT: No API call needed!
          }
        } catch (e) {
          localStorage.removeItem(cacheKey);
        }
      }

      // 3. If no cache or data changed, fetch from AI
      setLoading(true);
      const text = await getAIInsight(data, context);
      
      // 4. Save to cache (only if it's a real insight, not an error)
      if (text && !text.includes("offline") && !text.includes("Unable to generate")) {
        localStorage.setItem(cacheKey, JSON.stringify({
          cachedFingerprint: fingerprint,
          cachedText: text,
          timestamp: Date.now()
        }));
      }

      setInsight(text);
      setLoading(false);
    };

    fetchInsight();
  }, [context, data]); // Refetch when context or the data itself changes

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-indigo-950 p-6 rounded-[2.5rem] border border-white/5 shadow-2xl">
      <div className="relative z-10 flex items-start gap-4">
        <div className="mt-1 p-2 bg-indigo-500/20 rounded-xl">
          <Sparkles className="w-5 h-5 text-indigo-300" />
        </div>
        <div>
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-300/60 mb-2">
            AI Briefing // {context}
          </h3>
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex gap-1"
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 rounded-full bg-indigo-400"
                  />
                ))}
              </motion.div>
            ) : (
              <motion.p 
                key="content"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm font-medium text-slate-200 leading-relaxed max-w-2xl"
              >
                {insight || "Analyzing biometric patterns..."}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      {/* Decorative background flare */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 blur-[80px] rounded-full" />
    </div>
  );
}
