import { useSyncExternalStore } from 'react';

/**
 * Tiny global store: wishlist, inquiry bag and which overlay is open.
 * Wishlist and bag persist per-browser (localStorage, failure-tolerant).
 * There is no checkout: Rooprang works by inquiry, so the "bag" collects
 * pieces to ask about and hands them to the stitching inquiry form.
 */
export type Overlay = null | 'menu' | 'search' | 'wishlist' | 'bag';
export type BagItem = { id: string; view: string };
type State = { wishlist: string[]; bag: BagItem[]; overlay: Overlay; inquiryPrefill: string; toast: string; ready: boolean };

const KEY = 'rooprang:v1';
const load = (): Pick<State, 'wishlist' | 'bag'> => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { wishlist: Array.isArray(p.wishlist) ? p.wishlist : [], bag: Array.isArray(p.bag) ? p.bag : [] };
    }
  } catch { /* storage unavailable */ }
  return { wishlist: [], bag: [] };
};

let state: State = { ...load(), overlay: null, inquiryPrefill: '', toast: '', ready: false };
const subs = new Set<() => void>();
const persist = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ wishlist: state.wishlist, bag: state.bag }));
  } catch { /* ignore */ }
};
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  if ('wishlist' in patch || 'bag' in patch) persist();
  subs.forEach((s) => s());
};

let toastTimer = 0;
export const actions = {
  /** Preloader finished — hero choreography may start. */
  setReady: () => set({ ready: true }),
  open: (overlay: Overlay) => set({ overlay }),
  close: () => set({ overlay: null }),
  toggleWish: (id: string) => {
    const has = state.wishlist.includes(id);
    set({ wishlist: has ? state.wishlist.filter((w) => w !== id) : [...state.wishlist, id] });
    actions.toast(has ? 'Removed from your wishlist' : 'Saved to your wishlist');
  },
  addToBag: (id: string, view = 'Front') => {
    if (!state.bag.some((b) => b.id === id)) set({ bag: [...state.bag, { id, view }] });
    actions.toast('Added to your inquiry bag');
  },
  removeFromBag: (id: string) => set({ bag: state.bag.filter((b) => b.id !== id) }),
  prefillInquiry: (text: string) => set({ inquiryPrefill: text, overlay: null }),
  toast: (msg: string) => {
    set({ toast: msg });
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => set({ toast: '' }), 2600);
  },
};

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => select(state),
  );
}
