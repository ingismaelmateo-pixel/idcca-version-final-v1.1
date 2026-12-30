"use client";

import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Eye,
  EyeOff,
  Lock,
  User,
  UserPlus,
  LogIn,
  Globe,
  ChevronDown,
  ChevronRight,
  CalendarDays,
  BookOpen,
  Play,
  Headphones,
  ShieldCheck,
  X,
  CheckCircle2,
  AlertCircle,
  Mail,
  Send,
  KeyRound,
  ArrowRight,
  ExternalLink,
  Clock,
  MapPin,
} from "lucide-react";

type Lang = "es" | "en";
type AuthTab = "login" | "register";
type InfoModalType = "events" | "resources" | "sermons" | "support" | "security" | "forgot" | "google" | null;

const REMEMBER_KEY = "idcca_remembered_user";

const copy = {
  es: {
    churchLine1: "Iglesia de Dios Comunitaria",
    churchLine2: "Centro de Adoración",
    churchFull: "Iglesia de Dios Comunitaria Centro de Adoración",
    mottoLine1: "Adorando a Dios,",
    mottoLine2: "Construyendo Familias",
    mottoLine3: "en Su Amor",
    verse:
      "“Porque yo sé los planes que tengo para ustedes, dice el Señor, planes de paz y no de mal, para darles un futuro y una esperanza.”",
    verseRef: "Jeremías 29:11",
    tabLogin: "Iniciar Sesión",
    tabRegister: "Registrarse",
    userLabel: "Usuario o Correo Electrónico",
    userPlaceholder: "ej. pastor@idcca.org",
    passLabel: "Contraseña",
    passPlaceholder: "Ingresa tu contraseña",
    remember: "Recordarme",
    forgotLink: "¿Olvidaste tu contraseña?",
    submitLogin: "Iniciar Sesión",
    loggingIn: "Ingresando...",
    orText: "O también puedes",
    googleBtn: "Continuar con Google",
    noAccount: "¿Aún no tienes una cuenta?",
    registerHere: "Regístrate aquí",
    hasAccount: "¿Ya tienes una cuenta?",
    loginHere: "Inicia sesión aquí",
    fullNameLabel: "Nombre Completo",
    fullNamePlaceholder: "ej. Juan Pérez",
    usernameLabel: "Usuario",
    usernamePlaceholder: "ej. juan.perez",
    emailLabel: "Correo Electrónico",
    emailPlaceholder: "ej. correo@idcca.org",
    confirmPassLabel: "Confirmar Contraseña",
    confirmPassPlaceholder: "Repite tu contraseña",
    submitRegister: "Crear Cuenta",
    registering: "Creando cuenta...",
    footerSystem: "Sistema de Gestión Eclesiástica v2.0",
    quickEvents: "Eventos",
    quickResources: "Recursos",
    quickSermons: "Predicaciones",
    quickSupport: "Soporte",
    trustBadge: "Seguro y Confiable",
    passwordMismatch: "Las contraseñas no coinciden.",
    loginSuccess: "Sesión iniciada correctamente.",
    registerSuccess: "Cuenta creada exitosamente.",
    forgotTitle: "Recuperar Contraseña",
    forgotDesc:
      "Ingresa tu correo electrónico registrado y te enviaremos los pasos para restablecer tu acceso.",
    forgotBtn: "Enviar Instrucciones",
    forgotSending: "Enviando...",
    googleTitle: "Acceso con Google",
    supportTitle: "Centro de Soporte IDCCA",
    supportDesc:
      "¿Necesitas ayuda para ingresar al sistema o activar tu cuenta? Escríbenos y nuestro equipo administrativo te asistirá.",
    supportSend: "Enviar Solicitud",
    supportSent: "Solicitud registrada. El equipo de soporte de IDCCA se pondrá en contacto contigo.",
    securityTitle: "Plataforma Segura y Confiable",
    securityDesc:
      "La información pastoral, financiera y de membresía de IDCCA está protegida bajo estándares modernos de seguridad.",
  },
  en: {
    churchLine1: "Church of God Community",
    churchLine2: "Worship Center",
    churchFull: "Iglesia de Dios Comunitaria Centro de Adoración",
    mottoLine1: "Worshiping God,",
    mottoLine2: "Building Families",
    mottoLine3: "in His Love",
    verse:
      "“For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.”",
    verseRef: "Jeremiah 29:11",
    tabLogin: "Sign In",
    tabRegister: "Sign Up",
    userLabel: "Username or Email Address",
    userPlaceholder: "e.g. pastor@idcca.org",
    passLabel: "Password",
    passPlaceholder: "Enter your password",
    remember: "Remember me",
    forgotLink: "Forgot your password?",
    submitLogin: "Sign In",
    loggingIn: "Signing in...",
    orText: "Or continue with",
    googleBtn: "Continue with Google",
    noAccount: "Don't have an account yet?",
    registerHere: "Sign up here",
    hasAccount: "Already have an account?",
    loginHere: "Sign in here",
    fullNameLabel: "Full Name",
    fullNamePlaceholder: "e.g. John Doe",
    usernameLabel: "Username",
    usernamePlaceholder: "e.g. john.doe",
    emailLabel: "Email Address",
    emailPlaceholder: "e.g. email@idcca.org",
    confirmPassLabel: "Confirm Password",
    confirmPassPlaceholder: "Repeat your password",
    submitRegister: "Create Account",
    registering: "Creating account...",
    footerSystem: "Church Management System v2.0",
    quickEvents: "Events",
    quickResources: "Resources",
    quickSermons: "Sermons",
    quickSupport: "Support",
    trustBadge: "Safe & Trusted",
    passwordMismatch: "Passwords do not match.",
    loginSuccess: "Signed in successfully.",
    registerSuccess: "Account created successfully.",
    forgotTitle: "Password Recovery",
    forgotDesc:
      "Enter your registered email address and we will send you instructions to reset your credentials.",
    forgotBtn: "Send Instructions",
    forgotSending: "Sending...",
    googleTitle: "Sign in with Google",
    supportTitle: "IDCCA Support Center",
    supportDesc:
      "Need help signing in or activating your account? Send us a message and our administrative team will assist you.",
    supportSend: "Send Request",
    supportSent: "Request submitted. The IDCCA support team will get in touch with you shortly.",
    securityTitle: "Safe & Trusted Platform",
    securityDesc:
      "IDCCA pastoral, financial, and membership records are protected with modern security standards.",
  },
} as const;

