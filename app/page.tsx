"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  Bookmark,
  Globe,
  Home,
  Image as ImageIcon,
  LogIn,
  LogOut,
  MessageCircle,
  Moon,
  Plus,
  Search,
  Sun,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

type Language = "ar" | "en" | "tr" | "fa";
type Tab = "home" | "groups" | "chat" | "saved" | "tools";
type Post = {
  id: string;
  user_id: string;
  body: string;
  created_at: string;
  profiles?: { display_name: string } | { display_name: string }[] | null;
};

const dict = {
  ar: {
    home: "الرئيسية",
    groups: "الكروبات",
    chat: "الدردشة",
    saved: "المحفوظات",
    tools: "مركز الفنيين",
    write: "بماذا تفكر؟",
    publish: "نشر",
    all: "الكل",
    mine: "منشوراتي",
    tech: "صيانة وتقنية",
    login: "تسجيل الدخول",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    signup: "إنشاء حساب",
    welcome: "مجتمعك العراقي… بمكان واحد",
    setup: "اربط Supabase لتفعيل الحسابات والمنشورات والدردشة الحقيقية.",
    demo: "وضع المعاينة",
    country: "العراق",
    groupsHint: "مساحة الكروبات الجماعية",
    chatHint: "محادثاتك الخاصة والجماعية",
    savedHint: "المنشورات التي تحفظها ستظهر هنا.",
    toolsHint: "قريباً: توافق الشاشات وقطع الصيانة وطلبات الإصلاح.",
  },
  en: {
    home: "Home",
    groups: "Groups",
    chat: "Chat",
    saved: "Saved",
    tools: "Technicians",
    write: "What's on your mind?",
    publish: "Publish",
    all: "All",
    mine: "My posts",
    tech: "Repair & Tech",
    login: "Sign in",
    email: "Email",
    password: "Password",
    signup: "Create account",
    welcome: "Your community, in one place",
    setup: "Connect Supabase to enable real accounts, posts and chat.",
    demo: "Preview mode",
    country: "Iraq",
    groupsHint: "Your group spaces",
    chatHint: "Your private and group conversations",
    savedHint: "Your bookmarked posts will appear here.",
    toolsHint: "Coming soon: screen compatibility and repair requests.",
  },
  tr: {
    home: "Ana sayfa",
    groups: "Gruplar",
    chat: "Sohbet",
    saved: "Kaydedilenler",
    tools: "Teknisyenler",
    write: "Ne düşünüyorsun?",
    publish: "Paylaş",
    all: "Tümü",
    mine: "Gönderilerim",
    tech: "Teknik",
    login: "Giriş",
    email: "E-posta",
    password: "Şifre",
    signup: "Kayıt ol",
    welcome: "Topluluğun tek yerde",
    setup: "Gerçek özellikler için Supabase'i bağlayın.",
    demo: "Önizleme",
    country: "Irak",
    groupsHint: "Grup alanlarınız",
    chatHint: "Özel ve grup sohbetleriniz",
    savedHint: "Kaydedilen gönderiler burada görünür.",
    toolsHint: "Yakında: ekran uyumluluğu ve onarım talepleri.",
  },
  fa: {
    home: "خانه",
    groups: "گروه‌ها",
    chat: "گفتگو",
    saved: "ذخیره‌شده",
    tools: "تکنسین‌ها",
    write: "چه فکری می‌کنی؟",
    publish: "انتشار",
    all: "همه",
    mine: "نوشته‌های من",
    tech: "تعمیرات",
    login: "ورود",
    email: "ایمیل",
    password: "رمز عبور",
    signup: "ثبت‌نام",
    welcome: "جامعه شما در یک مکان",
    setup: "برای فعال‌سازی امکانات Supabase را متصل کنید.",
    demo: "پیش‌نمایش",
    country: "عراق",
    groupsHint: "فضای گروه‌های شما",
    chatHint: "گفتگوهای خصوصی و گروهی",
    savedHint: "نوشته‌های ذخیره‌شده اینجا نمایش داده می‌شوند.",
    toolsHint: "به‌زودی: سازگاری نمایشگر و درخواست تعمیر.",
  },
};

const countries = [
  ["IQ", "🇮🇶", "العراق", "+964"],
  ["SA", "🇸🇦", "السعودية", "+966"],
  ["KW", "🇰🇼", "الكويت", "+965"],
  ["AE", "🇦🇪", "الإمارات", "+971"],
  ["QA", "🇶🇦", "قطر", "+974"],
  ["BH", "🇧🇭", "البحرين", "+973"],
  ["OM", "🇴🇲", "عُمان", "+968"],
  ["JO", "🇯🇴", "الأردن", "+962"],
  ["LB", "🇱🇧", "لبنان", "+961"],
  ["SY", "🇸🇾", "سوريا", "+963"],
  ["EG", "🇪🇬", "مصر", "+20"],
  ["TR", "🇹🇷", "تركيا", "+90"],
  ["IR", "🇮🇷", "إيران", "+98"],
];

