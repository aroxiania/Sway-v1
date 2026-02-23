import React, { useState } from 'react';
import { motion, useMotionValue, useTransform, useAnimation } from 'framer-motion';
import { Check, X, Copy, Share2 } from 'lucide-react';
import { ReplyOption } from '../types';

interface SwipeableReplyCardProps {
    reply: ReplyOption;
    onAccept?: (reply: ReplyOption) => void;
    onReject?: (reply: ReplyOption) => void;
    onNext?: () => void;
}

const SwipeableReplyCard: React.FC<SwipeableReplyCardProps> = ({ reply, onAccept, onReject, onNext }) => {
    const x = useMotionValue(0);
    const rotate = useTransform(x, [-200, 200], [-25, 25]);
    const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0, 1, 1, 1, 0]);
    const background = useTransform(
        x,
        [-150, 0, 150],
        ['rgb(239, 68, 68)', 'rgb(255, 255, 255)', 'rgb(34, 197, 94)']
    );

    const [swipeDirection, setSwipeDirection] = useState<'left' | 'right' | null>(null);
    const controls = useAnimation();

    const handleDragEnd = async (event: any, info: any) => {
        if (info.offset.x > 100) {
            setSwipeDirection('right');
            await controls.start({ x: 500, opacity: 0 });
            onAccept?.(reply);
            onNext?.();
        } else if (info.offset.x < -100) {
            setSwipeDirection('left');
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

    return (
        <div className="relative h-[250px] w-full max-w-sm mx-auto">
            <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                style={{ x, rotate, opacity }}
                animate={controls}
                onDragEnd={handleDragEnd}
                className="absolute inset-0 bg-gradient-to-br from-pink-50 via-rose-100 to-red-50 rounded-3xl shadow-xl border border-pink-200/50 p-6 flex flex-col justify-between cursor-grab active:cursor-grabbing touch-none"
            >
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${reply.style === 'Safe' ? 'bg-blue-100 text-blue-600' :
                            reply.style === 'Balanced' ? 'bg-purple-100 text-purple-600' :
                                'bg-orange-100 text-orange-600'
                            }`}>
                            {reply.style} Style
                        </span>
                        <div className="flex space-x-2">
                            <button onClick={(e) => { e.stopPropagation(); copyToClipboard(); }} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                                <Copy size={16} />
                            </button>
                        </div>
                    </div>

                    <p className="text-lg md:text-xl text-gray-800 font-medium leading-relaxed italic">
                        "{reply.text}"
                    </p>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-50">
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

export default SwipeableReplyCard;
