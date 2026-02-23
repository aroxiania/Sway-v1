import React from 'react';
import { X, Check, Lock, ArrowRight } from 'lucide-react';
import Button from './Button';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  isPremium: boolean;
}

const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose, onUpgrade, isPremium }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Content */}
      <div className="relative w-full max-w-[400px] bg-[#1a0b12] rounded-[40px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300 border border-white/10 p-10">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="flex flex-col items-center text-center">
          {/* Lock Icon */}
          <div className="w-16 h-16 bg-pink-500/10 rounded-3xl flex items-center justify-center mb-8 border border-pink-500/20">
            <Lock size={32} className="text-pink-500" />
          </div>

          {isPremium ? (
            <div className="space-y-6">
              <h2 className="text-3xl font-extrabold text-white leading-tight">
                You are a <span className="text-pink-500">Premium User</span> of Sway
              </h2>
              <p className="text-gray-400">
                You have access to Ghost Mode, Conflict Resolver, and 50 daily credits.
              </p>
              <Button
                fullWidth
                onClick={onClose}
                className="bg-pink-500 h-14 text-white font-bold rounded-2xl"
              >
                Close
              </Button>
            </div>
          ) : (
            <>
              <h2 className="text-4xl font-extrabold text-white leading-tight mb-2 tracking-tight">
                Unlock Your Romantic Edge
              </h2>
              <p className="text-gray-400 mb-8 max-w-[280px]">
                Go invisible and get expert AI assistance with Ghost Mode premium features.
              </p>

              <div className="relative mb-1">
                <div className="flex items-baseline justify-center">
                  <span className="text-5xl font-black text-white">₹49</span>
                  <span className="text-gray-500 ml-2 font-medium">/ month</span>
                </div>
                <div className="inline-block mt-2 px-3 py-1 bg-pink-500/20 text-pink-500 text-[10px] font-black uppercase tracking-widest rounded-full border border-pink-500/30">
                  Best Value
                </div>
              </div>

              <div className="w-full space-y-5 my-10 text-left">
                <div className="flex items-start space-x-4">
                  <div className="bg-pink-500 rounded-full p-1 mt-0.5">
                    <Check size={14} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-sm">Ghost Mode</h3>
                    <p className="text-gray-500 text-xs">Browse profiles without leaving a trace</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-pink-500 rounded-full p-1 mt-0.5">
                    <Check size={14} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-sm">Conflict Resolver</h3>
                    <p className="text-gray-500 text-xs">AI-generated scripts for those tough chats</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-pink-500 rounded-full p-1 mt-0.5">
                    <Check size={14} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-sm">Daily Credits</h3>
                    <p className="text-gray-500 text-xs">50 daily credits for unlimited AI assistance</p>
                  </div>
                </div>
              </div>

              <Button
                fullWidth
                onClick={onUpgrade}
                className="bg-[#ff2c70] hover:bg-[#e62865] h-16 text-white font-black text-xl rounded-2xl flex items-center justify-center space-x-2 shadow-[0_0_30px_rgba(255,44,112,0.3)]"
              >
                <span>Upgrade Now</span>
                <ArrowRight size={24} />
              </Button>
              <p className="text-xs text-gray-600 mt-6 font-medium">
                © Cancel anytime. Secure payment via UPI/Cards.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PremiumModal;