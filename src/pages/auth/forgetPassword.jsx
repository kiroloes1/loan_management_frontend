import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HiOutlineMail, HiOutlineArrowRight } from "react-icons/hi"; // تم تغيير السهم لليمين ليتناسب مع الاتجاه العربي
import { Loader2 } from "lucide-react"; // أيقونة التحميل المتناسقة
import api from "../../services/api";
import { showAlert } from "../../services/alert";
import logo from "/login.png";

export default function ForgetPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();

  async function forgetPassword(e) {
    e.preventDefault();

    try {
      setLoading(true);

      await api.put("/auth2/forgot-password", {
        email: email,
      });

      setSent(true);
      showAlert({
        title: "تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني",
        icon: "success"
      });

      setTimeout(() => {
        navigate("/reset-password");
      }, 400);

    } catch (err) {
      showAlert({
        title: err.response?.data?.message || "حدث خطأ، حاول مرة أخرى",
        icon: "error"
      });

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden">

      {/* الصورة كخلفية للصفحة */}
      <img
        src={logo}
        alt="شعار المكتب"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* طبقة غامقة لتحسين وضوح الكارت */}
      <div className="absolute inset-0 bg-black/40" />

      {/* الكارت في منتصف الصفحة */}
      <div className="relative z-10 w-full max-w-md bg-white/95 backdrop-blur-sm rounded-lg border border-brwonLight shadow-2xl p-8 md:p-10 flex flex-col justify-center">

        {/* زر الرجوع */}
        <Link
          to="/login"
          className="flex items-center gap-2 text-brown hover:text-dark mb-6 text-xs font-black transition-colors"
        >
          <HiOutlineArrowRight className="w-4 h-4" />
          العودة لتسجيل الدخول
        </Link>

        {/* العنوان والأيقونة التجميلية */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-ligth rounded-md flex items-center justify-center mx-auto mb-3 border border-brown/10">
            <HiOutlineMail className="w-6 h-6 text-brown" />
          </div>
          <h1 className="text-2xl font-black text-dark">
            نسيت كلمة المرور؟
          </h1>
          <p className="text-brown text-sm font-semibold mt-2">
            أدخل بريدك الإلكتروني لإعادة تعيين كلمة المرور
          </p>
        </div>

        {/* حقل الإدخال والزر */}
        {!sent && (
          <form onSubmit={forgetPassword} className="space-y-4">

            <div className="space-y-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="أدخل بريدك الإلكتروني المعتمد"
                required
                className="w-full px-4 py-3 bg-ligth/20 border border-brown/20 rounded-lg focus:border-brown focus:ring-1 focus:ring-brown outline-none font-bold text-sm text-dark text-right transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-brown text-white rounded-lg font-black shadow hover:bg-brown/90 transition-all flex items-center justify-center gap-2 disabled:opacity-70 text-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  جاري إرسال الرابط...
                </>
              ) : (
                "إرسال رابط إعادة التعيين"
              )}
            </button>

          </form>
        )}

        {/* الفوتر الأسفل */}
        <p className="text-center text-xs text-brown font-bold mt-6">
          تذكرت كلمة المرور؟{" "}
          <Link to="/login" className="text-dark font-black hover:underline">
            تسجيل الدخول من هنا
          </Link>
        </p>

      </div>
    </div>
  );
}