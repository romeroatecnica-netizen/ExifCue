import type { TranslationBundle } from '../i18n/translations';

interface ExifCueSvgProps {
  t: TranslationBundle;
  isRtl: boolean;
}

export function ExifCueSvg({ t, isRtl }: ExifCueSvgProps) {
  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 860 124"
        role="img"
        aria-label={`${t.svgStep1Title} -> ${t.svgStep2Title} -> ${t.svgStep3Title}`}
        className="w-full min-w-[640px] h-auto select-none"
      >
        <defs>
          <marker
            id="exifcue-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#1E40AF" />
          </marker>
        </defs>

        {/* Outer Memory Boundary */}
        <rect
          x="4"
          y="4"
          width="852"
          height="116"
          rx="10"
          fill="#F8FAFC"
          stroke="#CBD5E1"
          strokeWidth="1"
          strokeDasharray="4 4"
        />

        {/* Step 1 */}
        <g transform={isRtl ? 'translate(604, 20)' : 'translate(24, 20)'}>
          <rect
            x="0"
            y="0"
            width="232"
            height="84"
            rx="8"
            fill="#FFFFFF"
            stroke="#E2E8F0"
            strokeWidth="1.2"
          />
          <rect x="14" y="16" width="32" height="32" rx="6" fill="#EFF6FF" />
          <path
            d="M24 24h8l5 5v11a1.5 1.5 0 0 1-1.5 1.5h-11.5a1.5 1.5 0 0 1-1.5-1.5v-14.5a1.5 1.5 0 0 1 1.5-1.5z"
            fill="none"
            stroke="#1E40AF"
            strokeWidth="1.6"
          />
          <path d="M32 24v5h5" fill="none" stroke="#1E40AF" strokeWidth="1.6" />
          <text
            x="56"
            y="30"
            fill="#0F172A"
            fontSize="13"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {t.svgStep1Title}
          </text>
          <text
            x="56"
            y="49"
            fill="#475569"
            fontSize="11.5"
            fontFamily="JetBrains Mono, monospace"
          >
            {t.svgStep1Sub}
          </text>
          <text x="14" y="70" fill="#64748B" fontSize="10.5" fontFamily="DM Sans, sans-serif">
            JPG · PNG · WebP
          </text>
        </g>

        {/* Connector 1 -> 2 */}
        <line
          x1={isRtl ? '600' : '260'}
          y1="62"
          x2={isRtl ? '554' : '306'}
          y2="62"
          stroke="#1E40AF"
          strokeWidth="1.8"
          markerEnd="url(#exifcue-arrow)"
        />

        {/* Step 2 */}
        <g transform="translate(314, 20)">
          <rect
            x="0"
            y="0"
            width="232"
            height="84"
            rx="8"
            fill="#FFFFFF"
            stroke="#1E40AF"
            strokeWidth="1.4"
          />
          <rect x="14" y="16" width="32" height="32" rx="6" fill="#FEF3C7" />
          <path
            d="M30 22l7 3v5.5c0 4.5-3 8.4-7 9.8-4-1.4-7-5.3-7-9.8V25l7-3z"
            fill="none"
            stroke="#D97706"
            strokeWidth="1.6"
          />
          <circle cx="30" cy="31" r="2.2" fill="#D97706" />
          <text
            x="56"
            y="30"
            fill="#0F172A"
            fontSize="13"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {t.svgStep2Title}
          </text>
          <text
            x="56"
            y="49"
            fill="#475569"
            fontSize="11.5"
            fontFamily="DM Sans, sans-serif"
          >
            {t.svgStep2Sub}
          </text>
          <text x="14" y="70" fill="#1E40AF" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
            TIFF/IFD · XMP · RIFF
          </text>
        </g>

        {/* Connector 2 -> 3 */}
        <line
          x1={isRtl ? '310' : '550'}
          y1="62"
          x2={isRtl ? '264' : '596'}
          y2="62"
          stroke="#1E40AF"
          strokeWidth="1.8"
          markerEnd="url(#exifcue-arrow)"
        />

        {/* Step 3 */}
        <g transform={isRtl ? 'translate(24, 20)' : 'translate(604, 20)'}>
          <rect
            x="0"
            y="0"
            width="232"
            height="84"
            rx="8"
            fill="#FFFFFF"
            stroke="#059669"
            strokeWidth="1.4"
          />
          <rect x="14" y="16" width="32" height="32" rx="6" fill="#ECFDF5" />
          <path
            d="M30 23v11m0 0l-4-4m4 4l4-4M23 38h14"
            fill="none"
            stroke="#059669"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="56"
            y="30"
            fill="#0F172A"
            fontSize="13"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {t.svgStep3Title}
          </text>
          <text
            x="56"
            y="49"
            fill="#475569"
            fontSize="11.5"
            fontFamily="DM Sans, sans-serif"
          >
            {t.svgStep3Sub}
          </text>
          <text x="14" y="70" fill="#059669" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
            0 EXIF · 0 GPS · 0 Network
          </text>
        </g>
      </svg>
    </div>
  );
}
