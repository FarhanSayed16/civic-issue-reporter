import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import {
  Menu,
  X,
  MapPin,
  Camera,
  CheckCircle2,
  Building2,
  Users,
  Leaf,
  Smartphone,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Shield,
  Radio,
  Image as ImageIcon,
  Navigation,
  Eye,
  UserCheck,
  BarChart3,
  Search,
  Github,
  Linkedin,
  Lock,
  Zap,
  Mail,
  Twitter,
  FileText,
  ChevronRight,
  Code2,
  Brain,
  Layers,
  MonitorSmartphone,
  Download,
} from 'lucide-react';

const NAV = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#product', label: 'Product' },
  { href: '#download', label: 'Get the app' },
  { href: '#team', label: 'Team' },
  { href: '#faq', label: 'FAQ' },
];

const WEB_SHOTS = [
  {
    src: '/product/web-dashboard.png',
    alt: 'SwachhCity city environmental dashboard with status KPIs and hotspot map',
    caption: 'City dashboard',
    tab: 'Dashboard',
  },
  {
    src: '/product/web-map.png',
    alt: 'SwachhCity map and live reports feed for environmental hotspots',
    caption: 'Hotspots & live feed',
    tab: 'Hotspot Map',
  },
  {
    src: '/product/web-assigned.png',
    alt: 'SwachhCity assigned reports queue for authority teams',
    caption: 'Assigned queue',
    tab: 'Assigned Queue',
  },
];

const MOBILE_SHOTS = [
  { src: '/product/mobile-1.jpg', alt: 'SwachhCity mobile sign-in screen' },
  { src: '/product/mobile-4.png', alt: 'SwachhCity mobile home feed of environmental reports' },
  { src: '/product/mobile-3.jpg', alt: 'SwachhCity mobile app screen' },
  { src: '/product/mobile-4.jpg', alt: 'SwachhCity mobile map and reports' },
  { src: '/product/mobile-5.jpg', alt: 'SwachhCity mobile profile and tracking' },
];

const TEAM = {
  lead: {
    name: 'Farhan Sayed',
    role: 'Lead Engineer',
    icon: Code2,
  },
  members: [
    {
      name: 'Manas Sawant',
      role: 'AI/ML Engine Lead',
      icon: Brain,
    },
    {
      name: 'Simran Singh',
      role: 'System Architect, Research and Frontend Planning',
      icon: Layers,
    },
    {
      name: 'Om Parab',
      role: 'UI/UX Designer and Tester',
      icon: MonitorSmartphone,
    },
  ],
};

const FAQ = [
  {
    q: 'Is SwachhCity free to use?',
    a: 'Yes during this launch phase. Citizen reporting and authority tools on the web app are available for participating cities and demo environments without a fee.',
  },
  {
    q: 'Do I need the mobile app?',
    a: 'No. Everything works in the browser today. Android and iOS apps are on the way for easier field reporting — use the web app on your phone in the meantime.',
  },
  {
    q: 'What can I report?',
    a: 'Environmental and waste-related issues: open dumps, plastic pollution, blocked drains, water contamination, construction waste, e-waste, open burning, green space damage, and similar problems.',
  },
  {
    q: 'Who acts on reports?',
    a: 'Municipal and environmental teams on your city instance. Reports can be assigned by department, prioritised, and moved from reported to in progress to resolved.',
  },
  {
    q: 'How is location used?',
    a: 'Location is captured so field teams can find and clean the site. Use the platform according to your organisation\'s privacy policy.',
  },
  {
    q: 'When will Android and iOS ship?',
    a: 'Native apps are listed as coming soon. Check the Get the app section for updates; the website remains the primary way in for now.',
  },
];

const STEPS = [
  { n: '01', t: 'Spot an issue', d: 'Dump, drain, smoke, or pollution anywhere around you.', icon: Eye },
  { n: '02', t: 'Capture & report', d: 'Add a photo, pin the map location, and submit.', icon: Camera },
  { n: '03', t: 'Authorities act', d: 'Teams assign and move status: reported → in progress → resolved.', icon: UserCheck },
  { n: '04', t: 'Track impact', d: 'Maps and dashboards show what is open and what is cleaned.', icon: BarChart3 },
];

const STATS = [
  { value: 1200, suffix: '+', label: 'Reports Filed', icon: FileText, color: 'text-accent' },
  { value: 850, suffix: '+', label: 'Issues Resolved', icon: CheckCircle2, color: 'text-emerald-500' },
  { value: 15, suffix: '+', label: 'Wards Active', icon: MapPin, color: 'text-primary' },
];

const TRUST_BADGES = [
  { icon: Building2, text: 'Gov-ready' },
  { icon: MapPin, text: 'GPS-tagged' },
  { icon: Lock, text: 'Encrypted' },
  { icon: Zap, text: 'Real-time' },
];

function BrandMark({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img src="/logo.png" alt="SwachhCity Logo" className="h-9 w-auto object-contain" />
      <span className="font-display text-lg sm:text-xl font-semibold tracking-tight">SwachhCity</span>
    </span>
  );
}

function useScrolled(threshold = 16) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return scrolled;
}

function useScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return p;
}