function IdccaBibleLogo({ className = "w-44 h-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Logo IDCCA"
    >
      <defs>
        <linearGradient id="idccaGold" x1="0" y1="0" x2="220" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5d98a" />
          <stop offset="50%" stopColor="#d9aa43" />
          <stop offset="100%" stopColor="#b88422" />
        </linearGradient>
      </defs>
      {/* Top golden arch wing sweeping over the left side */}
      <path
        d="M112 8C72 18 46 47 36 86C52 54 74 30 112 18C149 30 172 54 186 86C175 47 151 18 112 8Z"
        fill="url(#idccaGold)"
        opacity="0.92"
      />
      {/* Left open Bible pages */}
      <path
        d="M95 92C72 80 48 80 28 88C34 72 40 58 48 48C66 54 83 68 95 92Z"
        fill="none"
        stroke="url(#idccaGold)"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M100 100C73 91 46 92 22 103C25 99 28 96 31 94C54 88 77 90 100 100Z"
        fill="url(#idccaGold)"
      />
      {/* Right open Bible pages */}
      <path
        d="M125 92C148 80 172 80 192 88C186 72 180 58 172 48C154 54 137 68 125 92Z"
        fill="none"
        stroke="url(#idccaGold)"
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      <path
        d="M120 100C147 91 174 92 198 103C195 99 192 96 189 94C166 88 143 90 120 100Z"
        fill="url(#idccaGold)"
      />
      {/* Subtle inner golden page creases */}
      <path d="M56 64C70 67 82 75 91 88" stroke="url(#idccaGold)" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
      <path d="M164 64C150 67 138 75 129 88" stroke="url(#idccaGold)" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
      {/* Bold white central cross */}
      <path
        d="M105.5 22H114.5V43H131V51.5H114.5V106H105.5V51.5H89V43H105.5V22Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function ChurchBadgeIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-11 h-11">
      {/* Steeple cross */}
      <rect x="30.5" y="7" width="3" height="12" rx="1" fill="#FFFFFF" />
      <rect x="27" y="10.5" width="10" height="3" rx="1" fill="#FFFFFF" />
      {/* Main steeple triangle */}
      <path d="M21 28L32 16L43 28H21Z" fill="#FFFFFF" />
      {/* Center body */}
      <path d="M21 28H43V53H21V28Z" fill="#FFFFFF" />
      {/* Side wings */}
      <path d="M11 38L21 31V53H11V38Z" fill="#FFFFFF" opacity="0.95" />
      <path d="M53 38L43 31V53H53V38Z" fill="#FFFFFF" opacity="0.95" />
      {/* Steeple window */}
      <circle cx="32" cy="25" r="2.2" fill="#0d5ef0" />
      {/* Side arched windows */}
      <path d="M14.5 41.5C14.5 40 16.5 40 16.5 41.5V45H14.5V41.5Z" fill="#0d5ef0" />
      <path d="M47.5 41.5C47.5 40 49.5 40 49.5 41.5V45H47.5V41.5Z" fill="#0d5ef0" />
      {/* Center arched door */}
      <path d="M27.5 53V43.5C27.5 40.5 36.5 40.5 36.5 43.5V53H27.5Z" fill="#0d5ef0" />
      {/* Upper center window */}
      <path d="M30 35C30 33.2 34 33.2 34 35V38.5H30V35Z" fill="#0d5ef0" />
      {/* Ground base line */}
      <rect x="8" y="52" width="48" height="2.8" rx="1.4" fill="#FFFFFF" />
    </svg>
  );
}

function SmallCrossIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 20" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6.5 0H9.5V5.5H15V8.5H9.5V20H6.5V8.5H1V5.5H6.5V0Z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const { user, loading: authLoading, login, register, refreshSession } = useAuth();

  const [lang, setLang] = useState<Lang>("es");
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<AuthTab>("login");
  const [bgFailed, setBgFailed] = useState(false);

  // Login form state
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Register form state
  const [fullName, setFullName] = useState("");
  const [regUsername, setRegUsername] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Feedback states
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [dbError, setDbError] = useState("");

  // Modals
  const [activeModal, setActiveModal] = useState<InfoModalType>(null);
  const [googleMessage, setGoogleMessage] = useState("");
  const [googleRedirectUri, setGoogleRedirectUri] = useState("");
  const [copiedCallback, setCopiedCallback] = useState(false);
  const oauthPopupRef = useRef<Window | null>(null);
  const oauthPollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Forgot password modal state
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotFeedback, setForgotFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Support modal state
  const [supportName, setSupportName] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [supportMsg, setSupportMsg] = useState("");
  const [supportSent, setSupportSent] = useState(false);

  const t = copy[lang];

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(REMEMBER_KEY);
        if (saved) {
          setIdentifier(saved);
          setRememberMe(true);
        }
      } catch {
        // ignore storage access errors
      }
    });

    fetch("/api/auth/status", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.databaseConfigured === false) {
          setDbError(
            "La base de datos Neon (DATABASE_URL) no está configurada en Settings > Secrets."
          );
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      window.location.replace("/dashboard");
    }
  }, [authLoading, user]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveModal(null);
        setLangMenuOpen(false);
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    const clearPoll = () => {
      if (oauthPollRef.current) {
        clearInterval(oauthPollRef.current);
        oauthPollRef.current = null;
      }
    };

    const handleOAuthMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (oauthPopupRef.current && event.source !== oauthPopupRef.current) return;

      const data = event.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "OAUTH_AUTH_SUCCESS") {
        clearPoll();
        oauthPopupRef.current = null;
        setGoogleLoading(false);
        const signedInUser = await refreshSession();
        if (signedInUser) {
          setSuccess(t.loginSuccess);
          window.location.assign("/dashboard");
        } else {
          setError(
            lang === "es"
              ? "Se completó el acceso con Google, pero el navegador no guardó la sesión. Verifica permitir cookies de terceros."
              : "Google sign-in completed, but the session cookie could not be saved. Please allow third-party cookies."
          );
        }
      } else if (data.type === "OAUTH_AUTH_ERROR") {
        clearPoll();
        oauthPopupRef.current = null;
        setGoogleLoading(false);
        setError(
          typeof data.message === "string" && data.message
            ? data.message
            : lang === "es"
              ? "No se pudo completar el inicio de sesión con Google."
              : "Could not complete Google sign-in."
        );
      }
    };

    window.addEventListener("message", handleOAuthMessage);
    return () => {
      window.removeEventListener("message", handleOAuthMessage);
      clearPoll();
    };
  }, [lang, refreshSession, t.loginSuccess]);

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setError("");
    setSuccess("");
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (rememberMe) {
        try {
          localStorage.setItem(REMEMBER_KEY, identifier.trim());
        } catch {
          // ignore
        }
      } else {
        try {
          localStorage.removeItem(REMEMBER_KEY);
        } catch {
          // ignore
        }
      }

      await login(identifier.trim(), password, rememberMe);
      setSuccess(t.loginSuccess);
      window.location.assign("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al iniciar sesión";
      setError(msg);
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (regPassword !== regConfirmPassword) {
      setError(t.passwordMismatch);
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        username: regUsername.trim(),
        email: regEmail.trim(),
        password: regPassword,
      });
      setSuccess(t.registerSuccess);
      window.location.assign("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error al crear la cuenta";
      setError(msg);
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setSuccess("");
    setGoogleLoading(true);
    try {
      const res = await fetch("/api/auth/google", { credentials: "include" });
      const data = await res.json();
      if (res.ok && data?.url) {
        const popup = window.open(
          data.url,
          "idcca_google_oauth",
          "width=600,height=700,menubar=no,toolbar=no,status=no"
        );

        if (!popup) {
          setGoogleLoading(false);
          setError(
            lang === "es"
              ? "Tu navegador bloqueó la ventana emergente de Google. Permite las ventanas emergentes e intenta nuevamente."
              : "Your browser blocked the Google sign-in popup. Please allow popups and try again."
          );
          return;
        }

        oauthPopupRef.current = popup;
        if (oauthPollRef.current) clearInterval(oauthPollRef.current);
        oauthPollRef.current = setInterval(async () => {
          if (popup.closed) {
            if (oauthPollRef.current) {
              clearInterval(oauthPollRef.current);
              oauthPollRef.current = null;
            }
            oauthPopupRef.current = null;
            const signedInUser = await refreshSession();
            setGoogleLoading(false);
            if (signedInUser) {
              setSuccess(t.loginSuccess);
              window.location.assign("/dashboard");
            }
          }
        }, 600);
        return;
      }

      setGoogleRedirectUri(
        data?.redirectUri || `${window.location.origin}/api/auth/google/callback`
      );
      setGoogleMessage(
        data?.error ||
          "El acceso con Google requiere configurar GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en Settings > Secrets."
      );
      setActiveModal("google");
      setGoogleLoading(false);
    } catch {
      setGoogleRedirectUri(`${window.location.origin}/api/auth/google/callback`);
      setGoogleMessage(
        "No fue posible conectar con el servicio de autenticación de Google en este momento."
      );
      setActiveModal("google");
      setGoogleLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotFeedback(null);
    setForgotLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setForgotFeedback({ type: "success", text: data.message });
      } else {
        setForgotFeedback({ type: "error", text: data.error || "Error al procesar la solicitud" });
      }
    } catch {
      setForgotFeedback({ type: "error", text: "Error de conexión con el servidor" });
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportName.trim() || !supportEmail.trim() || !supportMsg.trim()) return;
    setSupportSent(true);
  };

  const quickAccessItems: Array<{
    key: "events" | "resources" | "sermons" | "support";
    label: string;
    icon: React.ReactNode;
  }> = [
    { key: "events", label: t.quickEvents, icon: <CalendarDays className="w-5 h-5" /> },
    { key: "resources", label: t.quickResources, icon: <BookOpen className="w-5 h-5" /> },
    { key: "sermons", label: t.quickSermons, icon: <Play className="w-5 h-5 fill-current ml-0.5" /> },
    { key: "support", label: t.quickSupport, icon: <Headphones className="w-5 h-5" /> },
  ];

  return (
    <div
      className="font-['Plus_Jakarta_Sans',sans-serif] relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between select-none sm:select-auto"
      style={{
        background:
          "linear-gradient(125deg, #061c4d 0%, #0d3276 42%, #294e85 68%, #d49649 100%)",
      }}
    >
      {/* Full-bleed biblical sunrise background image */}
      {!bgFailed && (
        <img
          src="/images/idcca-login-bg.jpg"
          alt="Cruz iluminada al amanecer con Biblia abierta y congregación adorando"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="fixed inset-0 w-full h-full object-cover object-center pointer-events-none z-0"
        />
      )}

      {/* Subtle contrast scrim for legibility on narrow screens */}
      <div
        className="fixed inset-0 pointer-events-none z-0 lg:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,24,62,0.58) 0%, rgba(8,28,68,0.42) 50%, rgba(6,20,48,0.72) 100%)",
        }}
      />

      {/* Top-right Language Selector */}
      <div ref={langRef} className="fixed top-5 right-6 z-30">
        <button
          type="button"
          onClick={() => setLangMenuOpen((prev) => !prev)}
          aria-expanded={langMenuOpen}
          aria-haspopup="listbox"
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#102956]/70 hover:bg-[#102956]/85 backdrop-blur-md border border-white/25 text-white text-xs font-semibold shadow-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <Globe className="w-4 h-4 text-white/95" />
          <span className="tracking-wide uppercase">{lang}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-white/80 transition-transform duration-150 ${
              langMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {langMenuOpen && (
          <div
            role="listbox"
            className="absolute right-0 mt-2 w-36 rounded-2xl bg-[#0e244c]/92 backdrop-blur-xl border border-white/20 shadow-2xl overflow-hidden py-1"
          >
            <button
              type="button"
              role="option"
              aria-selected={lang === "es"}
              onClick={() => {
                setLang("es");
                setLangMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                lang === "es"
                  ? "bg-blue-500/35 text-white"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span>Español (ES)</span>
              {lang === "es" && <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />}
            </button>
            <button
              type="button"
              role="option"
              aria-selected={lang === "en"}
              onClick={() => {
                setLang("en");
                setLangMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                lang === "en"
                  ? "bg-blue-500/35 text-white"
                  : "text-white/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <span>English (EN)</span>
              {lang === "en" && <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />}
            </button>
          </div>
        )}
      </div>

      {/* Main 3-Column Layout */}
      <div className="relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-14 lg:py-8 flex flex-col lg:grid lg:grid-cols-[1fr_440px_1fr] xl:grid-cols-[1fr_460px_1fr] items-center gap-8 lg:gap-6">
        {/* LEFT COLUMN — Institutional Brand Identity */}
        <section className="flex flex-col items-center text-center lg:pr-4 xl:pr-8 lg:-mt-16">
          <IdccaBibleLogo className="w-40 sm:w-44 xl:w-48 h-auto drop-shadow-[0_6px_22px_rgba(0,0,0,0.45)]" />

          <h1 className="text-[46px] sm:text-[54px] xl:text-[62px] font-extrabold tracking-[0.03em] leading-[1.02] text-white mt-1 drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
            IDCCA
          </h1>

          <p className="text-base sm:text-[18px] xl:text-[19px] font-semibold text-white/95 leading-snug mt-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] max-w-[290px]">
            {t.churchLine1}
            <br />
            {t.churchLine2}
          </p>

          <p
            className="font-['Dancing_Script',cursive] text-[32px] sm:text-[36px] xl:text-[42px] font-bold text-white leading-[1.15] mt-7 drop-shadow-[0_4px_16px_rgba(0,0,0,0.55)]"
          >
            {t.mottoLine1}
            <br />
            {t.mottoLine2}
            <br />
            {t.mottoLine3}
          </p>

          {/* Golden curved brush underline */}
          <svg
            viewBox="0 0 280 20"
            fill="none"
            className="w-56 sm:w-64 xl:w-72 h-auto mt-1.5 drop-shadow-[0_2px_8px_rgba(217,170,67,0.5)]"
            aria-hidden="true"
          >
            <path
              d="M8 15C78 4 176 2 272 9C192 7 92 10 8 15Z"
              fill="#e4b84b"
            />
          </svg>
        </section>

        {/* CENTER COLUMN — Frosted Glass Login / Register Card */}
        <section
          className="w-full max-w-[440px] rounded-[28px] px-6 sm:px-8 py-7 text-white transition-all"
          style={{
            background:
              "linear-gradient(165deg, rgba(162, 189, 228, 0.42) 0%, rgba(56, 86, 138, 0.48) 52%, rgba(28, 52, 98, 0.62) 100%)",
            backdropFilter: "blur(22px)",
            WebkitBackdropFilter: "blur(22px)",
            border: "1.5px solid rgba(255, 255, 255, 0.42)",
            boxShadow:
              "0 24px 64px rgba(5, 16, 42, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.5)",
          }}
        >
          {/* Card Header */}
          <div className="flex flex-col items-center text-center">
            <div
              className="w-[70px] h-[70px] rounded-[20px] flex items-center justify-center shadow-[0_8px_24px_rgba(12,110,255,0.55),inset_0_1px_1px_rgba(255,255,255,0.5)]"
              style={{
                background:
                  "linear-gradient(180deg, #19a6ff 0%, #0a6ff5 52%, #0644c2 100%)",
              }}
            >
              <ChurchBadgeIcon />
            </div>

            <h2 className="text-[32px] font-extrabold tracking-wide leading-tight text-white mt-3 drop-shadow">
              IDCCA
            </h2>

            <p className="text-[13px] font-medium text-white/90 mt-0.5 leading-snug">
              {t.churchFull}
            </p>

            {/* Golden divider with centered white cross */}
            <div className="w-full flex items-center justify-center gap-3 mt-3 mb-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#e8c56b]/80 to-[#e8c56b]" />
              <SmallCrossIcon className="w-3 h-4 text-white drop-shadow" />
              <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#e8c56b]/80 to-[#e8c56b]" />
            </div>
          </div>

          {/* Segmented Pill Toggle */}
          <div
            role="tablist"
            aria-label="Modo de acceso"
            className="grid grid-cols-2 p-1 rounded-full bg-[#dce6f7]/88 shadow-inner mb-5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "login"}
              onClick={() => switchTab("login")}
              className={`h-10 rounded-full text-[13.5px] font-bold flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                activeTab === "login"
                  ? "text-white shadow-[0_4px_14px_rgba(9,82,212,0.5)]"
                  : "text-[#0e2246] hover:text-[#0b52d4]"
              }`}
              style={
                activeTab === "login"
                  ? {
                      background: "linear-gradient(180deg, #2b86ff 0%, #0952d4 100%)",
                    }
                  : undefined
              }
            >
              <User className="w-4 h-4 shrink-0" />
              <span>{t.tabLogin}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "register"}
              onClick={() => switchTab("register")}
              className={`h-10 rounded-full text-[13.5px] font-bold flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                activeTab === "register"
                  ? "text-white shadow-[0_4px_14px_rgba(9,82,212,0.5)]"
                  : "text-[#0e2246] hover:text-[#0b52d4]"
              }`}
              style={
                activeTab === "register"
                  ? {
                      background: "linear-gradient(180deg, #2b86ff 0%, #0952d4 100%)",
                    }
                  : undefined
              }
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>{t.tabRegister}</span>
            </button>
          </div>

          {/* Feedback Banner */}
          {(error || dbError) && (
            <div
              role="alert"
              className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-950/60 border border-red-300/45 text-red-50 text-xs font-medium flex items-start gap-2 backdrop-blur-md"
            >
              <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
              <span>{error || dbError}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-4 px-3.5 py-2.5 rounded-xl bg-emerald-950/60 border border-emerald-300/45 text-emerald-50 text-xs font-medium flex items-start gap-2 backdrop-blur-md"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {activeTab === "login" ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Username / Email */}
              <div className="space-y-1.5">
                <label
                  htmlFor="login-identifier"
                  className="flex items-center gap-2 text-[13px] font-semibold text-white drop-shadow-sm"
                >
                  <User className="w-4 h-4 text-white/95" />
                  <span>{t.userLabel}</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-white/85 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-identifier"
                    type="text"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t.userPlaceholder}
                    required
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/18 border border-white/45 text-white text-sm placeholder:text-white/75 focus:outline-none focus:bg-white/26 focus:border-white/80 focus:ring-2 focus:ring-[#38a1ff]/50 transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="flex items-center gap-2 text-[13px] font-semibold text-white drop-shadow-sm"
                >
                  <Lock className="w-4 h-4 text-white/95" />
                  <span>{t.passLabel}</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-white/85 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.passPlaceholder}
                    required
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-white/18 border border-white/45 text-white text-sm placeholder:text-white/75 focus:outline-none focus:bg-white/26 focus:border-white/80 focus:ring-2 focus:ring-[#38a1ff]/50 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-white/85 hover:text-white transition-colors cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember me & Forgot Password */}
              <div className="flex items-center justify-between gap-2 pt-0.5 text-[13px]">
                <label className="flex items-center gap-2 cursor-pointer text-white/95 font-medium select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="sr-only"
                  />
                  <span
                    className={`w-[18px] h-[18px] rounded-[5px] flex items-center justify-center border transition-all ${
                      rememberMe
                        ? "bg-[#1268f5] border-[#6cb1ff] shadow-sm"
                        : "bg-white/15 border-white/50"
                    }`}
                  >
                    {rememberMe && (
                      <svg viewBox="0 0 12 10" className="w-3 h-3 text-white" fill="none">
                        <path
                          d="M1 5L4.5 8.5L11 1.5"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                  <span>{t.remember}</span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setForgotFeedback(null);
                    setForgotEmail(identifier.includes("@") ? identifier : "");
                    setActiveModal("forgot");
                  }}
                  className="text-white/95 hover:text-amber-200 underline underline-offset-4 font-medium transition-colors cursor-pointer text-right"
                >
                  {t.forgotLink}
                </button>
              </div>

              {/* Primary Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 mt-1 rounded-full text-white font-bold text-[15px] flex items-center justify-center gap-2 border border-[#74c2ff]/65 shadow-[0_8px_24px_rgba(7,113,245,0.45)] hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                style={{
                  background:
                    "linear-gradient(180deg, #1b9bff 0%, #0770f5 55%, #0550ce 100%)",
                }}
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/35 border-t-white rounded-full animate-spin" />
                    <span>{t.loggingIn}</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-[18px] h-[18px]" />
                    <span>{t.submitLogin}</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* REGISTER FORM */
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="reg-fullname"
                  className="flex items-center gap-1.5 text-xs font-semibold text-white"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{t.fullNameLabel}</span>
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.fullNamePlaceholder}
                  required
                  className="w-full h-10 px-3.5 rounded-xl bg-white/18 border border-white/45 text-white text-sm placeholder:text-white/75 focus:outline-none focus:bg-white/26 focus:border-white/80 focus:ring-2 focus:ring-[#38a1ff]/50 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="reg-username" className="text-xs font-semibold text-white block">
                    {t.usernameLabel}
                  </label>
                  <input
                    id="reg-username"
                    type="text"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder={t.usernamePlaceholder}
                    required
                    className="w-full h-10 px-3.5 rounded-xl bg-white/18 border border-white/45 text-white text-sm placeholder:text-white/75 focus:outline-none focus:bg-white/26 focus:border-white/80 focus:ring-2 focus:ring-[#38a1ff]/50 transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="reg-email" className="text-xs font-semibold text-white block">
                    {t.emailLabel}
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    required
                    className="w-full h-10 px-3.5 rounded-xl bg-white/18 border border-white/45 text-white text-sm placeholder:text-white/75 focus:outline-none focus:bg-white/26 focus:border-white/80 focus:ring-2 focus:ring-[#38a1ff]/50 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="reg-pass" className="text-xs font-semibold text-white block">
                    {t.passLabel}
                  </label>
                  <div className="relative">
                    <input
                      id="reg-pass"
                      type={showRegPassword ? "text" : "password"}
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••"
                      minLength={6}
                      required
                      className="w-full h-10 pl-3.5 pr-9 rounded-xl bg-white/18 border border-white/45 text-white text-sm placeholder:text-white/75 focus:outline-none focus:bg-white/26 focus:border-white/80 focus:ring-2 focus:ring-[#38a1ff]/50 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword((prev) => !prev)}
                      aria-label={showRegPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-white/85 hover:text-white cursor-pointer"
                    >
                      {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <label htmlFor="reg-confirm" className="text-xs font-semibold text-white block">
                    {t.confirmPassLabel}
                  </label>
                  <input
                    id="reg-confirm"
                    type={showRegPassword ? "text" : "password"}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="••••••"
                    minLength={6}
                    required
                    className="w-full h-10 px-3.5 rounded-xl bg-white/18 border border-white/45 text-white text-sm placeholder:text-white/75 focus:outline-none focus:bg-white/26 focus:border-white/80 focus:ring-2 focus:ring-[#38a1ff]/50 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 mt-1 rounded-full text-white font-bold text-[15px] flex items-center justify-center gap-2 border border-[#74c2ff]/65 shadow-[0_8px_24px_rgba(7,113,245,0.45)] hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-70 cursor-pointer"
                style={{
                  background:
                    "linear-gradient(180deg, #1b9bff 0%, #0770f5 55%, #0550ce 100%)",
                }}
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/35 border-t-white rounded-full animate-spin" />
                    <span>{t.registering}</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-[18px] h-[18px]" />
                    <span>{t.submitRegister}</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="h-px flex-1 bg-white/30" />
            <span className="text-xs text-white/95 font-medium whitespace-nowrap">
              {t.orText}
            </span>
            <div className="h-px flex-1 bg-white/30" />
          </div>

          {/* Google Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={googleLoading}
            className="w-full h-11 rounded-full bg-white hover:bg-slate-50 text-[#1f2937] font-semibold text-[14.5px] flex items-center justify-center gap-2.5 shadow-[0_6px_18px_rgba(0,0,0,0.22)] active:scale-[0.99] transition-all disabled:opacity-75 cursor-pointer"
          >
            {googleLoading ? (
              <span className="w-4 h-4 border-2 border-slate-300 border-t-blue-600 rounded-full animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            <span>{t.googleBtn}</span>
          </button>

          {/* Bottom Tab Prompt */}
          <div className="text-center mt-5 text-[13px] text-white/92">
            {activeTab === "login" ? (
              <>
                <span>{t.noAccount} </span>
                <button
                  type="button"
                  onClick={() => switchTab("register")}
                  className="inline-flex items-center gap-0.5 text-[#f4cf5d] hover:text-[#ffe082] font-bold underline underline-offset-4 cursor-pointer transition-colors"
                >
                  <span>{t.registerHere}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <span>{t.hasAccount} </span>
                <button
                  type="button"
                  onClick={() => switchTab("login")}
                  className="inline-flex items-center gap-0.5 text-[#f4cf5d] hover:text-[#ffe082] font-bold underline underline-offset-4 cursor-pointer transition-colors"
                >
                  <span>{t.loginHere}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* System Footer */}
          <p className="text-center text-[11.5px] text-white/75 font-medium mt-3.5">
            {t.footerSystem}
          </p>
        </section>

        {/* RIGHT COLUMN — Bible Verse */}
        <section className="flex flex-col items-center justify-center text-center lg:pl-6 xl:pl-12 lg:pb-44">
          <blockquote
            className="font-['Playfair_Display',serif] italic text-[20px] sm:text-[22px] xl:text-[24px] font-semibold leading-[1.45] text-[#0c2247] max-w-[330px] drop-shadow-[0_1px_14px_rgba(255,255,255,0.7)]"
          >
            {t.verse}
          </blockquote>

          <div className="flex items-center justify-center gap-3 mt-4 w-full max-w-[260px]">
            <div className="h-[1.5px] flex-1 bg-[#16386e]/75" />
            <cite
              className="font-['Playfair_Display',serif] not-italic italic text-[17px] font-bold text-[#0c2247] whitespace-nowrap drop-shadow-[0_1px_10px_rgba(255,255,255,0.65)]"
            >
              {t.verseRef}
            </cite>
            <div className="h-[1.5px] flex-1 bg-[#16386e]/75" />
          </div>
        </section>
      </div>

      {/* BOTTOM BAR — Quick Access Links & Security Badge */}
      <div className="relative lg:fixed lg:bottom-5 lg:left-7 lg:right-7 z-20 px-5 pb-6 lg:p-0 flex flex-col sm:flex-row items-center justify-between gap-5 pointer-events-none">
        {/* Bottom-left Quick Access Icons */}
        <nav aria-label="Accesos rápidos" className="flex items-center gap-5 sm:gap-6 pointer-events-auto">
          {quickAccessItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setSupportSent(false);
                setActiveModal(item.key);
              }}
              className="group flex flex-col items-center gap-1.5 text-white/95 hover:text-amber-200 transition-colors cursor-pointer focus-visible:outline-none"
            >
              <span className="w-11 h-11 rounded-full bg-white/10 group-hover:bg-white/22 backdrop-blur-md border border-white/28 flex items-center justify-center shadow-lg group-hover:scale-105 transition-all">
                {item.icon}
              </span>
              <span className="text-[11px] font-semibold tracking-wide drop-shadow whitespace-nowrap">
                {item.label}
              </span>
            </button>
          ))}
        </nav>

        {/* Bottom-right Trust Badge */}
        <button
          type="button"
          onClick={() => setActiveModal("security")}
          className="pointer-events-auto flex items-center gap-2 px-4 py-2 rounded-full bg-[#0e203b]/68 hover:bg-[#0e203b]/85 backdrop-blur-md border border-white/28 text-white text-xs font-semibold shadow-lg transition-all cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4 text-white" />
          <span className="whitespace-nowrap">{t.trustBadge}</span>
        </button>
      </div>

      {/* MODALS */}
      {activeModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveModal(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061530]/65 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl p-6 text-white relative border border-white/25 shadow-2xl"
            style={{
              background:
                "linear-gradient(160deg, rgba(18, 44, 92, 0.96) 0%, rgba(11, 28, 62, 0.98) 100%)",
            }}
          >
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Cerrar ventana"
              className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* FORGOT PASSWORD */}
            {activeModal === "forgot" && (
              <div>
                <div className="w-11 h-11 rounded-2xl bg-blue-500/25 border border-blue-300/35 flex items-center justify-center mb-3">
                  <KeyRound className="w-5 h-5 text-blue-200" />
                </div>
                <h3 className="text-xl font-bold text-white">{t.forgotTitle}</h3>
                <p className="text-sm text-blue-100/80 mt-1 mb-5">{t.forgotDesc}</p>

                {forgotFeedback && (
                  <div
                    className={`mb-4 px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-start gap-2 border ${
                      forgotFeedback.type === "success"
                        ? "bg-emerald-950/60 border-emerald-400/40 text-emerald-100"
                        : "bg-red-950/60 border-red-400/40 text-red-100"
                    }`}
                  >
                    {forgotFeedback.type === "success" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                    )}
                    <span>{forgotFeedback.text}</span>
                  </div>
                )}

                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div className="relative">
                    <Mail className="w-4 h-4 text-blue-200/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      required
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-white/12 border border-white/25 text-white text-sm placeholder:text-blue-200/60 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-full h-11 rounded-full bg-gradient-to-b from-[#1b9bff] to-[#0652d2] text-white font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer disabled:opacity-70"
                  >
                    <Send className="w-4 h-4" />
                    <span>{forgotLoading ? t.forgotSending : t.forgotBtn}</span>
                  </button>
                </form>
              </div>
            )}

            {/* GOOGLE INFO */}
            {activeModal === "google" && (
              <div>
                <div className="w-11 h-11 rounded-2xl bg-white flex items-center justify-center mb-3 shadow">
                  <GoogleIcon />
                </div>
                <h3 className="text-xl font-bold text-white">{t.googleTitle}</h3>
                <p className="text-sm text-blue-100/85 mt-2 leading-relaxed">
                  {googleMessage}
                </p>
                {googleRedirectUri && (
                  <div className="mt-4 p-3 rounded-xl bg-white/10 border border-white/20 space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-200">
                      {lang === "es" ? "URL de retorno (Callback URI)" : "Authorized Redirect URI"}
                    </p>
                    <p className="text-[11px] text-white/90 break-all font-mono">
                      {googleRedirectUri}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(googleRedirectUri).catch(() => undefined);
                        setCopiedCallback(true);
                        setTimeout(() => setCopiedCallback(false), 2000);
                      }}
                      className="text-[11px] font-semibold text-blue-200 hover:text-white underline underline-offset-2 cursor-pointer"
                    >
                      {copiedCallback
                        ? lang === "es" ? "Copiado" : "Copied"
                        : lang === "es" ? "Copiar URL" : "Copy URL"}
                    </button>
                  </div>
                )}
                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {lang === "es" ? "Entendido" : "Got it"}
                  </button>
                </div>
              </div>
            )}

            {/* EVENTS */}
            {activeModal === "events" && (
              <div>
                <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-300/35 flex items-center justify-center mb-3">
                  <CalendarDays className="w-5 h-5 text-amber-200" />
                </div>
                <h3 className="text-xl font-bold text-white">{t.quickEvents}</h3>
                <p className="text-sm text-blue-100/80 mt-1 mb-4">
                  {lang === "es"
                    ? "Horarios de culto y reuniones semanales de IDCCA."
                    : "Weekly worship services and gatherings at IDCCA."}
                </p>
                <div className="space-y-2.5 text-sm">
                  {[
                    {
                      title: lang === "es" ? "Culto General Dominical" : "Sunday Worship Service",
                      time: lang === "es" ? "Domingos · 9:30 AM" : "Sundays · 9:30 AM",
                      place: lang === "es" ? "Santuario Principal" : "Main Sanctuary",
                    },
                    {
                      title: lang === "es" ? "Estudio Bíblico y Oración" : "Bible Study & Prayer",
                      time: lang === "es" ? "Miércoles · 7:30 PM" : "Wednesdays · 7:30 PM",
                      place: lang === "es" ? "Salón Comunitario" : "Community Hall",
                    },
                    {
                      title: lang === "es" ? "Reunión de Jóvenes" : "Youth Gathering",
                      time: lang === "es" ? "Viernes · 7:00 PM" : "Fridays · 7:00 PM",
                      place: lang === "es" ? "Auditorio Juvenil" : "Youth Auditorium",
                    },
                  ].map((ev) => (
                    <div
                      key={ev.title}
                      className="p-3.5 rounded-2xl bg-white/8 border border-white/15"
                    >
                      <p className="font-bold text-white">{ev.title}</p>
                      <p className="text-xs text-blue-200/85 mt-1 flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-300" />
                          {ev.time}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-blue-300" />
                          {ev.place}
                        </span>
                      </p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="mt-5 w-full h-10 rounded-full bg-white/12 hover:bg-white/22 text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>{lang === "es" ? "Inicia sesión para ver la agenda completa" : "Sign in to view full calendar"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* RESOURCES */}
            {activeModal === "resources" && (
              <div>
                <div className="w-11 h-11 rounded-2xl bg-blue-400/20 border border-blue-300/35 flex items-center justify-center mb-3">
                  <BookOpen className="w-5 h-5 text-blue-200" />
                </div>
                <h3 className="text-xl font-bold text-white">{t.quickResources}</h3>
                <p className="text-sm text-blue-100/80 mt-1 mb-4">
                  {lang === "es"
                    ? "Módulos formativos y biblioteca disponibles al iniciar sesión."
                    : "Training modules and church library available after signing in."}
                </p>
                <ul className="space-y-2.5 text-sm text-blue-50/90">
                  {[
                    lang === "es" ? "Escuela Bíblica y materiales de discipulado" : "Bible School & discipleship guides",
                    lang === "es" ? "Escuela Dominical y planes de enseñanza" : "Sunday School & lesson plans",
                    lang === "es" ? "Biblioteca teológica y préstamos de libros" : "Theological library & book loans",
                    lang === "es" ? "Gestión documental, actas y certificados" : "Document management & certificates",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-white/8 border border-white/12"
                    >
                      <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* SERMONS */}
            {activeModal === "sermons" && (
              <div>
                <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-300/35 flex items-center justify-center mb-3">
                  <Play className="w-5 h-5 text-amber-200 fill-current ml-0.5" />
                </div>
                <h3 className="text-xl font-bold text-white">{t.quickSermons}</h3>
                <p className="text-sm text-blue-100/80 mt-1 mb-4">
                  {lang === "es"
                    ? "Accede al archivo de prédicas en audio, video, PDF y presentaciones."
                    : "Access the sermon archive in audio, video, PDF, and presentation formats."}
                </p>
                <div className="p-4 rounded-2xl bg-white/8 border border-white/15 space-y-2 text-sm">
                  <p className="font-bold text-amber-200">
                    {lang === "es" ? "Biblioteca de Enseñanzas" : "Teaching Library"}
                  </p>
                  <p className="text-blue-100/85 text-xs leading-relaxed">
                    {lang === "es"
                      ? "Inicia sesión con tu cuenta de IDCCA para buscar sermones por predicador, serie bíblica, pasaje o fecha."
                      : "Sign in with your IDCCA account to filter sermons by preacher, Bible series, scripture, or date."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="mt-5 w-full h-10 rounded-full bg-gradient-to-b from-[#1b9bff] to-[#0652d2] text-white text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110 transition-all"
                >
                  <span>{lang === "es" ? "Ir al inicio de sesión" : "Go to sign in"}</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* SUPPORT */}
            {activeModal === "support" && (
              <div>
                <div className="w-11 h-11 rounded-2xl bg-blue-400/20 border border-blue-300/35 flex items-center justify-center mb-3">
                  <Headphones className="w-5 h-5 text-blue-200" />
                </div>
                <h3 className="text-xl font-bold text-white">{t.supportTitle}</h3>
                <p className="text-sm text-blue-100/80 mt-1 mb-4">{t.supportDesc}</p>

                {supportSent ? (
                  <div className="p-4 rounded-2xl bg-emerald-950/60 border border-emerald-400/40 text-emerald-100 text-sm flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                    <span>{t.supportSent}</span>
                  </div>
                ) : (
                  <form onSubmit={handleSupportSubmit} className="space-y-3">
                    <input
                      type="text"
                      value={supportName}
                      onChange={(e) => setSupportName(e.target.value)}
                      placeholder={t.fullNamePlaceholder}
                      required
                      className="w-full h-10 px-3.5 rounded-xl bg-white/12 border border-white/25 text-white text-sm placeholder:text-blue-200/60 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <input
                      type="email"
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      placeholder={t.emailPlaceholder}
                      required
                      className="w-full h-10 px-3.5 rounded-xl bg-white/12 border border-white/25 text-white text-sm placeholder:text-blue-200/60 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                    <textarea
                      value={supportMsg}
                      onChange={(e) => setSupportMsg(e.target.value)}
                      placeholder={
                        lang === "es" ? "Describe brevemente cómo podemos ayudarte..." : "Briefly describe how we can help..."
                      }
                      rows={3}
                      required
                      className="w-full p-3.5 rounded-xl bg-white/12 border border-white/25 text-white text-sm placeholder:text-blue-200/60 focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                    />
                    <button
                      type="submit"
                      className="w-full h-11 rounded-full bg-gradient-to-b from-[#1b9bff] to-[#0652d2] text-white font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{t.supportSend}</span>
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* SECURITY */}
            {activeModal === "security" && (
              <div>
                <div className="w-11 h-11 rounded-2xl bg-emerald-400/20 border border-emerald-300/35 flex items-center justify-center mb-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-200" />
                </div>
                <h3 className="text-xl font-bold text-white">{t.securityTitle}</h3>
                <p className="text-sm text-blue-100/80 mt-1 mb-4">{t.securityDesc}</p>
                <ul className="space-y-2.5 text-sm text-blue-50/90">
                  {[
                    lang === "es" ? "Cifrado de contraseñas con bcrypt" : "Password hashing with bcrypt",
                    lang === "es" ? "Sesiones seguras mediante cookies HTTP-only JWT" : "Secure HTTP-only JWT cookie sessions",
                    lang === "es" ? "Control de acceso basado en roles ministeriales" : "Role-based access control for ministries",
                    lang === "es" ? "Registro de auditoría para acciones administrativas" : "Audit trail for administrative actions",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-white/8 border border-white/12"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}