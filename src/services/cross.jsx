export function CopticCross({
    size = 24,
    strokeWidth = 2,
    className = "",
    color = "currentColor"
}) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`inline-block shrink-0 ${className}`}
            style={{ color }}
            aria-hidden="true"
        >
            {/* المحور الرأسي */}
            <line
                x1="16"
                y1="2.5"
                x2="16"
                y2="29.5"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
            />
            {/* المحور الأفقي */}
            <line
                x1="3.5"
                y1="14.5"
                x2="28.5"
                y2="14.5"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
            />

            {/* أطراف الصليب القبطي الثلاثية */}
            {/* الطرف العلوي */}
            <path
                d="M12.5 5.5L16 2.5L19.5 5.5M13.5 8L16 5.5L18.5 8"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* الطرف السفلي */}
            <path
                d="M12.5 26.5L16 29.5L19.5 26.5M13.5 24L16 26.5L18.5 24"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* الطرف الأيمن */}
            <path
                d="M25.5 11L28.5 14.5L25.5 18M23 12L25.5 14.5L23 17"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* الطرف الأيسر */}
            <path
                d="M6.5 11L3.5 14.5L6.5 18M9 12L6.5 14.5L9 17"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
            />

            {/* صليب صغير في المنتصف */}
            <line
                x1="16"
                y1="12.2"
                x2="16"
                y2="16.8"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
            />
            <line
                x1="13.7"
                y1="14.5"
                x2="18.3"
                y2="14.5"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                strokeLinecap="round"
            />
        </svg>
    );
}