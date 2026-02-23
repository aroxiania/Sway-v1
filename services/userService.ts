import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db, isFirebaseSetup } from './firebase';
import { User as AppUser } from '../types';

const FREE_DAILY_CREDITS = 10;
const PREMIUM_DAILY_CREDITS = 50;
const FIRESTORE_TIMEOUT_MS = 5000; // 5 second timeout for all DB operations

// Helper: wrap a promise with a timeout
const withTimeout = <T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => {
      console.warn(`Firestore operation timed out after ${ms}ms, using local fallback`);
      resolve(fallback);
    }, ms))
  ]);
};

// Create a local-only user object (used when Firestore is unavailable)
const createLocalUser = (email: string, name: string, isPremium = false): AppUser => ({
  name,
  email,
  isPremium,
  credits: isPremium ? PREMIUM_DAILY_CREDITS : FREE_DAILY_CREDITS,
  lastCreditReset: new Date().toISOString().split('T')[0],
  savedReplies: [],
});

export const userService = {
  async getUser(email: string): Promise<AppUser | null> {
    if (!isFirebaseSetup || !db) return null;
    try {
      const result = await withTimeout(
        getDoc(doc(db, 'users', email)),
        FIRESTORE_TIMEOUT_MS,
        null
      );
      if (result && result.exists()) {
        const userData = result.data() as AppUser;
        return await this.checkAndResetCredits(userData);
      }
      return null;
    } catch (error) {
      console.error("Error fetching user:", error);
      return null;
    }
  },

  async createUser(email: string, name: string): Promise<AppUser> {
    const newUser = createLocalUser(email, name);

    if (isFirebaseSetup && db) {
      try {
        // Fire-and-forget — don't block the UI waiting for Firestore write
        setDoc(doc(db, 'users', email), newUser).catch(err => {
          console.warn("Firestore write failed (non-blocking):", err.message);
        });
      } catch (error) {
        console.warn("Firestore createUser error:", error);
      }
    }
    // Return immediately so the user isn't blocked
    return newUser;
  },

  async checkAndResetCredits(user: AppUser): Promise<AppUser> {
    const today = new Date().toISOString().split('T')[0];
    if (user.lastCreditReset !== today) {
      const dailyAllowance = user.isPremium ? PREMIUM_DAILY_CREDITS : FREE_DAILY_CREDITS;
      user.credits = dailyAllowance;
      user.lastCreditReset = today;
      user.savedReplies = []; // Clear automatically after day end

      if (isFirebaseSetup && db) {
        // Fire-and-forget
        updateDoc(doc(db, 'users', user.email), {
          credits: user.credits,
          lastCreditReset: user.lastCreditReset,
          savedReplies: user.savedReplies
        }).catch(err => console.warn("Credit/Replies reset write failed:", err.message));
      }
    }
    return user;
  },

  async deductCredit(email: string): Promise<AppUser> {
    if (!isFirebaseSetup || !db) {
      return createLocalUser(email, 'User', true);
    }
    try {
      const user = await this.getUser(email);
      if (!user) return createLocalUser(email, 'User');

      if (user.credits <= 0) {
        throw new Error('Insufficient credits');
      }

      const updatedCredits = user.credits - 1;
      // Fire-and-forget
      updateDoc(doc(db, 'users', email), { credits: updatedCredits })
        .catch(err => console.warn("Credit deduct write failed:", err.message));

      return { ...user, credits: updatedCredits };
    } catch (error) {
      console.error("deductCredit error:", error);
      return createLocalUser(email, 'User', true);
    }
  },

  async upgradeUser(email: string): Promise<AppUser> {
    if (!isFirebaseSetup || !db) {
      return createLocalUser(email, 'User', true);
    }
    try {
      const user = await this.getUser(email);
      if (!user) return createLocalUser(email, 'User', true);

      const updateData = { isPremium: true, credits: PREMIUM_DAILY_CREDITS };
      updateDoc(doc(db, 'users', email), updateData)
        .catch(err => console.warn("Upgrade write failed:", err.message));

      return { ...user, ...updateData };
    } catch (error) {
      return createLocalUser(email, 'User', true);
    }
  },

  async syncUser(email: string, name: string): Promise<AppUser> {
    let user = await this.getUser(email);
    if (!user) {
      user = await this.createUser(email, name);
    }
    // Initialize savedReplies if missing
    if (!user.savedReplies) {
      user.savedReplies = [];
    }
    return user;
  },

  async saveReply(email: string, text: string, source: 'ReplyWithConfidence' | 'Ghosting' | 'Conflict'): Promise<AppUser | null> {
    if (!isFirebaseSetup || !db) return null;
    try {
      const user = await this.getUser(email);
      if (!user) return null;

      const newReply = {
        id: crypto.randomUUID(),
        text,
        source,
        timestamp: new Date().toISOString()
      };

      const updatedReplies = [newReply, ...(user.savedReplies || [])];

      // Fire-and-forget
      updateDoc(doc(db, 'users', email), { savedReplies: updatedReplies })
        .catch(err => console.warn("saveReply write failed:", err.message));

      return { ...user, savedReplies: updatedReplies };
    } catch (error) {
      console.error("saveReply error:", error);
      return null;
    }
  },

  async removeSavedReply(email: string, replyId: string): Promise<AppUser | null> {
    if (!isFirebaseSetup || !db) return null;
    try {
      const user = await this.getUser(email);
      if (!user) return null;

      const updatedReplies = (user.savedReplies || []).filter(r => r.id !== replyId);

      // Fire-and-forget
      updateDoc(doc(db, 'users', email), { savedReplies: updatedReplies })
        .catch(err => console.warn("removeSavedReply write failed:", err.message));

      return { ...user, savedReplies: updatedReplies };
    } catch (error) {
      console.error("removeSavedReply error:", error);
      return null;
    }
  }
};
