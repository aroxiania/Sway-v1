import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, useAnimation } from 'framer-motion';
import { Check, X, Copy } from 'lucide-react';
import { GhostingReply } from '../types';

interface SwipeableGhostingCardProps {
    reply: GhostingReply;
    onAccept?: (reply: GhostingReply) => void;
    onReject?: (reply: GhostingReply) => void;
    onNext?: () => void;
}

const SwipeableGhostingCard: React.FC<SwipeableGhostingCardProps> = ({ reply, onAccept, onReject, onNext }) => {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);

    const controls = useAnimation();

    const handleDragEnd = async (event: any, info: any) => {
        if (info.offset.x > 100) {
            await controls.start({ x: 500, opacity: 0 });
            onAccept?.(reply);
            onNext?.();
        } else if (info.offset.x < -100) {
            await controls.start({ x: -500, opacity: 0 });
            onReject?.(reply);
            onNext?.();
        } else {
            controls.start({ x: 0, opacity: 1 });
        }
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(reply.text);
        alert('Copied to clipboard!');
    };

    const getPercentageColor = (pct: number) => {
        if (pct >= 80) return 'text-green-600 bg-green-100';
        if (pct >= 50) return 'text-yellow-600 bg-yellow-100';
        return 'text-red-600 bg-red-100';
    };

    return (
        <div className="relative h-[280px] w-full max-w-sm mx-auto">
            <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                style={{ x, rotate, opacity }}
                animate={controls}
                onDragEnd={handleDragEnd}
                className="absolute inset-0 bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 rounded-3xl shadow-xl border border-orange-200/50 p-6 flex flex-col justify-between cursor-grab active:cursor-grabbing touch-none"
            >
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{reply.strategy}</span>
                        <div className="flex space-x-2 items-center">
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${getPercentageColor(reply.recoveryChance)}`}>
                                {reply.recoveryChance}% Chance
                            </span>
                            <button onClick={(e) => { e.stopPropagation(); copyToClipboard(); }} className="p-2 hover:bg-white rounded-full text-gray-400 hover:text-gray-600 transition-colors bg-orange-100/50">
                                <Copy size={16} />
                            </button>
                        </div>
                    </div>

                    <p className="text-lg md:text-xl text-gray-800 font-medium leading-relaxed italic">
                        "{reply.text}"
                    </p>
                    <p className="text-xs text-gray-500 italic mt-2 line-clamp-2">{reply.explanation}</p>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-gray-100/50">
                    <div className="flex items-center text-xs text-gray-400">
                        <span className="flex items-center mr-4"><X size={12} className="mr-1 text-red-400" /> Reject</span>
                        <span className="flex items-center"><Check size={12} className="mr-1 text-green-400" /> Accept</span>
                    </div>
                    <div className="text-[10px] text-gray-300 font-medium uppercase tracking-widest">Swipe to choose</div>
                </div>

                {/* Visual Swiping Indicators */}
                <motion.div
                    style={{ opacity: useTransform(x, [0, 100], [0, 1]) }}
                    className="absolute top-4 right-4 bg-green-500 text-white p-2 rounded-full shadow-lg"
                >
                    <Check size={24} />
                </motion.div>
                <motion.div
                    style={{ opacity: useTransform(x, [0, -100], [0, 1]) }}
                    className="absolute top-4 left-4 bg-red-500 text-white p-2 rounded-full shadow-lg"
                >
                    <X size={24} />
                </motion.div>
            </motion.div>
        </div>
    );
};

export default SwipeableGhostingCard;
