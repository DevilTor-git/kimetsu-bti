// 视觉辅助数据：头像未生成时用 emoji + 主题色占位（不属于 XBTI 契约，纯扩展）
export const THEME = {
  primary: '#6E4B7E',
  gold: '#C9A227',
  ink: '#2B2B33',
};

export const TYPE_BRANDING = {
  MAOMAO: { emoji: '🧪', color: '#4F8A6B' },
  JINSHI: { emoji: '🪭', color: '#8C5A9E' },
  GYOKU: { emoji: '🌸', color: '#D4738F' },
  ADUO: { emoji: '🏹', color: '#B5651D' },
  LIHUA: { emoji: '❄️', color: '#5B7BA8' },
  LISHU: { emoji: '🎐', color: '#9C8AA5' },
  LANLAN: { emoji: '🗣️', color: '#D99A2B' },
  GAOSHU: { emoji: '🗝️', color: '#5F6B73' },
  RAKAN: { emoji: '🃏', color: '#8E3B46' },
  LUOMEN: { emoji: '🌿', color: '#6D8B5A' },
  TASTER: { emoji: '🥢', color: '#7A8B99' },
  APPREN: { emoji: '📜', color: '#C08A3E' },
  SLEUTH: { emoji: '👁️', color: '#4A5C7A' },
  PHYSIC: { emoji: '🩺', color: '#3F7A6D' },
  MERCH: { emoji: '💰', color: '#B8892F' },
  MIKADO: { emoji: '👑', color: '#B1123C' },
  NEWBIE: { emoji: '🌱', color: '#7C9A6D' },
};

export function brandingOf(code) {
  return TYPE_BRANDING[code] || { emoji: '✨', color: THEME.primary };
}
