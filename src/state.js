// Simple state with localStorage — no game levels, just hearts and completed dates
const STORAGE_KEY = 'simp_chong_love';

class LoveState {
  constructor() {
    this.completedDates = new Set();
    this.hearts = 0;
    this.load();
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        this.completedDates = new Set(data.completedDates || []);
        this.hearts = data.hearts || 0;
      }
    } catch (e) { console.warn('Failed to load save:', e); }
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        completedDates: [...this.completedDates],
        hearts: this.hearts,
      }));
    } catch (e) { console.warn('Failed to save:', e); }
  }

  markCompleted(id) {
    if (this.completedDates.has(id)) return false;
    this.completedDates.add(id);
    this.hearts += 1;
    this.save();
    return true;
  }

  isCompleted(id) { return this.completedDates.has(id); }

  get completedCount() { return this.completedDates.size; }
  get percentage() { return Math.round((this.completedCount / 50) * 100); }
}

export const loveState = new LoveState();