export default function Page() {
  const [lang, setLang] = useState<Language>("ar");
  const [dark, setDark] = useState(true);
  const [tab, setTab] = useState<Tab>("home");
  const [filter, setFilter] = useState<"all" | "mine" | "tech">("all");
  const [posts, setPosts] = useState<Post[]>([]);
  const [body, setBody] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [country, setCountry] = useState("IQ");
  const [authMode, setAuthMode] = useState<"in" | "up">("in");
  const [user, setUser] = useState<User | null>(null);
  const [notice, setNotice] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [showAuth, setShowAuth] = useState(false);

  const t = dict[lang];
  const rtl = lang === "ar" || lang === "fa";

  useEffect(() => {
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [rtl, lang]);

  const loadPosts = useCallback(async () => {
    if (!supabase) return false;

    try {
      const { data, error } = await supabase
        .from("posts")
        .select("id,user_id,body,created_at,profiles(display_name)")
        .order("created_at", { ascending: false })
        .range(0, 24);

      if (error) {
        setNotice(`تعذر تحميل المنشورات: ${error.message}`);
        return false;
      }

      setPosts((data ?? []) as Post[]);
      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "حدث خطأ غير معروف.";
      setNotice(`تعذر تحميل المنشورات: ${message}`);
      return false;
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setNotice("المنصة في وضع المعاينة. أضف مفاتيح Supabase لتفعيل البيانات.");
      return;
    }

    supabase.auth.getUser().then(({ data, error }) => {
      if (error) setNotice(`تعذر التحقق من الحساب: ${error.message}`);
      setUser(data.user);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user ?? null),
    );
    void loadPosts();

    return () => subscription.subscription.unsubscribe();
  }, [loadPosts]);

  useEffect(() => {
    if (!showAuth) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowAuth(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [showAuth]);

  async function auth() {
    if (!supabase) {
      setNotice(
        "Supabase غير مربوط بعد. أضف NEXT_PUBLIC_SUPABASE_URL وNEXT_PUBLIC_SUPABASE_ANON_KEY.",
      );
      return;
    }

    try {
      const result =
        authMode === "in"
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({
              email,
              password,
              options: { data: { display_name: displayName, country } },
            });

      if (result.error) {
        setNotice(`تعذر إكمال العملية: ${result.error.message}`);
        return;
      }

      setNotice(
        authMode === "up"
          ? "تحقق من بريدك لإكمال التسجيل."
          : "تم تسجيل الدخول.",
      );
      if (result.data.user) setUser(result.data.user);
      setShowAuth(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "حدث خطأ غير معروف.";
      setNotice(`تعذر إكمال العملية: ${message}`);
    }
  }

  async function signInWithGoogle() {
    if (!supabase) {
      setNotice(
        "تسجيل Google غير متاح في وضع المعاينة. أضف إعدادات Supabase أولاً.",
      );
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (error) setNotice(`تعذر بدء تسجيل Google: ${error.message}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "حدث خطأ غير معروف.";
      setNotice(`تعذر بدء تسجيل Google: ${message}`);
    }
  }

  async function publish() {
    if (!body.trim()) return;
    if (!supabase || !user) {
      setNotice("سجّل الدخول واربط Supabase حتى تنشر فعلياً.");
      return;
    }

    try {
      const { error } = await supabase
        .from("posts")
        .insert({ user_id: user.id, body: body.trim() });
      if (error) {
        setNotice(`تعذر نشر المنشور: ${error.message}`);
        return;
      }

      setBody("");
      if (await loadPosts()) setNotice("تم نشر المنشور.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "حدث خطأ غير معروف.";
      setNotice(`تعذر نشر المنشور: ${message}`);
    }
  }

  async function logout() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setNotice(`تعذر تسجيل الخروج: ${error.message}`);
      return;
    }
    setUser(null);
  }

  const visible = useMemo(
    () =>
      posts.filter(
        (post) =>
          (filter !== "mine" || post.user_id === user?.id) &&
          (!search ||
            post.body.toLowerCase().includes(search.toLowerCase())),
      ),
    [posts, filter, search, user],
  );

  const nav: [Tab, typeof Home, string][] = [
    ["home", Home, t.home],
    ["groups", Users, t.groups],
    ["chat", MessageCircle, t.chat],
    ["saved", Bookmark, t.saved],
    ["tools", Wrench, t.tools],
  ];

  function renderAuthCard() {
    return (
      <div className="card auth-card">
        <h3>حسابك على yaa8s</h3>
        {user ? (
          <>
            <p>مرحباً {user.user_metadata?.display_name || user.email}</p>
            <span className="status-pill green">الحساب متصل</span>
          </>
        ) : (
          <>
            <p>سجّل أو أنشئ حساباً للانضمام إلى المجتمع.</p>
            <div className="auth-tabs">
              <button
                className={authMode === "in" ? "on" : ""}
                onClick={() => setAuthMode("in")}
              >
                {t.login}
              </button>
              <button
                className={authMode === "up" ? "on" : ""}
                onClick={() => setAuthMode("up")}
              >
                {t.signup}
              </button>
            </div>
            {authMode === "up" && (
              <input
                className="field"
                placeholder="الاسم الظاهر"
                aria-label="الاسم الظاهر"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
              />
            )}
            <select
              className="field"
              aria-label="الدولة"
              value={country}
              onChange={(event) => setCountry(event.target.value)}
            >
              {countries.map(([code, flag, name, dialCode]) => (
                <option key={code} value={code}>
                  {flag} {name} {dialCode}
                </option>
              ))}
            </select>
            <input
              className="field"
              placeholder={t.email}
              aria-label={t.email}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <input
              className="field"
              placeholder={t.password}
              aria-label={t.password}
              type="password"
              autoComplete={
                authMode === "in" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button className="primary full" onClick={auth}>
              {authMode === "in" ? t.login : t.signup}
            </button>
            <button className="google" onClick={signInWithGoogle}>
              G　المتابعة باستخدام Google
            </button>
            <small className="muted">
              OTP الهاتف معطّل افتراضياً حتى إعداد مزود الخدمة والفوترة.
            </small>
          </>
        )}
      </div>
    );
  }

  return (
    <main className={dark ? "app dark" : "app light"}>
      <header className="top">
        <div className="brand">
          <span className="brand-mark">y</span>
          <span>yaa8s</span>
          <small>IRAQ COMMUNITY</small>
        </div>
        <div className="search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="ابحث في المنشورات..."
            aria-label="ابحث في المنشورات"
          />
        </div>
        {!user && (
          <button
            className="mobile-auth-trigger"
            onClick={() => {
              setNotice("");
              setShowAuth(true);
            }}
            aria-label={t.login}
          >
            <LogIn size={17} />
            <span className="mobile-auth-full">{t.login}</span>
            <span className="mobile-auth-short">دخول</span>
          </button>
        )}
        <div className="top-actions">
          <select
            aria-label="Language"
            value={lang}
            onChange={(event) => setLang(event.target.value as Language)}
          >
            <option value="ar">عربي</option>
            <option value="en">English</option>
            <option value="tr">Türkçe</option>
            <option value="fa">فارسی</option>
          </select>
          <button
            className="icon-btn"
            onClick={() => setDark(!dark)}
            aria-label="تبديل المظهر"
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          {user ? (
            <button
              className="icon-btn"
              onClick={logout}
              aria-label="تسجيل الخروج"
            >
              <LogOut />
            </button>
          ) : (
            <span className="status-pill">{t.demo}</span>
          )}
        </div>
      </header>

      <div className="layout">
        <aside className="sidebar">
          <div className="profile-mini">
            <div className="avatar">ي</div>
            <div>
              <b>{user?.user_metadata?.display_name || "yaa8s"}</b>
              <small>{user ? "متصل" : "مجتمع العراق"}</small>
            </div>
          </div>
          {nav.map(([id, Icon, label]) => (
            <button
              key={id}
              className={`nav-item ${tab === id ? "active" : ""}`}
              onClick={() => setTab(id)}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}
          <div className="side-note">
            <Globe size={18} />
            <b>من العراق إلى العالم</b>
            <p>منصة اجتماعية وخدمية بهوية عراقية.</p>
          </div>
        </aside>

        <section className="feed">
          <div className="hero">
            <div>
              <span className="eyebrow">WELCOME TO YAA8S</span>
              <h1>{t.welcome}</h1>
              <p>تواصل، شارك، تعلّم، وابحث عن حلول الصيانة في مجتمع واحد.</p>
            </div>
            <div className="hero-orb">y</div>
          </div>

          <section className="blog-portal" aria-labelledby="blog-title">
            <div>
              <span className="eyebrow">OFFICIAL BLOG</span>
              <h2 id="blog-title">مدونة ياس محمد الرسمية</h2>
              <p>
                بوابتك إلى ما ينشره ياس محمد في مدونته الرسمية. تصفّح المقالات
                والأفكار من المصدر مباشرة.
              </p>
            </div>
            <a
              href="https://yaa8s.blogspot.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              زيارة المدونة <span aria-hidden="true">↗</span>
            </a>
          </section>

          {tab === "home" && (
            <>
              <div className="stories">
                <div className="story add">
                  <span>＋</span>
                  <small>أضف قصة</small>
                </div>
                {["تقنية", "العراق", "موبايلات", "مجتمع"].map((item, index) => (
                  <div className="story" key={item}>
                    <span>{["⚙️", "🇮🇶", "📱", "✨"][index]}</span>
                    <small>{item}</small>
                  </div>
                ))}
              </div>
              <div className="composer">
                <div className="compose-head">
                  <div className="avatar small">ي</div>
                  <input
                    value={body}
                    onChange={(event) => setBody(event.target.value)}
                    placeholder={t.write}
                  />
                </div>
                <div className="compose-bottom">
                  <span>
                    <ImageIcon size={17} /> رفع الصور غير متاح حالياً
                  </span>
                  <button className="primary" onClick={publish}>
                    <Plus size={16} />
                    {t.publish}
                  </button>
                </div>
              </div>
              <div className="filters">
                {(
                  [
                    ["all", t.all],
                    ["mine", t.mine],
                    ["tech", t.tech],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    className={filter === value ? "selected" : ""}
                    onClick={() => setFilter(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {visible.length ? (
                visible.map((post) => (
                  <article className="post" key={post.id}>
                    <div className="post-head">
                      <div className="avatar">ي</div>
                      <div>
                        <b>
                          {(Array.isArray(post.profiles)
                            ? post.profiles[0]?.display_name
                            : post.profiles?.display_name
                          )?.trim() || "عضو في yaa8s"}
                        </b>
                        <small>
                          {new Date(post.created_at).toLocaleString(
                            lang === "ar" ? "ar-IQ" : lang,
                          )}
                        </small>
                      </div>
                      <span className="post-menu">•••</span>
                    </div>
                    <p className="post-body">{post.body}</p>
                    <div className="post-actions">
                      <button>♡ إعجاب</button>
                      <button>◯ تعليق</button>
                      <button>↗ مشاركة</button>
                      <button
                        onClick={() =>
                          setSaved((current) =>
                            current.includes(post.id)
                              ? current.filter((id) => id !== post.id)
                              : [...current, post.id],
                          )
                        }
                      >
                        {saved.includes(post.id) ? "★ محفوظ" : "☆ حفظ"}
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <div className="empty">
                  <div>✦</div>
                  <b>أهلاً بك في مجتمع yaa8s</b>
                  <p>كن أول من يشارك منشوراً، أو سجّل الدخول للبدء.</p>
                </div>
              )}
            </>
          )}

          {tab !== "home" && (
            <div className="panel">
              <div className="panel-icon">
                {tab === "groups"
                  ? "👥"
                  : tab === "chat"
                    ? "💬"
                    : tab === "saved"
                      ? "🔖"
                      : "🛠️"}
              </div>
              <h2>{nav.find(([id]) => id === tab)?.[2]}</h2>
              <p>
                {tab === "groups"
                  ? t.groupsHint
                  : tab === "chat"
                    ? t.chatHint
                    : tab === "saved"
                      ? t.savedHint
                      : t.toolsHint}
              </p>
              {tab === "saved" &&
                posts
                  .filter((post) => saved.includes(post.id))
                  .map((post) => (
                    <article className="post" key={post.id}>
                      {post.body}
                    </article>
                  ))}
            </div>
          )}
        </section>

        <aside className="rightbar">
          {renderAuthCard()}
          <div className="card">
            <h3>معلومات المنصة</h3>
            <p>
              نسخة تأسيسية: الحسابات والمنشورات تعمل بعد ربط Supabase. الكروبات
              والدردشة ورفع الصور قيد التطوير.
            </p>
            <div className="tag-row">
              <span>RTL / LTR</span>
              <span>Web manifest</span>
              <span>Supabase</span>
            </div>
          </div>
          <div className="footer">© 2026 yaa8s · ياس محمد</div>
        </aside>
      </div>

      <nav className="mobile-nav">
        {nav.map(([id, Icon, label]) => (
          <button
            key={id}
            className={tab === id ? "active" : ""}
            onClick={() => setTab(id)}
          >
            <Icon size={20} />
            <small>{label}</small>
          </button>
        ))}
      </nav>

      {showAuth && !user && (
        <div
          className="auth-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowAuth(false);
          }}
        >
          <section
            className="auth-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
          >
            <div className="auth-modal-heading">
              <h2 id="auth-modal-title">{t.login} / {t.signup}</h2>
              <button
                className="icon-btn"
                onClick={() => setShowAuth(false)}
                aria-label="إغلاق نافذة الحساب"
              >
                <X size={18} />
              </button>
            </div>
            {renderAuthCard()}
          </section>
        </div>
      )}

      {notice && (
        <button
          className="toast"
          role="alert"
          onClick={() => setNotice("")}
        >
          {notice}　×
        </button>
      )}
    </main>
  );
}
