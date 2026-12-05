import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Undo2 } from "lucide-react";

/*
  الألوان من الثيم (نفس متغيرات SystemSettingsProvider):
  --primary / --secondary / --accent / --background
*/

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

.nf-root {
  --p: var(--primary, #0A2947);
  --s: var(--secondary, #8B5E3C);
  --a: var(--accent, #8B5E3C);
  --bg: var(--background, #F3E4C9);
  --p70: color-mix(in srgb, var(--p) 70%, transparent);
  --p25: color-mix(in srgb, var(--p) 25%, transparent);
}

.nf-heading { font-family: 'Amiri', 'Traditional Arabic', serif; }

.nf-root a:focus-visible,
.nf-root button:focus-visible {
  outline: 2px solid var(--a);
  outline-offset: 3px;
}
`;

function Cross({ size = 24, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="currentColor"
    >
      <rect x="10" y="2" width="4" height="20" />
      <rect x="2" y="10" width="20" height="4" />
    </svg>
  );
}

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div
      className="nf-root flex flex-col items-center justify-center min-h-screen bg-[color:var(--bg)] p-6 text-center"
      dir="rtl"
    >
      <style>{styles}</style>

      {/* الشعار: صليب داخل إطار مزدوج */}
      <div className="mb-8 w-28 h-28 rounded-md border-4 border-double border-[color:var(--s)] flex items-center justify-center text-[color:var(--p)]">
        <Cross size={48} />
      </div>

      <h1 className="nf-heading text-8xl md:text-9xl font-bold text-[color:var(--p)] leading-none">
        404
      </h1>

      <div className="w-24 border-t-4 border-double border-[color:var(--s)] my-6" />

      <h2 className="nf-heading text-3xl font-bold text-[color:var(--p)] mb-3">
        الصفحة غير موجودة
      </h2>

      <p className="text-[color:var(--p70)] mb-10 max-w-md leading-loose">
        عذرًا، لم نتمكن من العثور على الصفحة المطلوبة. ربما تم نقلها أو حذفها،
        أو أن الرابط غير صحيح. يُرجى العودة إلى الصفحة الرئيسية لنظام القروض
        بالمطرانية.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs sm:max-w-none justify-center">
        <Link
          to="/"
          className="flex items-center justify-center gap-2 bg-[color:var(--p)] text-[color:var(--bg)] px-8 py-3 rounded-md font-bold hover:brightness-110 transition"
        >
          العودة إلى الرئيسية
          <ArrowRight size={18} className="rotate-180" />
        </Link>

        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center justify-center gap-2 border border-[color:var(--p25)] text-[color:var(--p)] px-8 py-3 rounded-md font-semibold hover:bg-white transition"
        >
          <Undo2 size={18} />
          الصفحة السابقة
        </button>
      </div>
    </div>
  );
}