import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  BarChart3,
  BriefcaseBusiness,
  ChevronDown,
  FileText,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Settings2,
  ShieldCheck,
  User,
  UserCog,
  Users,
  Wallet,
  X,
} from "lucide-react";

import { showAlert } from "../services/alert";
import api from "../services/api";
import { useSystemSettings } from "../context/shareInfo";
import { CopticCross } from "../services/cross";

// =====================================================
// القوائم (المسارات مطابقة لـ App.jsx)
// match: صفحات فرعية تفضل مظللة معاها نفس العنصر
// =====================================================

const SECTIONS = [
  {
    title: "الرئيسية",
    items: [{ id: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard, path: "/" }],
  },
  {
    title: "العمليات",
    items: [
      {
        id: "customers",
        label: "العملاء والضامنين",
        icon: Users,
        sub: [
          { label: "قائمة العملاء", path: "/customers", permission: "customer:read" },
          { label: "قائمة الضامنين", path: "/gurantors", permission: "customer:read" },
        ],
      },
      {
        id: "services",
        label: "الخدمات",
        icon: BriefcaseBusiness,
        sub: [{ label: "قائمة الخدمات", path: "/services", permission: "service:read" }],
      },
      {
        id: "loans",
        label: "القروض",
        icon: FileText,
        sub: [
          { label: "إنشاء قرض", path: "/loans/add", permission: "loan:create" },
          { label: "قائمة القروض", path: "/loans", permission: "loan:read" },
        ],
      },
      {
        id: "repayments",
        label: "الأقساط والتحصيلات",
        icon: HandCoins,
        sub: [{ label: "تسجيل تحصيل", path: "/loans/payments/create", permission: "loan:update" }],
      },
    ],
  },
  {
    title: "المالية والتقارير",
    items: [
      {
        id: "treasury",
        label: "الخزينة",
        icon: Wallet,
        sub: [
          { label: "إدارة الخزينة", path: "/treasury/manage", permission: "treasury:manage" },
          { label: "حركة الخزينة", path: "/treasury", permission: "treasury:read" },
        ],
      },
      {
        id: "expenses",
        label: "المصاريف",
        icon: Receipt,
        sub: [{ label: "إدارة المصاريف", path: "/expenses", permission: "expense:read" }],
      },
      {
        id: "reports",
        label: "التقارير",
        icon: BarChart3,
        sub: [
          { label: "الأقساط المسددة", path: "/report/paid-installments-report" },
          { label: "الأقساط المتأخره", path: "/report/unpaid-installments-report" },
          { label: "المصروفات الإدارية", path: "/report/administrative-expenses" },
          { label: "القروض المنصرفة", path: "/report/disbursed-loans" },
          { label: "حركات الخدمات", path: "/report/service-transactions" },
          { label: "القروض المكتملة", path: "/report/loan-completed" },
          { label: "العملاء", path: "/report/customers-report" },
        ].map((item) => ({ ...item, permission: "report:read" })),
      },
    ],
  },
  {
    title: "الإدارة",
    items: [
      {
        id: "users",
        label: "المستخدمون",
        icon: UserCog,
        sub: [{ label: "إدارة المستخدمين", path: "/users", permission: "user:read" }],
      },
      {
        id: "roles",
        label: "الأدوار والصلاحيات",
        icon: ShieldCheck,
        sub: [{ label: "إدارة الأدوار", path: "/roles", permission: "role:read" }],
      },
      {
        id: "settings",
        label: "الإعدادات",
        icon: Settings2,
        sub: [
          { label: "إعدادات النظام", path: "/settings/info" },
          { label: "النسخ الاحتياطي", path: "/BackupSettings" },
          { label: "سجل العمليات", path: "/infoLogs", permission: "audit:read", icon: Activity },
          { label: "سجل الأخطاء", path: "/errorLogs", permission: "audit:read", icon: AlertCircle },
        ],
      },
      { id: "profile", label: "الصفحة الشخصية", icon: User, path: "/profile" },
    ],
  },
];

const ALL_PATHS = SECTIONS.flatMap((section) =>
  section.items.flatMap((item) => (item.sub ? item.sub.map((sub) => sub.path) : [item.path]))
);

// أطول مسار مطابق هو النشط: /loans/invoice/5 يظلل "قائمة القروض"
// و /loans/add يظلل "إنشاء قرض" فقط
const getActivePath = (pathname) =>
  ALL_PATHS.filter(
    (path) => pathname === path || (path !== "/" && pathname.startsWith(`${path}/`))
  ).sort((a, b) => b.length - a.length)[0];

const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B97D]";

const itemClass = (active) =>
  `w-full flex items-center gap-3 min-h-[44px] px-3 rounded-lg text-[15px] transition-colors ${focusRing} ${
    active
      ? "bg-white/10 text-white font-bold"
      : "text-white/75 font-medium hover:bg-white/5 hover:text-white"
  }`;

