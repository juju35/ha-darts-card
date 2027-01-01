// Illustrated 90 px headers (board, cricket, leaderboard) with textured ground bars and zoom button.

export const DT_ICONS = {
  target: "M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12C22,10.84 21.79,9.69 21.39,8.61L19.79,10.21C19.93,10.8 20,11.4 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4C12.6,4 13.2,4.07 13.79,4.21L15.4,2.6C14.31,2.21 13.16,2 12,2M19,2L15,6V7.5L12.45,10.05C12.3,10 12.15,10 12,10A2,2 0 0,0 10,12A2,2 0 0,0 12,14A2,2 0 0,0 14,12C14,11.85 14,11.7 13.95,11.55L16.5,9H18L22,5H19V2M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 18,12H16A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8V6Z",
  expand: "M10,21V19H6.41L10.91,14.5L9.5,13.09L5,17.59V14H3V21H10M14.5,10.91L19,6.41V10H21V3H14V5H17.59L13.09,9.5L14.5,10.91Z",
  collapse: "M19.5,3.09L15,7.59V4H13V11H20V9H16.41L20.91,4.5L19.5,3.09M4,13V15H7.59L3.09,19.5L4.5,20.91L9,16.41V20H11V13H4Z",
};

export const svgPath = (d, cls = "icon") =>
  `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

export function zoomButton(open, t) {
  const label = t(open ? "zoom_out" : "zoom_in");
  return `<button class="zoom" type="button" title="${label}" aria-label="${label}" aria-expanded="${open}">${svgPath(open ? DT_ICONS.collapse : DT_ICONS.expand)}</button>`;
}

export function dartsScene({ layout, night, uid }) {
  const id = (n) => `${uid}${n}`;
  const wall = night ? "#19201c" : "#eef4ef";
  const wood = night ? "#46311f" : "#9c6d3e";

  if (layout === "cricket") {
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <rect width="520" height="82" fill="${wall}"/>
      <g transform="translate(345,16)">
        <rect width="84" height="58" rx="3" fill="#1e293b" stroke="#7c5432" stroke-width="2.5"/>
        <line x1="16" y1="18" x2="28" y2="30" stroke="#f8fafc" stroke-width="2"/>
        <line x1="28" y1="18" x2="16" y2="30" stroke="#f8fafc" stroke-width="2"/>
        <circle cx="52" cy="24" r="7" fill="none" stroke="#3fbf74" stroke-width="2"/>
        <line x1="47" y1="19" x2="57" y2="29" stroke="#3fbf74" stroke-width="1.8"/>
        <line x1="57" y1="19" x2="47" y2="29" stroke="#3fbf74" stroke-width="1.8"/>
      </g>
      <rect y="82" width="520" height="8" fill="${wood}"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
    </svg>`;
  }

  if (layout === "leaderboard") {
    return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <rect width="520" height="82" fill="${wall}"/>
      <g transform="translate(360,22)">
        <rect x="0" y="26" width="28" height="34" fill="#94a3b8"/>
        <rect x="30" y="10" width="32" height="50" fill="#f59e0b"/>
        <rect x="64" y="34" width="28" height="26" fill="#b45309"/>
      </g>
      <rect y="82" width="520" height="8" fill="${wood}"/>
      <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
    </svg>`;
  }

  return `<svg class="scene" viewBox="0 0 520 90" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
    <defs>
      <pattern id="${id("wd")}" width="52" height="8" patternUnits="userSpaceOnUse">
        <rect width="52" height="8" fill="${wood}"/>
        <line x1="0" y1="4" x2="52" y2="4" stroke="${night ? "#302114" : "#80572f"}" stroke-width=".6"/>
      </pattern>
    </defs>
    <rect width="520" height="82" fill="${wall}"/>
    <g transform="translate(390,10)">
      <circle cx="34" cy="34" r="32" fill="#18181b" stroke="#52525b" stroke-width="2"/>
      <circle cx="34" cy="34" r="24" fill="none" stroke="#15803d" stroke-width="3.5"/>
      <circle cx="34" cy="34" r="14" fill="none" stroke="#dc2626" stroke-width="3"/>
      <circle cx="34" cy="34" r="5" fill="#15803d"/>
      <circle cx="34" cy="34" r="2.2" fill="#dc2626"/>
      <!-- Dart -->
      <line x1="56" y1="16" x2="36" y2="32" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/>
      <polygon points="56,16 66,10 62,20" fill="#dc2626"/>
    </g>
    <rect y="82" width="520" height="8" fill="url(#${id("wd")})"/>
    <rect y="82" width="520" height="1" fill="rgba(255,255,255,0.18)"/>
  </svg>`;
}