function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Support render-prop pattern for counter/ring visibility
  if (typeof children === 'function') {
    return (
      <div
        ref={ref}
        className={`lp-reveal ${visible ? 'is-visible' : ''} ${className}`}
        style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
      >
        {children(ref, visible)}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={`lp-reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
    >
      {children}
    </div>
  );
}

function SectionLabel({ children, light = false }) {
  return (
    <p
      className={`text-[11px] font-semibold uppercase tracking-[0.18em] mb-3 ${light ? 'text-accent-light' : 'text-accent'
        }`}
    >
      {children}
    </p>
  );
}

function BrowserFrame({ children, url = 'app.swachhcity.com', title, className = '', compact = false, onClick }) {
  return (
    <div className={`lp-browser ${compact ? 'lp-browser--compact' : ''} ${className}`} onClick={onClick} style={onClick ? { cursor: 'zoom-in' } : undefined}>
      <div className="lp-browser__chrome">
        <div className="lp-browser__dots" aria-hidden>
          <span />
          <span />
          <span />
        </div>
        <div className="lp-browser__url">
          <span className="lp-browser__lock" aria-hidden />
          <span className="truncate">{url}</span>
        </div>
        {title ? <span className="lp-browser__title hidden sm:block">{title}</span> : null}
      </div>
      <div className="lp-browser__viewport">{children}</div>
    </div>
  );
}

function PhoneFrame({ children, className = '', size = 'md', label, showCaption = false, active = false, onClick }) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={`lp-device lp-device--${size} ${active ? 'is-active' : ''} ${className}`} aria-label={label}>
      <div className="lp-device__shell">
        <div className="lp-device__side lp-device__side--left" aria-hidden />
        <div className="lp-device__side lp-device__side--right" aria-hidden />
        <div className="lp-device__bezel">
          <div className="lp-device__island" aria-hidden />
          <div className="lp-device__screen">{children}</div>
          <div className="lp-device__home" aria-hidden />
        </div>
      </div>
      {showCaption && label ? <span className="lp-device__caption">{label}</span> : null}
    </Tag>
  );
}

function AnimatedCounter({ target, suffix = '', visible }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!visible) return;
    let start = 0;
    const duration = 1800;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [visible, target]);
  return <span className="lp-counter-num">{count.toLocaleString()}{suffix}</span>;
}

function RingChart({ percent, color, size = 56, visible }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  return (
    <svg width={size} height={size} className="lp-ring">
      <circle className="lp-ring__track" cx={size / 2} cy={size / 2} r={r} />
      <circle
        className={`lp-ring__fill ${visible ? 'is-visible' : ''}`}
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        style={{ '--ring-circumference': circ, '--ring-offset': offset }}
      />
    </svg>
  );
}

function dashboardPath(user) {
  if (!user) return '/login';
  if (user.role === 'admin') return '/home';
  return '/profile';
}

function scrollToId(id) {
  const el = document.querySelector(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 76;
  window.scrollTo({ top: y, behavior: 'smooth' });
}

const MOBILE_LABELS = ['Sign in', 'Feed', 'Map', 'Report', 'Profile'];
const AUTO_PLAY_INTERVAL = 4000;

export default function LandingPage() {
  const scrolled = useScrolled();
  const progress = useScrollProgress();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [mobilePreview, setMobilePreview] = useState(1);
  const [webTab, setWebTab] = useState(0);
  const [lightboxSrc, setLightboxSrc] = useState(null);
  const [faqSearch, setFaqSearch] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const location = useLocation();

  const [autoProgress, setAutoProgress] = useState(0);
  const autoRef = useRef(null);
  const pausedRef = useRef(false);

  const startAutoPlay = useCallback(() => {
    if (autoRef.current) clearInterval(autoRef.current);
    setAutoProgress(0);
    const tick = 50;
    let elapsed = 0;
    autoRef.current = setInterval(() => {
      if (pausedRef.current) return;
      elapsed += tick;
      setAutoProgress((elapsed / AUTO_PLAY_INTERVAL) * 100);
      if (elapsed >= AUTO_PLAY_INTERVAL) {
        setMobilePreview((prev) => (prev + 1) % MOBILE_SHOTS.length);
        elapsed = 0;
        setAutoProgress(0);
      }
    }, tick);
  }, []);

  useEffect(() => {
    startAutoPlay();
    return () => { if (autoRef.current) clearInterval(autoRef.current); };
  }, [startAutoPlay]);

  const handleMobileSelect = (i) => {
    setMobilePreview(i);
    pausedRef.current = true;
    setAutoProgress(0);
    setTimeout(() => { pausedRef.current = false; startAutoPlay(); }, 8000);
  };

  const activeMobile = MOBILE_SHOTS[mobilePreview] || MOBILE_SHOTS[1];
  const sideLeft = MOBILE_SHOTS[(mobilePreview + MOBILE_SHOTS.length - 1) % MOBILE_SHOTS.length];
  const sideRight = MOBILE_SHOTS[(mobilePreview + 1) % MOBILE_SHOTS.length];
  const mobileLabel = (i) => MOBILE_LABELS[i] || `Screen ${i + 1}`;
  const sideLeftIdx = (mobilePreview + MOBILE_SHOTS.length - 1) % MOBILE_SHOTS.length;
  const sideRightIdx = (mobilePreview + 1) % MOBILE_SHOTS.length;

  const comingSoon = import.meta.env.VITE_MOBILE_COMING_SOON !== 'false';
  const androidUrl = import.meta.env.VITE_ANDROID_DOWNLOAD_URL || '';
  const iosUrl = import.meta.env.VITE_IOS_DOWNLOAD_URL || '';

  const filteredFaq = faqSearch.trim()
    ? FAQ.filter((item) => item.q.toLowerCase().includes(faqSearch.toLowerCase()) || item.a.toLowerCase().includes(faqSearch.toLowerCase()))
    : FAQ;

  useEffect(() => {
    if (location.hash) {
      requestAnimationFrame(() => scrollToId(location.hash));
    }
  }, [location.hash]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  // Close lightbox on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setLightboxSrc(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleNav = (href) => { setMenuOpen(false); scrollToId(href); };

  const handleDownload = (platform) => {
    const url = platform === 'android' ? androidUrl : iosUrl;
    if (url && !comingSoon) { window.open(url, '_blank', 'noopener,noreferrer'); return; }
    toast.message(`${platform === 'android' ? 'Android' : 'iOS'} app coming soon`, { description: 'Use SwachhCity on the web for now — signup takes a minute.' });
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      toast.success('Thanks for subscribing!', { description: "We'll keep you posted on updates." });
      setNewsletterEmail('');
    }
  };

  const primaryHref = isAuthenticated ? dashboardPath(user) : '/signup';
  const primaryLabel = isAuthenticated ? 'Go to dashboard' : 'Get started';
  const secondaryHref = isAuthenticated ? dashboardPath(user) : '/login';

  return (
    <div className="min-h-screen bg-mainBg text-neutral-800 font-sans antialiased selection:bg-accent/20 selection:text-primary">
      <Toaster richColors position="top-center" />

      {/* Scroll progress */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-[2px] bg-transparent pointer-events-none" aria-hidden>
        <div className="h-full bg-accent origin-left transition-[width] duration-150 ease-out" style={{ width: `${progress * 100}%` }} />
      </div>

      {/* Back to top */}
      <button type="button" className={`lp-back-top ${scrolled ? 'is-visible' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">
        <ChevronUp size={20} />
      </button>

      {/* Lightbox */}
      <div className={`lp-lightbox ${lightboxSrc ? 'is-open' : ''}`} onClick={() => setLightboxSrc(null)} aria-hidden={!lightboxSrc}>
        {lightboxSrc && <img src={lightboxSrc} alt="Full-size product screenshot" onClick={(e) => e.stopPropagation()} />}
      </div>

      {/* ═══ Nav ═══ */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled || menuOpen ? 'bg-primary/90 backdrop-blur-xl shadow-[0_8px_32px_rgba(11,30,64,0.28)] border-b border-white/10' : 'bg-transparent'}`}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-[4.5rem] flex items-center justify-between gap-4">
          <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-light rounded-lg">
            <BrandMark />
          </a>
          <nav className="hidden lg:flex items-center">
            {NAV.map((item) => (
              <button key={item.href} type="button" onClick={() => handleNav(item.href)} className="lp-nav-link px-3.5 py-2 text-[13px] font-medium text-white/75 hover:text-white transition-colors">
                {item.label}
              </button>
            ))}
          </nav>
          <div className="hidden sm:flex items-center gap-1.5">
            <a href="/downloads/swachhcity.apk" download="SwachhCity.apk" className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-white/85 hover:text-white rounded-lg hover:bg-white/5 transition-colors" title="Download Android App">
              <Download size={15} /> App
            </a>
            {!isAuthenticated && (
              <Link to="/login" className="px-3.5 py-2 text-[13px] font-medium text-white/85 hover:text-white rounded-lg hover:bg-white/5 transition-colors">Log in</Link>
            )}
            <Link to={primaryHref} className="px-4 py-2.5 rounded-lg text-[13px] font-semibold bg-accent hover:bg-accent-dark text-white transition-all hover:shadow-[0_8px_24px_rgba(13,148,136,0.35)]">{primaryLabel}</Link>
          </div>
          <button type="button" className="lg:hidden p-2.5 text-white rounded-lg hover:bg-white/10 transition-colors" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen((v) => !v)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {/* Mobile drawer */}
        <div className={`lg:hidden overflow-hidden transition-all duration-300 ease-out ${menuOpen ? 'max-h-[36rem] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="border-t border-white/10 bg-primary/98 backdrop-blur-xl px-4 pb-6 pt-3">
            <div className="flex flex-col gap-0.5">
              {NAV.map((item) => (
                <button key={item.href} type="button" onClick={() => handleNav(item.href)} className="text-left px-3 py-3.5 text-sm text-white/90 hover:bg-white/10 rounded-xl transition-colors">{item.label}</button>
              ))}
              <div className="mt-4 flex flex-col gap-2.5 pt-2 border-t border-white/10">
                {!isAuthenticated && (
                  <Link to="/login" className="px-3 py-3.5 text-center text-sm font-medium text-white border border-white/20 rounded-xl hover:bg-white/5" onClick={() => setMenuOpen(false)}>Log in</Link>
                )}
                <Link to={primaryHref} className="px-3 py-3.5 text-center text-sm font-semibold bg-accent text-white rounded-xl" onClick={() => setMenuOpen(false)}>{primaryLabel}</Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ═══ Hero ═══ */}
      <section id="top" className="relative min-h-[100svh] flex items-center overflow-hidden">
        {/* Background layers */}
        <div className="absolute inset-0 lp-hero-mesh" aria-hidden />
        <div className="absolute inset-0 bg-cover bg-center opacity-[0.35]" style={{ backgroundImage: "url('/images/hero-bg.png')" }} aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1E40]/85 via-[#0B1E40]/60 to-[#0B1E40]/5" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071530]/10 via-transparent to-[#071530]/10" aria-hidden />

        {/* Subtle glow */}
        <div className="absolute right-[10%] top-[20%] h-[24rem] w-[24rem] rounded-full bg-accent/10 blur-[100px] pointer-events-none" aria-hidden />

        <div className="relative z-10 mx-auto max-w-6xl w-full px-4 sm:px-6 pt-28 pb-20 sm:pt-24 sm:pb-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: text content */}
            <div className="lg:col-span-7">
              <div className="lp-hero-item inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/15 border border-accent/25 mb-6" style={{ animationDelay: '0ms' }}>
                <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                <span className="text-[11px] font-semibold text-accent-light tracking-wide uppercase">Live in 15+ wards</span>
              </div>

              <h1 className="lp-hero-item font-display text-white text-[clamp(2.5rem,7vw,4rem)] font-bold tracking-[-0.03em] leading-[1.08] mb-5" style={{ animationDelay: '80ms' }}>
                Your city's
                <br />
                <span className="text-accent-light">cleanup engine</span>
              </h1>

              <p className="lp-hero-item max-w-lg text-[15px] sm:text-[17px] text-white/65 leading-[1.7] mb-8" style={{ animationDelay: '160ms' }}>
                Photo-backed environmental reports, live hotspot maps, and authority dashboards — connecting citizens with the teams that clean, in real time.
              </p>

              <div className="lp-hero-item flex flex-col sm:flex-row gap-3 mb-4" style={{ animationDelay: '240ms' }}>
                <Link to={isAuthenticated ? dashboardPath(user) : '/signup'} className="lp-cta-pulse group inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-accent hover:bg-accent-dark text-white font-semibold text-[15px] transition-all hover:-translate-y-0.5">
                  {isAuthenticated ? 'Open dashboard' : 'Start reporting'}
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link to={secondaryHref} className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl border border-white/20 bg-white/[0.04] hover:bg-white/[0.08] text-white/90 font-medium text-[15px] transition-all">
                  {isAuthenticated ? 'Continue to app' : 'Log in to web'}
                </Link>
              </div>
              <div className="lp-hero-item flex items-center gap-3 mb-8" style={{ animationDelay: '280ms' }}>
                <a href="/downloads/swachhcity.apk" download="SwachhCity.apk" className="inline-flex items-center gap-2 text-[13px] text-white/60 hover:text-accent-light transition-colors group">
                  <Download size={15} className="group-hover:animate-bounce" />
                  <span>Download Android App <span className="text-accent/80 font-semibold">(54 MB)</span></span>
                </a>
              </div>

              {/* Trust row */}
              <div className="lp-hero-item mt-2" style={{ animationDelay: '320ms' }}>
                <div className="inline-flex flex-wrap items-center rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md p-1 shadow-[0_8px_32px_rgba(0,0,0,0.12)]">
                  {TRUST_BADGES.map((b, i) => (
                    <React.Fragment key={b.text}>
                      <span className="inline-flex items-center gap-2 px-4 py-2 text-[13px] text-white/80 font-medium hover:text-white hover:bg-white/[0.06] rounded-xl transition-all cursor-default">
                        <b.icon className="h-[15px] w-[15px] text-accent opacity-90" /> {b.text}
                      </span>
                      {i < TRUST_BADGES.length - 1 && (
                        <div className="w-[1px] h-5 bg-white/10 mx-1 hidden sm:block" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: floating phone mockup */}
            <div className="hidden lg:block lg:col-span-5">
              <div className="lp-hero-item relative" style={{ animationDelay: '200ms' }}>
                <div className="relative mx-auto" style={{ maxWidth: '200px' }}>
                  <PhoneFrame size="lg" label="SwachhCity App" active>
                    <img src="/product/mobile-4.png" alt="SwachhCity mobile feed showing environmental reports" loading="eager" />
                  </PhoneFrame>
                </div>
                {/* Floating stat cards */}
                <div className="absolute -left-20 top-[25%] bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-white/80">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent"><CheckCircle2 size={16} /></span>
                    <div>
                      <p className="text-xs font-bold text-primary leading-none">850+</p>
                      <p className="text-[10px] text-neutral-500 mt-0.5">Issues resolved</p>
                    </div>
                  </div>
                </div>
                <div className="absolute right-0 bottom-[18%] bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)] border border-white/80">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary"><MapPin size={16} /></span>
                    <div>
                      <p className="text-xs font-bold text-primary leading-none">GPS-tagged</p>
                      <p className="text-[10px] text-neutral-500 mt-0.5">Precise location</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll hint */}
        <button type="button" onClick={() => scrollToId('#why')} className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-1.5 text-white/40 hover:text-white/70 transition-colors" aria-label="Scroll to content">
          <span className="text-[9px] uppercase tracking-[0.2em] font-medium">Explore</span>
          <span className="h-8 w-4 rounded-full border border-white/25 flex justify-center pt-1.5">
            <span className="lp-scroll-hint__dot h-1 w-1 rounded-full bg-white/70" />
          </span>
        </button>
      </section>

      {/* ═══ Problem + Counter Stats ═══ */}
      <section id="why" className="relative py-14 sm:py-20 bg-white overflow-hidden">
        <div className="absolute inset-0 lp-grid-fade pointer-events-none opacity-80" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          {/* Animated counter stats */}
          <Reveal className="mb-8">
            <div className="grid sm:grid-cols-3 gap-4 sm:gap-5">
              {STATS.map((stat, i) => {
                const counterRef = useRef(null);
                const [vis, setVis] = useState(false);
                useEffect(() => {
                  const el = counterRef.current;
                  if (!el) return;
                  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVis(true); io.disconnect(); } }, { threshold: 0.3 });
                  io.observe(el);
                  return () => io.disconnect();
                }, []);
                return (
                  <div key={stat.label} className="group relative rounded-2xl border border-neutral-200/80 bg-gradient-to-br from-white to-neutral-50/80 p-5 sm:p-6 shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all duration-300 overflow-hidden" ref={counterRef}>
                    <div className="flex items-start gap-4">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/[0.08] to-accent/[0.06] ${stat.color} group-hover:scale-110 transition-transform`}>
                        <stat.icon size={20} strokeWidth={1.75} />
                      </span>
                      <div>
                        <AnimatedCounter target={stat.value} suffix={stat.suffix} visible={vis} />
                        <p className="text-sm font-medium text-neutral-500 mt-0.5">{stat.label}</p>
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-accent via-primary to-accent/50 opacity-60 group-hover:opacity-100 transition-opacity" />
                  </div>
                );
              })}
            </div>
          </Reveal>

          <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <Reveal className="lg:col-span-6">
              <SectionLabel>Why it matters</SectionLabel>
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold text-primary leading-[1.2] tracking-tight mb-6">
                Cities struggle when waste goes unseen
              </h2>
              <div className="space-y-4 text-neutral-600 leading-[1.7] text-[15px] sm:text-base max-w-prose">
                <div className="flex gap-3">
                  <Eye size={18} className="text-accent shrink-0 mt-1" />
                  <p>Illegal dumps, blocked drains, open burning, and polluted water are reported late — or never tied to a clear handoff for action.</p>
                </div>
                <div className="flex gap-3">
                  <Navigation size={18} className="text-accent shrink-0 mt-1" />
                  <p>Citizens need a path simpler than paper trails. Authorities need geo-tagged queues, not scattered messaging apps.</p>
                </div>
                <div className="pl-4 border-l-[3px] border-accent/60 py-1">
                  <p className="text-primary/90 font-medium">Progress that stays invisible is hard to trust. SwachhCity makes reports and cleanup status visible in one place.</p>
                </div>
              </div>
            </Reveal>
            <Reveal className="lg:col-span-6" delay={100}>
              <div className="relative">
                <div className="relative aspect-[4/3] rounded-[1.5rem] overflow-hidden shadow-[0_16px_40px_rgba(15,42,89,0.14)] ring-1 ring-black/5">
                  <img src="/images/why-it-matters.png" alt="Before and after: urban street transformed from littered to clean" className="w-full h-full object-cover" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/40 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-red-500/90 text-white backdrop-blur-sm">
                      <Eye size={12} /> Before
                    </span>
                    <ArrowRight size={14} className="text-white/70" />
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-full bg-accent/90 text-white backdrop-blur-sm">
                      <CheckCircle2 size={12} /> After
                    </span>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ Solution pillars (enhanced icons) ═══ */}
      <section id="solution" className="py-14 sm:py-20 bg-mainBg border-y border-neutral-200/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="max-w-2xl mb-8 sm:mb-10">
            <SectionLabel>The platform</SectionLabel>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold text-primary tracking-tight mb-4">A shared system for environmental reports</h2>
            <p className="text-neutral-600 leading-relaxed text-[15px] sm:text-base">SwachhCity connects people who notice a problem with teams who can fix it — location-aware, photo-backed, and status-tracked end to end.</p>
          </Reveal>
          <div className="grid sm:grid-cols-3 gap-5 sm:gap-6">
            {[
              { icon: Camera, title: 'Report', body: 'Photo, GPS pin, category, and a short description — filed in minutes.', link: '#how-it-works', accent: 'bg-accent', accentLight: 'bg-accent/10 text-accent', gradient: 'from-accent to-accent/50' },
              { icon: MapPin, title: 'Monitor', body: 'City-wide maps and filters show hotspots and open work at a glance.', link: '#product', accent: 'bg-primary', accentLight: 'bg-primary/10 text-primary', gradient: 'from-primary to-primary-light' },
              { icon: CheckCircle2, title: 'Resolve', body: 'Departments assign, update progress, and mark cleanups complete.', link: '#features', accent: 'bg-emerald-500', accentLight: 'bg-emerald-500/10 text-emerald-600', gradient: 'from-emerald-500 to-emerald-400' },
            ].map(({ icon: Icon, title, body, link, accentLight, gradient }, i) => (
              <Reveal key={title} delay={i * 80}>
                <div className="group h-full relative rounded-2xl border border-neutral-200/90 bg-white p-6 sm:p-7 shadow-soft hover:shadow-medium hover:border-accent/30 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                  <span className="absolute top-4 right-5 text-[13px] font-bold text-neutral-200 group-hover:text-accent/25 transition-colors">0{i + 1}</span>
                  <div className={`w-12 h-12 rounded-xl ${accentLight} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                    <Icon size={22} strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display text-[17px] font-semibold text-primary mb-2">{title}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-4">{body}</p>
                  <button type="button" onClick={() => scrollToId(link)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:text-accent-dark transition-colors">
                    Learn more <ArrowRight size={12} />
                  </button>
                  <div className={`absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r ${gradient} opacity-50 group-hover:opacity-100 transition-opacity`} />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ How it works (enhanced timeline) ═══ */}
      <section id="how-it-works" className="py-14 sm:py-20 bg-white scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="max-w-2xl mb-8 sm:mb-10">
            <SectionLabel>Process</SectionLabel>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold text-primary tracking-tight mb-3">How SwachhCity works</h2>
            <p className="text-neutral-600 text-[15px] sm:text-base">No paperwork for simple reports. A phone number and a few taps are enough.</p>
          </Reveal>
          <div className="relative">
            {(() => {
              const lineRef = useRef(null);
              const [lineVis, setLineVis] = useState(false);
              useEffect(() => {
                const el = lineRef.current;
                if (!el) return;
                const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLineVis(true); io.disconnect(); } }, { threshold: 0.3 });
                io.observe(el);
                return () => io.disconnect();
              }, []);
              return <div ref={lineRef} className={`lp-timeline-line hidden lg:block ${lineVis ? 'is-visible' : ''}`} aria-hidden />;
            })()}
            <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0">
              {STEPS.map((step, i) => (
                <Reveal key={step.n} delay={i * 70}>
                  <li className="relative h-full flex">
                    <div className={`relative rounded-2xl border ${i % 2 === 0 ? 'bg-white border-neutral-200' : 'bg-accent/[0.03] border-accent/10'} p-6 hover:shadow-medium hover:border-primary/15 transition-all duration-300 group flex-1`}>
                      {/* Watermark step number */}
                      <span className="absolute top-3 right-4 text-[2.5rem] font-black text-primary/[0.05] leading-none select-none">{step.n}</span>
                      <span className="relative z-[1] inline-flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-light text-white shadow-[0_4px_12px_rgba(11,30,64,0.25)] ring-4 ring-white">
                        <step.icon size={22} strokeWidth={2} />
                      </span>
                      <h3 className="mt-5 font-semibold text-primary text-[15px] group-hover:text-accent transition-colors">{step.t}</h3>
                      <p className="mt-2 text-sm text-neutral-600 leading-relaxed">{step.d}</p>
                      {i === STEPS.length - 1 && (
                        <span className="absolute bottom-4 right-4 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                          <CheckCircle2 size={14} />
                        </span>
                      )}
                    </div>
                    {/* Arrow connector on desktop */}
                    {i < STEPS.length - 1 && (
                      <div className="hidden lg:flex items-center justify-center w-8 shrink-0">
                        <ChevronRight size={18} className="text-accent/40" />
                      </div>
                    )}
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ═══ Features — merged with audience CTAs ═══ */}
      <section id="features" className="relative py-12 sm:py-16 bg-primary text-white overflow-hidden scroll-mt-24">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, #2dd4bf 0%, transparent 40%), radial-gradient(circle at 80% 70%, #2dd4bf 0%, transparent 35%)' }} aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="max-w-2xl mb-6 sm:mb-8">
            <SectionLabel light>Capabilities</SectionLabel>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold tracking-tight mb-3">Built for real field use</h2>
            <p className="text-white/60 text-[15px] sm:text-base leading-relaxed">Citizen tools and authority tools in one system — designed for streets, wards, and desks.</p>
          </Reveal>
          <div className="grid md:grid-cols-2 gap-4 lg:gap-5">
            <Reveal>
              <div className="h-full rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-sm p-6 sm:p-7 hover:bg-white/[0.09] transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-accent-light"><Users size={20} /></span>
                  <h3 className="font-semibold text-lg">For citizens</h3>
                </div>
                <ul className="space-y-2.5 text-sm text-white/70 mb-5">
                  {['Photo + location reporting from web or mobile', 'Track reports from filed to cleaned', 'City hotspot map awareness', 'Status updates when authorities act', 'Simple phone-number login'].map((item) => (
                    <li key={item} className="flex gap-2.5"><CheckCircle2 size={14} className="text-accent-light shrink-0 mt-0.5" /><span className="leading-snug">{item}</span></li>
                  ))}
                </ul>
                <Link to="/signup" className="inline-flex items-center gap-2 text-sm font-semibold text-accent-light hover:text-white transition-colors">
                  Create citizen account <ArrowRight size={14} />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="h-full rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-sm p-6 sm:p-7 hover:bg-white/[0.09] transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/20 text-accent-light"><Building2 size={20} /></span>
                  <h3 className="font-semibold text-lg">For authorities</h3>
                </div>
                <ul className="space-y-2.5 text-sm text-white/70 mb-5">
                  {['Department queues and assigned worklists', 'Status and priority workflows', 'Analytics: open, in progress, resolved', 'Issue threads for field notes', 'Geographic hotspot overview'].map((item) => (
                    <li key={item} className="flex gap-2.5"><CheckCircle2 size={14} className="text-accent-light shrink-0 mt-0.5" /><span className="leading-snug">{item}</span></li>
                  ))}
                </ul>
                <Link to="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-accent-light hover:text-white transition-colors">
                  Authority login <ArrowRight size={14} />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ Product (tabbed + lightbox) ═══ */}
      <section id="product" className="relative py-14 sm:py-20 bg-mainBg scroll-mt-24 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(13,148,136,0.08), transparent 60%), radial-gradient(ellipse 40% 40% at 100% 80%, rgba(15,42,89,0.06), transparent)' }} aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="max-w-2xl mb-6 sm:mb-8">
            <SectionLabel>On the web</SectionLabel>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold text-primary tracking-tight mb-3">Your city as a live map of action</h2>
            <p className="text-neutral-600 text-[15px] sm:text-base">Real screens from SwachhCity — click any screenshot to view full size.</p>
          </Reveal>

          <Reveal className="mb-6">
            <div className="flex gap-1 bg-white rounded-xl p-1 shadow-soft border border-neutral-200/70 w-fit">
              {WEB_SHOTS.map((shot, i) => (
                <button key={shot.tab} type="button" className={`lp-product-tab ${webTab === i ? 'is-active' : ''}`} onClick={() => setWebTab(i)}>{shot.tab}</button>
              ))}
            </div>
          </Reveal>

          <Reveal delay={40}>
            <div className="lp-product-stage">
              <div className="lp-product-stage__glow" aria-hidden />
              <BrowserFrame url={`app.swachhcity.com/${WEB_SHOTS[webTab].caption.toLowerCase().replace(/\s+/g, '-')}`} title={WEB_SHOTS[webTab].caption} className="lp-product-stage__main" onClick={() => setLightboxSrc(WEB_SHOTS[webTab].src)}>
                <img src={WEB_SHOTS[webTab].src} alt={WEB_SHOTS[webTab].alt} className="w-full h-auto block" loading="lazy" />
              </BrowserFrame>
              <div className="lp-product-stage__float lp-product-stage__float--map hidden lg:block">
                <BrowserFrame url="app.swachhcity.com/map" title="Hotspots" compact onClick={() => { setWebTab(1); setLightboxSrc(WEB_SHOTS[1].src); }}>
                  <img src={WEB_SHOTS[1].src} alt={WEB_SHOTS[1].alt} className="w-full h-auto block" loading="lazy" />
                </BrowserFrame>
              </div>
              <div className="lp-product-stage__float lp-product-stage__float--queue hidden lg:block">
                <BrowserFrame url="app.swachhcity.com/assigned" title="Assigned" compact onClick={() => { setWebTab(2); setLightboxSrc(WEB_SHOTS[2].src); }}>
                  <img src={WEB_SHOTS[2].src} alt={WEB_SHOTS[2].alt} className="w-full h-auto block" loading="lazy" />
                </BrowserFrame>
              </div>
            </div>
          </Reveal>

          <div className="mt-8 sm:mt-10 grid sm:grid-cols-2 gap-5 lg:hidden">
            {WEB_SHOTS.slice(1).map((shot, i) => (
              <Reveal key={shot.src} delay={90 + i * 70}>
                <BrowserFrame url={`app.swachhcity.com/${shot.caption.toLowerCase().replace(/\s+/g, '-')}`} title={shot.caption} compact onClick={() => setLightboxSrc(shot.src)}>
                  <img src={shot.src} alt={shot.alt} className="w-full h-auto block" loading="lazy" />
                </BrowserFrame>
                <p className="mt-3 text-sm font-medium text-primary/80">{shot.caption}</p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={100} className="hidden lg:block mt-6">
            <div className="grid grid-cols-3 gap-6 max-w-4xl mx-auto text-center">
              {[{ t: 'City dashboard', d: 'KPIs, map, and live report feed' }, { t: 'Hotspots', d: 'Pins, status & category filters' }, { t: 'Assigned queue', d: 'Start work, chat, resolve' }].map((item) => (
                <div key={item.t}><p className="text-sm font-semibold text-primary">{item.t}</p><p className="text-xs text-neutral-500 mt-1">{item.d}</p></div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link to={isAuthenticated ? dashboardPath(user) : '/login'} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-light transition-colors shadow-soft">
                Open web app <ArrowRight size={15} />
              </Link>
              <span className="text-xs sm:text-sm text-neutral-400">Click any screenshot to view full size</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ Impact (compact strip) ═══ */}
      <section id="impact" className="py-8 sm:py-10 bg-white border-y border-neutral-200/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-0">
              <div className="sm:flex-1 sm:pr-6">
                <h3 className="font-display text-lg font-semibold text-primary tracking-tight">Impact you can show</h3>
                <p className="text-sm text-neutral-500 mt-0.5">Real-time dashboards make progress visible to everyone.</p>
              </div>
              <div className="flex flex-1 items-center gap-0 divide-x divide-neutral-200">
                {[
                  { value: '78%', label: 'Reports filed', sub: 'Geo-tagged submissions' },
                  { value: '92%', label: 'Resolution rate', sub: 'Within SLA' },
                  { value: '<48h', label: 'Response time', sub: 'Average first action' },
                ].map((stat) => (
                  <div key={stat.label} className="flex-1 text-center px-4 py-2">
                    <p className="text-2xl font-bold text-primary">{stat.value}</p>
                    <p className="text-xs font-semibold text-neutral-700 mt-1">{stat.label}</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">{stat.sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ Download — device gallery (auto-play) ═══ */}
      <section id="download" className="relative py-14 sm:py-20 bg-white scroll-mt-24 overflow-hidden">
        <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[55%] h-[80%] opacity-70" style={{ background: 'radial-gradient(ellipse at center, rgba(13,148,136,0.1), transparent 65%)' }} aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            <Reveal className="lg:col-span-5">
              <SectionLabel>Mobile</SectionLabel>
              <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold text-primary tracking-tight mb-4">Take SwachhCity with you</h2>
              <p className="text-neutral-600 leading-relaxed mb-8 text-[15px] sm:text-base max-w-md">Field reporting works best on mobile. The native Android app is now available for download — or use the full web experience on your phone.</p>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3">
                <a href="/downloads/swachhcity.apk" download="SwachhCity.apk" className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-accent hover:bg-accent-dark text-white text-sm font-semibold transition-all hover:-translate-y-0.5 shadow-[0_8px_24px_rgba(13,148,136,0.3)]">
                  <Smartphone size={18} /> Download for Android
                </a>
                <button type="button" onClick={() => handleDownload('ios')} className="inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl border-[1.5px] border-neutral-800 text-neutral-900 text-sm font-medium hover:bg-neutral-50 transition-all hover:-translate-y-0.5">
                  <Smartphone size={18} /> iOS <span className="text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600">Soon</span>
                </button>
                <Link to={isAuthenticated ? dashboardPath(user) : '/signup'} className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-medium transition-all hover:-translate-y-0.5">Use web on phone</Link>
              </div>
              <p className="mt-5 text-xs text-neutral-400 max-w-sm">Tap a screen below to preview · Auto-advances every 4 seconds</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {MOBILE_SHOTS.map((shot, i) => (
                  <button key={shot.src} type="button" onClick={() => handleMobileSelect(i)} className={`relative overflow-hidden px-3 py-1.5 rounded-full text-xs font-medium transition-all ${mobilePreview === i ? 'bg-primary text-white shadow-soft' : 'bg-mainBg text-neutral-600 hover:bg-neutral-200/70 border border-neutral-200'}`}>
                    {mobileLabel(i)}
                    {mobilePreview === i && <span className="lp-pill-progress" style={{ width: `${autoProgress}%` }} />}
                  </button>
                ))}
              </div>
            </Reveal>
            <Reveal delay={80} className="lg:col-span-7">
              <div className="lp-phone-stage" onMouseEnter={() => { pausedRef.current = true; }} onMouseLeave={() => { pausedRef.current = false; }}>
                <div className="lp-phone-stage__floor" aria-hidden />
                <PhoneFrame size="sm" className="lp-phone-stage__side lp-phone-stage__side--left" label={mobileLabel(sideLeftIdx)} onClick={() => handleMobileSelect(sideLeftIdx)}>
                  <img src={sideLeft.src} alt={sideLeft.alt} loading="lazy" />
                </PhoneFrame>
                <PhoneFrame size="lg" className="lp-phone-stage__hero" label={mobileLabel(mobilePreview)} showCaption active>
                  <img src={activeMobile.src} alt={activeMobile.alt} loading="eager" />
                </PhoneFrame>
                <PhoneFrame size="sm" className="lp-phone-stage__side lp-phone-stage__side--right" label={mobileLabel(sideRightIdx)} onClick={() => handleMobileSelect(sideRightIdx)}>
                  <img src={sideRight.src} alt={sideRight.alt} loading="lazy" />
                </PhoneFrame>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ═══ Team (avatars + social) ═══ */}
      <section id="team" className="py-10 sm:py-14 bg-mainBg scroll-mt-24 border-t border-neutral-200/70">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal className="max-w-2xl mb-6 sm:mb-8">
            <SectionLabel>Core Team</SectionLabel>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold text-primary tracking-tight mb-3">Built by a dedicated engineering team</h2>
            <p className="text-neutral-600 text-[15px] sm:text-base leading-relaxed">SwachhCity is engineered and delivered by a focused team of professionals.</p>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-5 lg:gap-6 mt-8">
            {[
              { ...TEAM.lead, _isLead: true },
              ...TEAM.members
            ].map((m, i) => {
              const Icon = m.icon;
              return (
                <Reveal key={m.name} delay={40 + i * 50}>
                  <div className="group h-full rounded-2xl border border-neutral-200/80 bg-white p-4 lg:p-5 shadow-sm hover:border-accent/40 hover:shadow-medium transition-all duration-300 flex items-start gap-4 text-left">
                    <span className="shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-mainBg text-neutral-500 group-hover:scale-105 group-hover:bg-primary/5 group-hover:text-primary transition-all shadow-sm">
                      <Icon size={20} strokeWidth={1.75} />
                    </span>
                    <div>
                      <p className="font-display text-base font-semibold text-primary">{m.name}</p>
                      <div className="mt-1.5 inline-flex">
                        <span className="rounded bg-accent/5 px-2 py-1 border border-accent/10 text-[9.5px] font-bold uppercase tracking-[0.08em] text-accent leading-tight">
                          {m.role}
                        </span>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ Web CTA band ═══ */}
      <section id="open-web" className="relative py-10 sm:py-14 bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(ellipse 60% 80% at 90% 50%, rgba(45,212,191,0.25), transparent)' }} aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="max-w-lg">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white mb-3 tracking-tight">Ready to report from your browser?</h2>
            <p className="text-white/60 text-sm sm:text-base leading-relaxed">Create an account in minutes. Officers can log in with their city credentials.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link to={primaryHref} className="lp-cta-pulse px-7 py-3.5 rounded-xl bg-accent hover:bg-accent-dark text-white font-semibold text-sm text-center transition-all hover:-translate-y-0.5">{primaryLabel}</Link>
            {!isAuthenticated && (
              <Link to="/login" className="px-7 py-3.5 rounded-xl border border-white/20 text-white font-medium text-sm text-center hover:bg-white/10 transition-colors">Already registered? Log in</Link>
            )}
          </div>
        </div>
      </section>

      {/* ═══ FAQ (enhanced) ═══ */}
      <section id="faq" className="py-10 sm:py-14 bg-white scroll-mt-24">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <Reveal className="text-center mb-6 sm:mb-8">
            <SectionLabel>FAQ</SectionLabel>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.35rem)] font-semibold text-primary tracking-tight">Questions, answered</h2>
          </Reveal>
          <Reveal delay={20} className="mb-6">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input type="text" className="lp-faq-search" placeholder="Search questions..." value={faqSearch} onChange={(e) => setFaqSearch(e.target.value)} />
            </div>
          </Reveal>
          <Reveal delay={40}>
            <div className="rounded-2xl border border-neutral-200 overflow-hidden shadow-soft divide-y divide-neutral-100">
              {filteredFaq.map((item) => {
                const origIdx = FAQ.indexOf(item);
                const open = openFaq === origIdx;
                return (
                  <div key={item.q} className={`bg-white transition-colors ${open ? 'lp-faq-active' : ''}`}>
                    <button type="button" className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-5 text-left hover:bg-mainBg/80 transition-colors" onClick={() => setOpenFaq(open ? -1 : origIdx)} aria-expanded={open}>
                      <div className="flex items-center gap-3">
                        <span className="lp-faq-num">{String(origIdx + 1).padStart(2, '0')}</span>
                        <span className="font-medium text-sm sm:text-[15px] text-primary leading-snug">{item.q}</span>
                      </div>
                      <span className={`shrink-0 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-400 transition-all ${open ? 'bg-primary border-primary text-white rotate-180' : ''}`}>
                        <ChevronDown size={16} />
                      </span>
                    </button>
                    <div className={`grid transition-all duration-300 ease-out ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden">
                        <div className="px-5 sm:px-6 pb-5 pl-[4.25rem] text-sm text-neutral-600 leading-relaxed">{item.a}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {filteredFaq.length === 0 && <div className="px-6 py-8 text-center text-sm text-neutral-400">No questions match your search.</div>}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ═══ Footer (enhanced) ═══ */}
      <footer className="bg-[#091628] text-white pt-16 pb-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 mb-10">
            <div>
              <BrandMark className="mb-4 text-white" />
              <p className="text-sm text-white/50 leading-relaxed max-w-xs mb-3">Environmental reports that authorities can act on — for cleaner streets and wards.</p>
              <form onSubmit={handleNewsletter} className="lp-newsletter">
                <input type="email" className="lp-newsletter__input" placeholder="Your email" value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)} required />
                <button type="submit" className="lp-newsletter__btn">Subscribe</button>
              </form>
              <p className="text-xs text-white/30 mt-2">Stay updated on launches & features</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35 mb-4">Product</p>
              <ul className="space-y-2.5 text-sm text-white/65">
                {NAV.map((item) => (
                  <li key={item.href}><button type="button" onClick={() => handleNav(item.href)} className="hover:text-white transition-colors">{item.label}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35 mb-4">Access</p>
              <ul className="space-y-2.5 text-sm text-white/65">
                <li><Link to="/login" className="hover:text-white transition-colors">Log in</Link></li>
                <li><Link to="/signup" className="hover:text-white transition-colors">Sign up</Link></li>
                {isAuthenticated && <li><Link to={dashboardPath(user)} className="hover:text-white transition-colors">Dashboard</Link></li>}
                <li><a href="/downloads/swachhcity.apk" download="SwachhCity.apk" className="inline-flex items-center gap-1.5 hover:text-accent-light transition-colors"><Download size={14} /> Android App</a></li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35 mb-4">Connect</p>
              <p className="text-sm text-white/55 leading-relaxed mb-5">Engineered for cleaner cities and healthier communities worldwide.</p>
              <div className="flex gap-2.5">
                {[{ icon: Github, label: 'GitHub' }, { icon: Linkedin, label: 'LinkedIn' }, { icon: Twitter, label: 'Twitter' }, { icon: Mail, label: 'Email' }].map(({ icon: SIcon, label }) => (
                  <span key={label} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/60 hover:text-white hover:bg-white/15 transition-all cursor-pointer hover:scale-105" title={label}><SIcon size={16} /></span>
                ))}
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
            <span>© {new Date().getFullYear()} SwachhCity. All rights reserved.</span>
            <div className="flex items-center gap-3">
               <span>Web platform</span>
               <span className="w-1 h-1 rounded-full bg-white/20"></span>
               <a href="/downloads/swachhcity.apk" download="SwachhCity.apk" className="hover:text-accent-light transition-colors">Android app available</a>
               <span className="w-1 h-1 rounded-full bg-white/20"></span>
               <span>iOS coming soon</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