const Sidebar = ({ permissions = [], roleName = "" }) => {
  const { pathname } = useLocation();
  const { settings } = useSystemSettings();

  const [openMenu, setOpenMenu] = useState(null);
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const activePath = getActivePath(pathname);
  const hasPermission = (permission) => !permission || permissions.includes(permission);

  const sections = SECTIONS.map((section) => ({
    ...section,
    items: section.items
      .map((item) =>
        item.sub ? { ...item, sub: item.sub.filter((sub) => hasPermission(sub.permission)) } : item
      )
      .filter((item) => !item.sub || item.sub.length > 0),
  })).filter((section) => section.items.length > 0);

  // فتح القائمة التي تحتوي الصفحة الحالية، وإغلاق الدرج عند التنقل
  useEffect(() => {
    const parent = SECTIONS.flatMap((section) => section.items).find((item) =>
      item.sub?.some((sub) => sub.path === activePath)
    );

    setOpenMenu(parent?.id ?? null);
    setIsOpenMobile(false);
  }, [pathname, activePath]);

  useEffect(() => {
    if (!isOpenMobile) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpenMobile(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpenMobile]);

  const handleLogout = async () => {
    try {
      await api.post("/auth2/logout");
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      showAlert({ icon: "success", title: "تم تسجيل الخروج بنجاح" });

      window.location.href = "/login";
    }
  };

  return (
    // الـ sticky على الغلاف نفسه حتى يظل الشريط ثابتاً أثناء التمرير
    <div className="no-print xl:sticky xl:top-0 xl:self-start xl:h-screen xl:shrink-0 xl:z-40" dir="rtl">
      {!isOpenMobile && (
        <button
          type="button"
          onClick={() => setIsOpenMobile(true)}
          aria-label="فتح القائمة"
          className={`xl:hidden fixed top-3 left-3 z-40 w-11 h-11 flex items-center justify-center rounded-lg bg-[color:var(--primary)] text-white shadow-lg ${focusRing}`}
        >
          <Menu size={22} />
        </button>
      )}

      {isOpenMobile && (
        <div className="xl:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setIsOpenMobile(false)} />
      )}

      <aside
        className={`fixed top-0 right-0 z-50 w-72 max-w-[85vw] h-[100dvh] flex flex-col bg-[color:var(--primary)] text-white transition-all duration-300
          xl:static xl:h-full xl:max-w-none xl:visible xl:translate-x-0
          ${isOpenMobile ? "visible translate-x-0 shadow-2xl" : "invisible translate-x-full"}`}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center gap-3 px-4 py-4 border-b border-white/10">
          <div className="w-11 h-11 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
            <CopticCross size={26} className="text-[#E0B97D]" />
          </div>

          <h2 className="flex-1 min-w-0 text-base font-bold leading-6 line-clamp-2">
            {settings?.factoryName || "لوحة التحكم"}
          </h2>

          <button
            type="button"
            onClick={() => setIsOpenMobile(false)}
            aria-label="إغلاق القائمة"
            className={`xl:hidden shrink-0 w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/10 ${focusRing}`}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 py-3 space-y-4">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="px-3 mb-1.5 text-[11px] font-bold text-white/45">{section.title}</p>

              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  if (!item.sub) {
                    const active = activePath === item.path;

                    return (
                      <li key={item.id}>
                        <Link
                          to={item.path}
                          onClick={() => setIsOpenMobile(false)}
                          aria-current={active ? "page" : undefined}
                          className={itemClass(active)}
                        >
                          <Icon size={19} className={active ? "text-[#E0B97D]" : ""} />
                          {item.label}
                        </Link>
                      </li>
                    );
                  }

                  const isOpen = openMenu === item.id;
                  const active = item.sub.some((sub) => sub.path === activePath);

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setOpenMenu(isOpen ? null : item.id)}
                        aria-expanded={isOpen}
                        className={itemClass(active)}
                      >
                        <Icon size={19} className={active ? "text-[#E0B97D]" : ""} />
                        <span className="flex-1 text-right">{item.label}</span>
                        <ChevronDown size={16} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </button>

                      {isOpen && (
                        <ul className="mt-1 mr-5 pr-2 border-r border-white/15 space-y-0.5">
                          {item.sub.map((sub) => {
                            const subActive = activePath === sub.path;
                            const SubIcon = sub.icon;

                            return (
                              <li key={sub.path}>
                                <Link
                                  to={sub.path}
                                  onClick={() => setIsOpenMobile(false)}
                                  aria-current={subActive ? "page" : undefined}
                                  className={`flex items-center gap-2 min-h-[38px] px-3 rounded-lg text-sm transition-colors ${focusRing} ${
                                    subActive
                                      ? "bg-[#E0B97D] text-slate-900 font-bold"
                                      : "text-white/70 hover:bg-white/5 hover:text-white"
                                  }`}
                                >
                                  {SubIcon && <SubIcon size={15} />}
                                  {sub.label}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="shrink-0 border-t border-white/10 p-3 flex items-center gap-3">
          <div className="w-10 h-10 shrink-0 rounded-lg bg-white/10 flex items-center justify-center font-black">
            {roleName ? roleName[0].toUpperCase() : "U"}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-white/50">مرحباً بك</p>
            <p className="text-sm font-bold truncate capitalize">{roleName || "مستخدم"}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className={`shrink-0 inline-flex items-center gap-2 h-10 px-3 rounded-lg text-sm font-bold text-rose-300 hover:bg-rose-500/15 ${focusRing}`}
          >
            <LogOut size={17} />
            خروج
          </button>
        </div>
      </aside>
    </div>
  );
};

export default Sidebar;