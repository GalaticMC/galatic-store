import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase';
import { GuideScene } from './three/HeroScene';
import useIsDark from './useIsDark';

const PUBLIC_TOUR = [
  {
    path: '/',
    title: 'Welcome',
    text: "Hi, I'm Steve, your guide. I will walk you through the whole Galatic Store. First, the home page: featured games, top discounts and recommendations.",
  },
  {
    path: '/games',
    title: 'Store',
    text: 'Here is every game we sell. Use the search box to find a title, or press Buy Now to put a game in your cart.',
  },
  {
    path: '/categories',
    title: 'Categories',
    text: 'Pick a category to jump straight to the games you like. Action, racing, sports and more are all here.',
  },
  {
    path: '/login',
    title: 'Log In',
    text: 'Make a free account here, or log in with Google. Once you are in, your cart, orders and wallet are ready for you.',
  },
];

const MEMBER_TOUR = [
  PUBLIC_TOUR[0],
  PUBLIC_TOUR[1],
  PUBLIC_TOUR[2],
  {
    path: '/cart',
    title: 'Cart',
    text: 'Your cart keeps the games you picked. Check the total, then press Checkout to place the order.',
  },
  {
    path: '/orders',
    title: 'My Orders',
    text: 'All your orders live here. Open an order to see its status and get your game code.',
  },
  {
    path: '/account',
    title: 'My Account',
    text: 'This is your profile. See your balance, your top-up history, and add money with bKash or Nagad.',
  },
];

export default function SteveGuide() {
  const dark = useIsDark();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(Boolean(auth.currentUser));
  const [fallbackStep, setFallbackStep] = useState(0);
  const [typing, setTyping] = useState({ message: '', text: '' });
  const openedManually = useRef(false);

  const steps = signedIn ? MEMBER_TOUR : PUBLIC_TOUR;
  const routeIndex = steps.findIndex((item) => item.path === location.pathname);
  const safeStep = routeIndex === -1 ? Math.min(fallbackStep, steps.length - 1) : routeIndex;
  const current = steps[safeStep];
  const message = current.text;
  const typed = typing.message === message ? typing.text : '';
  const isLast = safeStep === steps.length - 1;

  useEffect(() => onAuthStateChanged(auth, (user) => setSignedIn(Boolean(user))), []);

  // Typewriter effect for the speech bubble.
  useEffect(() => {
    if (!open) return;
    let index = 0;
    const timer = setInterval(() => {
      index += 2;
      setTyping({ message, text: message.slice(0, index) });
      if (index >= message.length) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [message, open]);

  // Home hero and sidebar buttons open the tour.
  useEffect(() => {
    const openTour = () => {
      openedManually.current = true;
      setOpen(true);
    };
    window.addEventListener('galatic:start-tour', openTour);
    return () => window.removeEventListener('galatic:start-tour', openTour);
  }, []);

  // Greet a first-time visitor on the home page.
  useEffect(() => {
    if (openedManually.current) return;
    if (window.location.pathname !== '/') return;
    if (sessionStorage.getItem('galatic-guide-seen')) return;
    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem('galatic-guide-seen', '1');
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  const goToStep = (next) => {
    const target = Math.max(0, Math.min(steps.length - 1, next));
    setFallbackStep(target);
    if (steps[target].path !== location.pathname) navigate(steps[target].path);
  };

  return (
    <>
      {/* Steve walks along the bottom of every page */}
      <div className="steve-roam pointer-events-none fixed bottom-0 z-40 w-[340px] max-w-[calc(100vw-0.5rem)]">
        {open && (
          <div className="pointer-events-auto mx-2 mb-1 overflow-hidden rounded-2xl border border-galatic-border bg-galatic-sidebar/95 shadow-[0_18px_45px_-15px_rgba(0,255,255,0.25)] backdrop-blur-xl">
            <div className="flex items-center gap-2 border-b border-galatic-border px-3 py-2">
              <span className="rounded bg-galatic-primary px-1.5 py-0.5 text-[10px] font-black tracking-widest text-galatic-primary-contrast">
                STEVE
              </span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-galatic-sky/70">
                {safeStep + 1}/{steps.length} · {current.title}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close guide"
                className="ml-auto rounded-full border border-galatic-border p-1 text-galatic-sky transition-colors hover:bg-galatic-primary hover:text-galatic-primary-contrast"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="px-3 pb-2.5 pt-2">
              <p className="min-h-[54px] text-[13px] leading-snug text-galatic-text">{typed}</p>

              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToStep(safeStep - 1)}
                  disabled={safeStep === 0}
                  className="flex items-center gap-1 rounded-lg border border-galatic-border px-2.5 py-1.5 text-[11px] font-bold text-galatic-text transition-colors hover:bg-galatic-slate/20 disabled:opacity-30"
                >
                  <ArrowLeft className="h-3 w-3" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isLast) {
                      setOpen(false);
                      return;
                    }
                    goToStep(safeStep + 1);
                  }}
                  className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-galatic-primary px-2.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-galatic-primary-contrast transition-colors hover:bg-galatic-primary-hover"
                >
                  {isLast ? (
                    <>
                      Finish <Check className="h-3 w-3" />
                    </>
                  ) : (
                    <>
                      Next <ArrowRight className="h-3 w-3" />
                    </>
                  )}
                </button>
              </div>

              <div className="mt-2 flex justify-center gap-1">
                {steps.map((item, index) => (
                  <button
                    key={item.path}
                    type="button"
                    aria-label={`Go to ${item.title}`}
                    onClick={() => goToStep(index)}
                    className={`h-1 rounded-full transition-all ${
                      index === safeStep ? 'w-4 bg-galatic-primary' : 'w-1 bg-galatic-slate/50'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="relative mx-auto h-[176px] w-[176px]">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-[radial-gradient(60%_60%_at_50%_85%,rgba(0,255,255,0.22),transparent_70%)]" />
          <div className="relative h-full w-full drop-shadow-[0_0_16px_rgba(0,255,255,0.35)]">
            <GuideScene dark={dark} talking={open && typed.length < message.length} />
          </div>
        </div>
      </div>

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-galatic-primary px-5 py-3 text-sm font-bold text-galatic-primary-contrast shadow-[0_10px_30px_rgba(0,255,255,0.35)] transition-transform hover:scale-105"
        >
          <Sparkles className="h-4 w-4" />
          Ask Steve
        </button>
      )}
    </>
  );
}
