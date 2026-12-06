import type { BadgeDefinition } from '@/types'

export const BADGES: BadgeDefinition[] = [
  // 通用
  { id: 'first_login', name: '初次登场', description: '第一次进入学习平台', icon: '🌟', subject: 'general', condition: 'first_login' },
  { id: 'streak_3', name: '三天打卡', description: '连续学习 3 天', icon: '🔥', subject: 'general', condition: 'streak_3' },
  { id: 'streak_7', name: '一周坚持', description: '连续学习 7 天', icon: '💪', subject: 'general', condition: 'streak_7' },
  { id: 'streak_30', name: '月度之星', description: '连续学习 30 天', icon: '⭐', subject: 'general', condition: 'streak_30' },
  { id: 'level_5', name: '小小学霸', description: '达到 5 级', icon: '🎓', subject: 'general', condition: 'level_5' },
  { id: 'level_10', name: '学习达人', description: '达到 10 级', icon: '🏆', subject: 'general', condition: 'level_10' },
  { id: 'challenge_first', name: '挑战新手', description: '完成第一次每日挑战', icon: '🎯', subject: 'general', condition: 'challenge_first' },
  { id: 'challenge_perfect', name: '满分挑战', description: '每日挑战全部答对', icon: '💯', subject: 'general', condition: 'challenge_perfect' },

  // 拼音
  { id: 'pinyin_initials', name: '声母达人', description: '学习全部 23 个声母', icon: '🅰️', subject: 'pinyin', condition: 'pinyin_initials' },
  { id: 'pinyin_finals', name: '韵母达人', description: '学习全部 24 个韵母', icon: '🅱️', subject: 'pinyin', condition: 'pinyin_finals' },
  { id: 'pinyin_spelling', name: '拼读小能手', description: '累计拼对 50 个音节', icon: '🔤', subject: 'pinyin', condition: 'pinyin_spelling' },
  { id: 'pinyin_master', name: '拼音大师', description: '听音测验正确率达到 90%', icon: '👑', subject: 'pinyin', condition: 'pinyin_master' },

  // 数学
  { id: 'math_addsub', name: '加减法小将', description: '完成一轮加减法闯关', icon: '➕', subject: 'math', condition: 'math_addsub' },
  { id: 'math_speed', name: '速算王', description: '60 秒内答对 15 道题', icon: '⚡', subject: 'math', condition: 'math_speed' },
  { id: 'math_streak10', name: '十连对', description: '连续答对 10 道数学题', icon: '🎯', subject: 'math', condition: 'math_streak10' },
  { id: 'math_master', name: '数学大师', description: '完成 10 轮数学练习', icon: '🧮', subject: 'math', condition: 'math_master' },

  // 语文
  { id: 'chinese_stroke10', name: '书写新手', description: '学习 10 个汉字的笔顺', icon: '✍️', subject: 'chinese', condition: 'chinese_stroke10' },
  { id: 'chinese_stroke50', name: '笔顺达人', description: '学习全部 30 个汉字的笔顺', icon: '🖊️', subject: 'chinese', condition: 'chinese_stroke50' },
  { id: 'chinese_idiom10', name: '成语通', description: '读完 10 个成语故事', icon: '📖', subject: 'chinese', condition: 'chinese_idiom10' },
  { id: 'chinese_poem10', name: '诗词达人', description: '读完 10 首古诗', icon: '📜', subject: 'chinese', condition: 'chinese_poem10' },
  { id: 'chinese_master', name: '语文大师', description: '完成笔顺、成语和古诗的全部内容', icon: '🏅', subject: 'chinese', condition: 'chinese_master' },

  // 英语
  { id: 'english_alphabet', name: 'ABC 达人', description: '学完全部 26 个字母', icon: '🔡', subject: 'english', condition: 'english_alphabet' },
  { id: 'english_words20', name: '单词小能手', description: '累计拼出 20 个单词', icon: '📝', subject: 'english', condition: 'english_words20' },
  { id: 'english_words50', name: '词汇达人', description: '累计拼出 50 个单词', icon: '📚', subject: 'english', condition: 'english_words50' },
  { id: 'english_dialog', name: '对话之星', description: '完成 5 次情景对话', icon: '💬', subject: 'english', condition: 'english_dialog' },
  { id: 'english_master', name: '英语大师', description: '单词拼写正确率达到 90%', icon: '🌍', subject: 'english', condition: 'english_master' },
]
