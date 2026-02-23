import React, { useState, useEffect } from 'react';
import { Logo } from './Logo';
import Button from './Button';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, LogOut, CheckCircle, Database } from 'lucide-react';
import { userService } from '../services/userService';
import { auth, isFirebaseSetup } from '../services/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';

interface AuthPageProps {
  onLogin: (user: any) => void;
}

type AuthMode = 'login' | 'signup';

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Track if a manual auth action (signup/login) is in progress
  // to prevent the onAuthStateChanged listener from interfering
  const [isManualAuth, setIsManualAuth] = useState(false);

  useEffect(() => {
    if (!isFirebaseSetup || !auth) {
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // Skip if a manual login/signup is in progress
      if (isManualAuth) return;

      if (firebaseUser && firebaseUser.email) {
        // Auto-login for returning users — syncUser has built-in timeouts
        const swayUser = await userService.syncUser(
          firebaseUser.email,
          firebaseUser.displayName || firebaseUser.email.split('@')[0]
        );
        onLogin(swayUser);
      }
    });
    return () => unsubscribe();
  }, [onLogin, isManualAuth]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirebaseSetup || !auth) {
      setError("Firebase is not configured. Use Demo Account instead.");
      return;
    }

    setError(null);
    setIsLoading(true);
    setIsManualAuth(true);

    try {
      if (!formData.email || !formData.password) {
        throw new Error('Please fill in all required fields.');
      }

      if (mode === 'signup') {
        if (!formData.name.trim()) {
          throw new Error('Please enter your full name.');
        }
        const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
        const user = userCredential.user;
        // createUser is now fire-and-forget, returns instantly
        const swayUser = await userService.createUser(user.email!, formData.name.trim());
        onLogin(swayUser);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
        const email = userCredential.user.email!;
        const displayName = userCredential.user.displayName || email.split('@')[0];
        // Create a local user immediately so login feels instant
        // Firestore sync happens in the background via userService
        const swayUser = await userService.syncUser(email, displayName);
        onLogin(swayUser);
      }
    } catch (err: any) {
      const msg = err.message || "Something went wrong.";
      if (msg.includes('auth/email-already-in-use')) {
        setError("This email is already registered. Try logging in instead.");
      } else if (msg.includes('auth/user-not-found') || msg.includes('auth/invalid-credential')) {
        setError("Invalid email or password. Try again or sign up.");
      } else if (msg.includes('auth/weak-password')) {
        setError("Password is too weak. Use at least 6 characters.");
      } else if (msg.includes('auth/invalid-email')) {
        setError("Please enter a valid email address.");
      } else {
        setError(msg);
      }
    } finally {
      setIsLoading(false);
      setIsManualAuth(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!isFirebaseSetup || !auth) return;
    setIsLoading(true);
    setError(null);
    setIsManualAuth(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const swayUser = await userService.syncUser(user.email!, user.displayName || user.email!.split('@')[0]);
      onLogin(swayUser);
    } catch (err: any) {
      if (!err.message?.includes('popup-closed-by-user')) {
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
      setIsManualAuth(false);
    }
  };

  const handleDemoLogin = () => {
    const demoUser = {
      email: 'demo@sway.ai',
      name: 'Demo User',
      isPremium: true,
      credits: 50,
      lastCreditReset: new Date().toISOString()
    };
    onLogin(demoUser);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center p-4 text-white">
      <div className="w-full max-w-md space-y-8 bg-[#1a1a1a] p-8 rounded-3xl border border-white/10 shadow-2xl">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-pink-500/10 rounded-3xl flex items-center justify-center border border-pink-500/20">
              <Logo className="w-16 h-16" />
            </div>
          </div>

          {/* Login / Sign Up Tabs — always show both, never show "Profile" */}
          <div className="flex justify-center p-1 bg-white/5 rounded-xl mb-6">
            <button
              onClick={() => { setMode('login'); setError(null); }}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${mode === 'login' ? 'bg-pink-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              Login
            </button>
            <button
              onClick={() => { setMode('signup'); setError(null); }}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${mode === 'signup' ? 'bg-pink-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
            >
              Sign Up
            </button>
          </div>

          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
            {mode === 'login' ? 'Welcome Back' : 'Join Sway AI'}
          </h1>
          <p className="text-gray-400">
            {mode === 'login' ? 'Step into the future of dating' : 'Create your account to start'}
          </p>
        </div>

        {/* Login/Signup Form */}
        <div className="space-y-5">
          <form onSubmit={handleSubmit} className="space-y-5">
            {mode === 'signup' && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition-all placeholder:text-gray-600"
                    placeholder="John Doe"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition-all placeholder:text-gray-600"
                  placeholder="john@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 ml-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none transition-all placeholder:text-gray-600"
                  placeholder="••••••••"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl text-center font-medium">
                {error}
              </div>
            )}

            <Button
              fullWidth
              type="submit"
              isLoading={isLoading}
              disabled={isLoading}
              className="h-12 text-lg shadow-lg shadow-pink-500/20 bg-pink-600 hover:bg-pink-700"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
              {!isLoading && <ArrowRight size={20} className="ml-2" />}
            </Button>
          </form>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-[#1a1a1a] px-2 text-gray-500">Or continue with</span></div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading || !isFirebaseSetup}
              className="w-full h-12 flex items-center justify-center space-x-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all font-medium disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>Sign in with Google</span>
            </button>

            {/* Demo mode shown only when Firebase is not configured */}
            {!isFirebaseSetup && (
              <div className="bg-orange-500/5 text-orange-400 p-4 rounded-2xl text-xs font-medium border border-orange-500/20 flex flex-col gap-3">
                <p className="flex items-center gap-2">
                  <span className="text-sm">⚠️</span>
                  Firebase keys not configured in .env.local
                </p>
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  className="w-full py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl font-bold hover:shadow-lg hover:shadow-pink-500/20 transition-all"
                >
                  Use Demo Account (Skip Auth) →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
