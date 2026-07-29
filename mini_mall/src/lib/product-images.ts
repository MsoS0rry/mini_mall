/**
 * 根据商品名称和分类生成卡通风格 SVG 占位图。
 * 每件商品根据其名称哈希分配独特的颜色和图案，保证同一商品始终显示相同图片。
 */

const CATEGORY_COLORS: Record<string, { bg: string; accent: string; dot: string }> = {
  服装: { bg: "#fde2e4", accent: "#e17055", dot: "#fab1a0" },
  数码: { bg: "#dfe6e9", accent: "#2d3436", dot: "#636e72" },
  食品: { bg: "#ffeaa7", accent: "#fdcb6e", dot: "#e17055" },
  家居: { bg: "#d5e8d4", accent: "#00b894", dot: "#55efc4" },
};

const DEFAULT_COLORS = { bg: "#e8d5f5", accent: "#6c5ce7", dot: "#a29bfe" };

const PRODUCT_EMOJIS: Record<string, string> = {
  T恤: "👕",
  牛仔裤: "👖",
  风衣: "🧥",
  运动鞋: "👟",
  连衣裙: "👗",
  卫衣: "🧥",
  阔腿裤: "👖",
  衬衫: "👔",
  耳机: "🎧",
  键盘: "⌨️",
  快充线: "🔌",
  音箱: "🔊",
  手环: "⌚",
  鼠标垫: "🖱️",
  显示器: "🖥️",
  自拍杆: "🤳",
  坚果: "🥜",
  龙井: "🍵",
  巧克力: "🍫",
  普洱茶: "🫖",
  啤酒: "🍺",
  杂粮: "🌾",
  大枣: "🫐",
  牛奶: "🥛",
  枕头: "🛏️",
  台灯: "💡",
  四件套: "🛌",
  保温壶: "🫗",
  地毯: "🧶",
  餐具: "🍽️",
  收纳箱: "📦",
  加湿器: "💧",
  default: "📦",
};

/** 简单的字符串哈希，用于给同一商品分配一致的图案旋转角度 */
function hashName(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (Math.imul(31, h) + name.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** 从商品名中匹配最合适的 emoji */
function getEmoji(name: string): string {
  for (const [keyword, emoji] of Object.entries(PRODUCT_EMOJIS)) {
    if (name.includes(keyword)) return emoji;
  }
  return PRODUCT_EMOJIS.default;
}

/** 根据分类获取配色 */
function getColors(categoryName?: string) {
  if (categoryName && CATEGORY_COLORS[categoryName]) {
    return CATEGORY_COLORS[categoryName];
  }
  return DEFAULT_COLORS;
}

/**
 * 生成卡通风格 SVG 占位图 data URI。
 * @param productName 商品名
 * @param categoryName 分类名（可选，影响配色）
 * @param size 图片尺寸（正方形）
 */
export function generateProductImage(
  productName: string,
  categoryName?: string,
  size: number = 400
): string {
  const emoji = getEmoji(productName);
  const colors = getColors(categoryName);
  const seed = hashName(productName);

  // 根据哈希生成一些变化：装饰圆的位置、大小
  const circle1Cx = 60 + (seed % 30);
  const circle1Cy = 55 + ((seed * 7) % 30);
  const circle2Cx = 82 + ((seed * 3) % 12);
  const circle2Cy = 78 + ((seed * 5) % 15);
  const emojiSize = size * 0.28;
  const fontSize = size * 0.11;
  const labelY = size * 0.82;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <radialGradient id="bg" cx="40%" cy="35%" r="70%">
      <stop offset="0%" stop-color="white" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="${colors.bg}"/>
    </radialGradient>
  </defs>
  <!-- 背景 -->
  <rect width="${size}" height="${size}" fill="url(#bg)" rx="${size * 0.06}"/>
  <!-- 装饰圆 -->
  <circle cx="${circle1Cx}%" cy="${circle1Cy}%" r="${size * 0.14}" fill="${colors.dot}" opacity="0.25"/>
  <circle cx="${circle2Cx}%" cy="${circle2Cy}%" r="${size * 0.08}" fill="${colors.accent}" opacity="0.15"/>
  <!-- 装饰点 -->
  <circle cx="${15 + (seed % 8)}%" cy="${70 + (seed % 18)}%" r="${size * 0.015}" fill="${colors.accent}" opacity="0.2"/>
  <circle cx="${78 + (seed % 10)}%" cy="${18 + (seed % 15)}%" r="${size * 0.02}" fill="${colors.accent}" opacity="0.2"/>
  <circle cx="${25 + (seed % 60)}%" cy="${88 + (seed % 8)}%" r="${size * 0.012}" fill="${colors.accent}" opacity="0.15"/>
  <!-- emoji -->
  <text x="50%" y="52%" text-anchor="middle" dominant-baseline="central" font-size="${emojiSize}" font-family="system-ui, sans-serif">${emoji}</text>
  <!-- 商品名短标签 -->
  <text x="50%" y="${labelY}" text-anchor="middle" font-size="${fontSize}" font-family="system-ui, sans-serif" font-weight="600" fill="${colors.accent}" opacity="0.7">${productName.slice(0, 8)}</text>
</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** 全局默认占位图 */
export const PLACEHOLDER_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect width="400" height="400" fill="#f1f2f6"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="80" font-family="system-ui">📦</text></svg>`
)}`;
