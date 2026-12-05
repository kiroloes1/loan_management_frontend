import React, { useMemo } from "react";
import { useSystemSettings } from "../context/shareInfo";

/*
  الألوان من الثيم (SystemSettingsProvider):
  --primary / --secondary / --accent / --background
*/

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap');

.ft-root {
  --p: var(--primary, #0A2947);
  --s: var(--secondary, #8B5E3C);
  --bg: var(--background, #F3E4C9);
  --bg90: color-mix(in srgb, var(--bg) 90%, transparent);
  --bg70: color-mix(in srgb, var(--bg) 70%, transparent);
  --bg50: color-mix(in srgb, var(--bg) 50%, transparent);
  --bg40: color-mix(in srgb, var(--bg) 40%, transparent);
  --bg30: color-mix(in srgb, var(--bg) 30%, transparent);
  --bg25: color-mix(in srgb, var(--bg) 25%, transparent);
}

.ft-verse { font-family: 'Amiri', 'Traditional Arabic', serif; }
`;

/*
  الآيات (ترجمة سميث وفان دايك). تتغير الآية يوميًا.
  عدّل القائمة زي ما تحب.
*/
const VERSES = [
  {
    text: "سَعِيدٌ هُوَ الرَّجُلُ الَّذِي يَتَرَأَّفُ وَيُقْرِضُ. يُدَبِّرُ أُمُورَهُ بِالْحَقِّ.",
    ref: "مزمور ١١٢ : ٥",
  },
  {
    text: "مَنْ يَرْحَمُ الْفَقِيرَ يُقْرِضُ الرَّبَّ، وَعَنْ مَعْرُوفِهِ يُجَازِيهِ.",
    ref: "أمثال ١٩ : ١٧",
  },
  {
    text: "الصِّدِّيقُ يَتَرَأَّفُ وَيُعْطِي.",
    ref: "مزمور ٣٧ : ٢١",
  },
  {
    text: "وَلكِنْ لِيَكُنْ كُلُّ شَيْءٍ بِلِيَاقَةٍ وَحَسَبِ تَرْتِيبٍ.",
    ref: "١ كورنثوس ١٤ : ٤٠",
  },
  {
    text: "لاَ تَكُونُوا مَدْيُونِينَ لأَحَدٍ بِشَيْءٍ، إِلاَّ بِأَنْ يُحِبَّ بَعْضُكُمْ بَعْضًا.",
    ref: "رومية ١٣ : ٨",
  },
];

function Cross({ size = 16, className = "" }) {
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

function Footer() {
  const currentYear = new Date().getFullYear();
  const { settings } = useSystemSettings();

  const name = settings?.churchName || settings?.factoryName || "المطرانية";

  // آية مختلفة كل يوم
  const verse = useMemo(() => {
    const dayNumber = Math.floor(Date.now() / 86400000);
    return VERSES[dayNumber % VERSES.length];
  }, []);

  return (
    <footer
      className="ft-root no-print mt-auto w-full bg-[color:var(--p)] text-[color:var(--bg)] py-12 sm:py-16 border-t-4 border-double border-[color:var(--s)]"
      dir="rtl"
    >
      <style>{styles}</style>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* الآية */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="flex items-center gap-4 w-full max-w-md mb-6 text-[color:var(--bg50)]">
            <span className="flex-1 border-t border-[color:var(--bg25)]" />
            <Cross size={18} />
            <span className="flex-1 border-t border-[color:var(--bg25)]" />
          </div>

          <blockquote className="ft-verse text-2xl sm:text-3xl leading-loose max-w-2xl text-[color:var(--bg90)]">
            {verse.text}
          </blockquote>
          <p className="text-sm text-[color:var(--bg70)] mt-3 font-semibold">
            {verse.ref}
          </p>
        </div>

{/* القسم العلوي: الهوية */}
<div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-6 text-center sm:text-right pt-8 border-t border-[color:var(--bg25)]">
  <div className="flex flex-col">
    <h3 className="font-extrabold text-lg sm:text-xl tracking-wide">
      {name}
    </h3>
    <p className="text-[color:var(--bg70)] text-xs mt-1">
      لخدمة وتنظيم العمل الكنسي
    </p>
  </div>

</div>

        {/* القسم السفلي: الحقوق والمطور */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* حقوق النشر */}
          <p className="text-[color:var(--bg50)] text-xs sm:text-sm font-medium order-first md:order-none text-center">
            © {currentYear} جميع الحقوق محفوظة لـ{" "}
            <span className="text-[color:var(--bg)] font-bold">{name}</span>
          </p>

          {/* بيانات المبرمج */}
          <div className="flex flex-col items-center md:items-end gap-0.5">
            <div
              className="text-[10px] text-[color:var(--bg40)] font-bold tracking-[1.5px] uppercase"
              dir="ltr"
            >
              Developed by{" "}
              <span className="text-[color:var(--bg70)] font-extrabold">
                Kiroloes Reda
              </span>
            </div>
            <div
              className="text-[9px] text-[color:var(--bg30)] font-semibold tracking-wider"
              dir="ltr"
            >
              01270857659
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;