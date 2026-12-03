/**
 * Minimal React type shim.
 *
 * This workspace had no network access, so @types/react / @types/react-dom
 * could not be installed. This file types exactly the subset of React the
 * project uses so `tsc --noEmit` still checks our own code strictly.
 *
 * Once online:  npm i -D @types/react @types/react-dom  — then delete this file.
 */
declare module 'react' {

  export type ReactNode = ReactElement | string | number | bigint | boolean | null | undefined | Iterable<ReactNode>;
  export interface ReactElement { type: unknown; props: unknown; key: string | null }
  export type Key = string | number;
  export type SetStateAction<S> = S | ((prev: S) => S);
  export type Dispatch<A> = (value: A) => void;
  export interface RefObject<T> { current: T }
  export type Ref<T> = RefObject<T | null> | ((instance: T | null) => void) | null;
  export type CSSProperties = { [key: string]: string | number | undefined };
  export type FC<P = {}> = (props: P) => ReactNode;
  export type ElementType = string | FC<any>;
  export interface SyntheticEvent<T = Element> { currentTarget: T; target: EventTarget; preventDefault(): void; stopPropagation(): void }
  export interface FormEvent<T = Element> extends SyntheticEvent<T> {}
  export interface ChangeEvent<T = Element> extends SyntheticEvent<T> { target: EventTarget & T }
  export interface KeyboardEvent<T = Element> extends SyntheticEvent<T> { key: string; shiftKey: boolean }
  export interface MouseEvent<T = Element> extends SyntheticEvent<T> { clientX: number; clientY: number }
  export interface PointerEvent<T = Element> extends MouseEvent<T> { pointerType: string; pointerId: number }
  export interface DOMAttributes { children?: ReactNode; [key: string]: any }
  export interface HTMLAttributes<T = Element> extends DOMAttributes { className?: string; style?: CSSProperties; ref?: Ref<T>; key?: Key }
  export interface SVGAttributes<T = Element> extends HTMLAttributes<T> {}
  export interface Context<T> { Provider: FC<{ value: T; children?: ReactNode }> }
  export function useState<S>(initial: S | (() => S)): [S, Dispatch<SetStateAction<S>>];
  export function useReducer<S, A>(reducer: (s: S, a: A) => S, initial: S): [S, Dispatch<A>];
  export function useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useLayoutEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void;
  export function useRef<T>(initial: T): RefObject<T>;
  export function useMemo<T>(factory: () => T, deps: readonly unknown[]): T;
  export function useCallback<T extends (...args: any[]) => any>(fn: T, deps: readonly unknown[]): T;
  export function useId(): string;
  export function useContext<T>(ctx: Context<T>): T;
  export function createContext<T>(value: T): Context<T>;
  export function useSyncExternalStore<T>(subscribe: (cb: () => void) => () => void, get: () => T, server?: () => T): T;
  export const Fragment: FC<{ children?: ReactNode; key?: Key }>;
  export const StrictMode: FC<{ children?: ReactNode }>;
}

declare module 'react/jsx-runtime' {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}
declare module 'react-dom/client' {
  export function createRoot(el: Element): { render(node: import('react').ReactNode): void };
}
declare module 'react-dom' {
  export function createPortal(node: import('react').ReactNode, el: Element): import('react').ReactNode;
}

declare namespace JSX {
  type Element = import('react').ReactElement;
  type ElementType = any;
  interface ElementChildrenAttribute { children: {} }
  interface IntrinsicAttributes { key?: React.Key }
  interface IntrinsicElements { [tag: string]: import('react').HTMLAttributes<any> }
}

declare module '*.json' {
  const value: any;
  export default value;
}
