import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Mail, Lock, LogIn } from "lucide-react";
import api from "../../services/api";
import { showAlert } from "../../services/alert";
import { jwtDecode } from "jwt-decode";
import logo from "/login.png";
import { useSystemSettings } from "../../context/shareInfo";
import { CopticCross } from "../../services/cross";

function Login() {
  const handleBackup = async () => {
    try {
      const response = await api.get("/backupMaual", {
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "application/json",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;

      const date = new Date().toISOString().split("T")[0];

      link.setAttribute("download", `backup-${date}.json`);

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Backup failed:", err);
    }
  };

  const Navigate = useNavigate();

  const RememberValue = JSON.parse(
    localStorage.getItem("remember")
  );

  const [formData, setFormData] = useState({
    email: RememberValue?.email || "",
    password: RememberValue?.password || "",
  });

  const [Remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);

  const { settings } = useSystemSettings();

  const OnChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const LoginProcess = async () => {
    if (!formData.email || !formData.password) {
      showAlert({
        title: "برجاء ملء جميع الحقول",
        icon: "warning",
      });
      return;
    }

    setLoading(true);

    try {
      const Res = await api.post("/auth2/login", {
        email: formData.email,
        password: formData.password,
      });

      const Data = Res.data;

      if (Data.accessToken) {
        localStorage.setItem("token", Data.accessToken);

        if (Remember) {
          localStorage.setItem(
            "remember",
            JSON.stringify(formData)
          );
        }

        showAlert({
          title: Data?.message || "تم تسجيل الدخول بنجاح",
          icon: "success",
        });

        const decoded = jwtDecode(Data.accessToken);
        const role = decoded.role;



Navigate("/", { replace: true });

      }
    } catch (err) {
      showAlert({
        title:
          err.response?.data?.message ||
          err?.data?.message ||
          err?.message ||
          "حدث خطأ في الاتصال بالخادم",
        icon: "error",
      });
    } finally {
      setLoading(false);
      await handleBackup();
    }
  };

  const rememberMe = (e) => {
    setRemember(e.target.checked);
  };

  return (
    <div
      className="relative h-screen w-screen overflow-hidden flex items-center justify-center p-4"
      dir="ltr"
    >
      {/* Background Image */}
      <img
        src={settings?.icon?.url || logo}
        alt="Church Loan Management System"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Centered Login Card */}
      <div
        className="relative z-10 w-full max-w-md max-h-full overflow-y-auto bg-white/95 backdrop-blur-sm rounded-lg shadow-2xl p-8 md:p-10"
        dir="rtl"
      >
        {/* System Title */}
        <div className="text-center mb-8">
       
          <div className="flex items-center justify-center">
          
                      <div className="w-11 h-11 sm:w-14 sm:h-14 shrink-0 rounded-lg bg-white/10 flex items-center justify-center">
                        <CopticCross size={24} className="text-[color:var(--s)]" />
                      </div>
                      <h1 className="text-3xl font-black text-dark mb-2">
            {settings?.factoryName ||
              "نظام إدارة قروض المخدومين"}
          </h1>

          </div>

          <p className="text-brown text-sm font-semibold">
            مرحبًا بك في نظام إدارة القروض والخدمات المالية بالكنيسة
          </p>
        </div>

        <form
          className="space-y-5"
          onSubmit={(e) => e.preventDefault()}
        >
          {/* Email */}
          <div className="space-y-2">
            <label className="text-xs font-black text-dark mr-1 flex items-center gap-1.5">
              <Mail size={14} className="text-brown" />
              البريد الإلكتروني
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={OnChange}
              className="w-full px-4 py-3 bg-ligth/20 border border-brown/20 rounded-lg focus:border-brown focus:ring-1 focus:ring-brown outline-none font-bold text-sm text-dark transition-all"
              placeholder="example@church.com"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label className="text-xs font-black text-dark mr-1 flex items-center gap-1.5">
              <Lock size={14} className="text-brown" />
              كلمة المرور
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={OnChange}
              className="w-full px-4 py-3 bg-ligth/20 border border-brown/20 rounded-lg focus:border-brown focus:ring-1 focus:ring-brown outline-none font-bold text-sm text-dark transition-all"
              placeholder="••••••••"
            />
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between text-sm pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-dark font-bold">
              <input
                type="checkbox"
                onChange={rememberMe}
                checked={Remember}
                id="remember"
                className="h-4 w-4 rounded border-brown/30 text-brown focus:ring-brown cursor-pointer"
              />
              تذكرني
            </label>

            <div
              onClick={() => Navigate("/forget-Password")}
              className="cursor-pointer text-brown hover:text-dark font-black text-xs transition-colors"
            >
              نسيت كلمة المرور؟
            </div>
          </div>

          {/* Login Button */}
          <button
            type="button"
            disabled={loading}
            onClick={LoginProcess}
            className="w-full mt-4 py-3.5 bg-brown text-white rounded-lg font-black shadow hover:bg-brown/90 transition-all flex items-center justify-center gap-2 disabled:opacity-70 text-sm"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                جاري التحقق من البيانات...
              </>
            ) : (
              <>
                <LogIn size={18} />
                تسجيل الدخول
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;