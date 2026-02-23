
import React, { useState, useRef, useEffect } from 'react';
import { Star, Ghost, HeartHandshake, LogOut, User as UserIcon, Crown, ChevronDown, Sparkles } from 'lucide-react';
import { UserCredits, User } from '../types';
import { Logo } from './Logo';

interface HeaderProps {
  credits: UserCredits;
  onOpenPremium: () => void;
  onOpenGhosting: () => void;
  onOpenConflict: () => void;
  onOpenSavedReplies: () => void;
  user: User;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ credits, onOpenPremium, onOpenGhosting, onOpenConflict, onOpenSavedReplies, user, onLogout }) => {
  const [showProfile, setShowProfile] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = user.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user.email[0].toUpperCase();

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        {/* Logo + SWAY name */}
        <div className="flex items-center space-x-2">
          <div className="p-1 rounded-lg">
            <Logo className="w-10 h-10 md:w-12 md:h-12" />
          </div>
          <span className="font-bold text-2xl tracking-tight bg-[linear-gradient(to_right,#dc143c,#e11d48,#f43f5e,#be123c,#881337)] bg-clip-text text-transparent hidden sm:block drop-shadow-sm">
            SWAY
          </span>
        </div>

        <div className="flex items-center space-x-2 md:space-x-3">
          {/* Conflict Resolution */}
          <button
            onClick={onOpenConflict}
            className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 transition-colors"
            title="Conflict Resolution"
          >
            <HeartHandshake size={16} />
            <span className="text-xs font-semibold">Talk It Out</span>
          </button>
          <button
            onClick={onOpenConflict}
            className="md:hidden w-9 h-9 rounded-full border border-teal-200 flex items-center justify-center bg-teal-50 text-teal-700"
            title="Conflict Resolution"
          >
            <HeartHandshake size={18} />
          </button>

          {/* Ghosting Recovery */}
          <button
            onClick={onOpenGhosting}
            className="w-9 h-9 md:w-10 md:h-10 rounded-full border-2 border-black flex items-center justify-center bg-white text-black hover:bg-gray-100 transition-colors shadow-sm group relative"
            title="Ghosting Recovery Tool"
          >
            <Ghost size={20} strokeWidth={2} />
            <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
          </button>

          {/* Upgrade / Premium badge */}
          <button
            onClick={onOpenPremium}
            className="flex items-center space-x-2 bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200 px-3 py-1.5 rounded-full hover:border-pink-200 transition-colors"
          >
            {credits.isPremium ? (
              <>
                <Star size={14} className="text-yellow-500 fill-yellow-500" />
                <span className="text-xs font-semibold text-gray-700">PREMIUM</span>
              </>
            ) : (
              <>
                <span className={`text-xs font-medium ${credits.remaining < 3 ? 'text-red-600 font-bold' : 'text-gray-600'}`}>
                  {credits.remaining} free
                </span>
                <div className="w-px h-3 bg-gray-300 mx-1"></div>
                <span className="text-xs font-bold text-pink-600">UPGRADE</span>
              </>
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center space-x-1.5 px-2 py-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-pink-400 to-rose-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md shadow-pink-500/20">
                {initials}
              </div>
              <ChevronDown size={14} className={`text-gray-400 transition-transform ${showProfile ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown */}
            {showProfile && (
              <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                {/* Profile Header */}
                <div className="bg-gradient-to-br from-pink-500 via-rose-500 to-red-500 p-5 text-white">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-full flex items-center justify-center text-lg font-bold border-2 border-white/30">
                      {initials}
                    </div>
                    <div>
                      <h3 className="font-bold text-base">{user.name}</h3>
                      <p className="text-pink-100 text-xs">{user.email}</p>
                    </div>
                  </div>
                </div>

                {/* Profile Details */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between py-2">
                    <span className="text-xs text-gray-500 font-medium">Status</span>
                    {credits.isPremium ? (
                      <span className="flex items-center gap-1 text-xs font-bold text-pink-600 bg-pink-50 px-2 py-0.5 rounded-full">
                        <Crown size={10} /> Premium
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">Free Plan</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between py-2 border-t border-gray-50 mb-2">
                    <span className="text-xs text-gray-500 font-medium">Saved Replies</span>
                    <button
                      onClick={() => { setShowProfile(false); onOpenSavedReplies(); }}
                      className="flex items-center gap-1 text-xs font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-full hover:bg-gray-200"
                    >
                      {user.savedReplies?.length || 0} Replies →
                    </button>
                  </div>

                  <div className="flex items-center justify-between py-2 border-t border-gray-50">
                    <span className="text-xs text-gray-500 font-medium">Credits Left</span>
                    <span className="flex items-center gap-1 text-xs font-bold text-gray-700">
                      <Sparkles size={10} className="text-pink-500" />
                      {credits.remaining} / {credits.isPremium ? 50 : 10}
                    </span>
                  </div>

                  {!credits.isPremium && (
                    <button
                      onClick={() => { setShowProfile(false); onOpenPremium(); }}
                      className="w-full py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold rounded-xl hover:shadow-lg hover:shadow-pink-500/20 transition-all"
                    >
                      Upgrade to Premium →
                    </button>
                  )}
                </div>

                {/* Logout */}
                <div className="border-t border-gray-100 p-3">
                  <button
                    onClick={() => { setShowProfile(false); onLogout(); }}
                    className="w-full flex items-center justify-center space-x-2 py-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl text-xs font-medium transition-colors"
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
