import React from 'react';
import { Zap, Crown, Sparkles } from 'lucide-react';

interface CreditsBarProps {
    credits: number;
    maxCredits: number;
    isPremium: boolean;
    onUpgrade?: () => void;
}

const CreditsBar: React.FC<CreditsBarProps> = ({ credits, maxCredits, isPremium, onUpgrade }) => {
    const percentage = Math.max(0, Math.min(100, (credits / maxCredits) * 100));

    // Color changes based on remaining credits
    const getBarColor = () => {
        if (percentage > 60) return 'from-emerald-400 to-emerald-500';
        if (percentage > 30) return 'from-amber-400 to-orange-500';
        return 'from-red-400 to-red-500';
    };

    const getGlowColor = () => {
        if (percentage > 60) return 'shadow-emerald-500/20';
        if (percentage > 30) return 'shadow-amber-500/20';
        return 'shadow-red-500/20';
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50">
            {/* Glass backdrop */}
            <div className="bg-white/80 backdrop-blur-xl border-t border-gray-200/50 shadow-lg shadow-black/5">
                <div className="max-w-6xl mx-auto px-4 md:px-6 py-3">
                    <div className="flex items-center gap-4">
                        {/* Icon + Label */}
                        <div className="flex items-center gap-2 shrink-0">
                            {isPremium ? (
                                <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-rose-600 rounded-full flex items-center justify-center shadow-lg shadow-pink-500/30">
                                    <Crown size={14} className="text-white" />
                                </div>
                            ) : (
                                <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center">
                                    <Zap size={14} className="text-white" />
                                </div>
                            )}
                            <div className="hidden sm:block">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">
                                    {isPremium ? 'Premium' : 'Free'} Credits
                                </p>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="flex-1 relative">
                            <div className={`h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner`}>
                                <div
                                    className={`h-full bg-gradient-to-r ${getBarColor()} rounded-full transition-all duration-700 ease-out relative`}
                                    style={{ width: `${percentage}%` }}
                                >
                                    {/* Animated shimmer */}
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
                                </div>
                            </div>
                        </div>

                        {/* Credits Count */}
                        <div className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full ${isPremium
                                ? 'bg-pink-50 border border-pink-200'
                                : 'bg-gray-50 border border-gray-200'
                            }`}>
                            <Sparkles size={12} className={isPremium ? 'text-pink-500' : 'text-gray-400'} />
                            <span className={`text-sm font-bold tabular-nums ${credits <= 5 ? 'text-red-500' : isPremium ? 'text-pink-600' : 'text-gray-700'
                                }`}>
                                {credits}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">/ {maxCredits}</span>
                        </div>

                        {/* Upgrade button for free users */}
                        {!isPremium && onUpgrade && (
                            <button
                                onClick={onUpgrade}
                                className="shrink-0 hidden sm:flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold rounded-full hover:shadow-lg hover:shadow-pink-500/30 transition-all hover:scale-105 active:scale-95"
                            >
                                <Crown size={12} />
                                Upgrade
                            </button>
                        )}
                    </div>

                    {/* Low credits warning */}
                    {credits <= 3 && credits > 0 && (
                        <div className="mt-2 text-center">
                            <p className="text-[10px] text-amber-600 font-medium animate-pulse">
                                ⚡ Only {credits} credit{credits !== 1 ? 's' : ''} left! {!isPremium ? 'Upgrade for 50 daily credits.' : 'Credits reset daily.'}
                            </p>
                        </div>
                    )}

                    {credits <= 0 && (
                        <div className="mt-2 text-center">
                            <p className="text-[10px] text-red-500 font-bold">
                                🚫 No credits remaining. {!isPremium ? 'Upgrade to Premium for more!' : 'Credits reset tomorrow.'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CreditsBar;
