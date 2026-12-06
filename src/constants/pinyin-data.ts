export interface PinyinLetter {
  char: string
  pinyin: string
  exampleChar: string
  examplePinyin: string
  tip: string
  group: string
}

export interface SyllableCard {
  id: string
  plain: string
  tone: 1 | 2 | 3 | 4
  word: string
  meaning: string
  kind: 'two-part' | 'whole'
  initial?: string
  final?: string
  audioKey: string
}

/* -------------------------------------------------------------------------- */
/*  声母：23 个                                                                */
/* -------------------------------------------------------------------------- */

export const INITIALS: PinyinLetter[] = [
  { char: 'b', pinyin: 'bō', exampleChar: '波', examplePinyin: 'bō', group: '唇音', tip: '双唇轻轻一碰，像吹泡泡一样放开。' },
  { char: 'p', pinyin: 'pō', exampleChar: '坡', examplePinyin: 'pō', group: '唇音', tip: '双唇闭紧，突然放开，送出一口气。' },
  { char: 'm', pinyin: 'mō', exampleChar: '摸', examplePinyin: 'mō', group: '唇音', tip: '双唇闭合，声音从鼻子里出来。' },
  { char: 'f', pinyin: 'fó', exampleChar: '佛', examplePinyin: 'fó', group: '唇音', tip: '上牙轻碰下唇，让气流从缝隙里出来。' },
  { char: 'd', pinyin: 'dé', exampleChar: '得', examplePinyin: 'dé', group: '舌尖音', tip: '舌尖抵住上牙床，再轻轻弹开。' },
  { char: 't', pinyin: 'tè', exampleChar: '特', examplePinyin: 'tè', group: '舌尖音', tip: '和 d 一样，但要送出一口气。' },
  { char: 'n', pinyin: 'nè', exampleChar: '讷', examplePinyin: 'nè', group: '舌尖音', tip: '舌尖抵住上牙床，声音从鼻子出来。' },
  { char: 'l', pinyin: 'lè', exampleChar: '勒', examplePinyin: 'lè', group: '舌尖音', tip: '舌尖抵住上牙床，气流从舌头两边出来。' },
  { char: 'g', pinyin: 'gē', exampleChar: '哥', examplePinyin: 'gē', group: '舌根音', tip: '舌根抬起，轻轻碰一下软腭。' },
  { char: 'k', pinyin: 'kē', exampleChar: '科', examplePinyin: 'kē', group: '舌根音', tip: '和 g 一样，但要送出一口气。' },
  { char: 'h', pinyin: 'hē', exampleChar: '喝', examplePinyin: 'hē', group: '舌根音', tip: '舌根靠近软腭，让气流摩擦出来。' },
  { char: 'j', pinyin: 'jī', exampleChar: '鸡', examplePinyin: 'jī', group: '舌面音', tip: '舌面贴住硬腭，嘴角向两边展开。' },
  { char: 'q', pinyin: 'qī', exampleChar: '七', examplePinyin: 'qī', group: '舌面音', tip: '和 j 一样，但要送出一口气。' },
  { char: 'x', pinyin: 'xī', exampleChar: '西', examplePinyin: 'xī', group: '舌面音', tip: '舌面靠近硬腭，让气流轻轻摩擦出来。' },
  { char: 'zh', pinyin: 'zhī', exampleChar: '知', examplePinyin: 'zhī', group: '翘舌音', tip: '舌尖翘起来，抵住上牙床后面。' },
  { char: 'ch', pinyin: 'chī', exampleChar: '吃', examplePinyin: 'chī', group: '翘舌音', tip: '和 zh 一样，但要送出一口气。' },
  { char: 'sh', pinyin: 'shī', exampleChar: '诗', examplePinyin: 'shī', group: '翘舌音', tip: '舌尖翘起来，靠近上牙床后面。' },
  { char: 'r', pinyin: 'rì', exampleChar: '日', examplePinyin: 'rì', group: '翘舌音', tip: '舌尖翘起来，声音从中间摩擦出来。' },
  { char: 'z', pinyin: 'zī', exampleChar: '资', examplePinyin: 'zī', group: '平舌音', tip: '舌尖平放，抵住上牙背。' },
  { char: 'c', pinyin: 'cī', exampleChar: '雌', examplePinyin: 'cī', group: '平舌音', tip: '和 z 一样，但要送出一口气。' },
  { char: 's', pinyin: 'sī', exampleChar: '丝', examplePinyin: 'sī', group: '平舌音', tip: '舌尖平放，让气流从缝隙里出来。' },
  { char: 'y', pinyin: 'yī', exampleChar: '衣', examplePinyin: 'yī', group: '半元音', tip: '嘴角向两边展开，读音和 i 很像。' },
  { char: 'w', pinyin: 'wū', exampleChar: '乌', examplePinyin: 'wū', group: '半元音', tip: '嘴唇收圆，读音和 u 很像。' },
]

/* -------------------------------------------------------------------------- */
/*  韵母：24 个                                                                */
/* -------------------------------------------------------------------------- */

export const FINALS: PinyinLetter[] = [
  { char: 'a', pinyin: 'ā', exampleChar: '啊', examplePinyin: 'ā', group: '单韵母', tip: '嘴巴张大，声音响亮。' },
  { char: 'o', pinyin: 'ō', exampleChar: '喔', examplePinyin: 'ō', group: '单韵母', tip: '嘴巴圆圆，舌头往后缩。' },
  { char: 'e', pinyin: 'ē', exampleChar: '鹅', examplePinyin: 'é', group: '单韵母', tip: '嘴巴扁扁，舌头往后缩。' },
  { char: 'i', pinyin: 'ī', exampleChar: '衣', examplePinyin: 'yī', group: '单韵母', tip: '嘴角向两边展开，牙齿对齐。' },
  { char: 'u', pinyin: 'ū', exampleChar: '乌', examplePinyin: 'wū', group: '单韵母', tip: '嘴唇收圆，向前突出。' },
  { char: 'ü', pinyin: 'ǖ', exampleChar: '鱼', examplePinyin: 'yú', group: '单韵母', tip: '嘴唇撮圆，像吹口哨，舌头向前。' },
  { char: 'ai', pinyin: 'āi', exampleChar: '哀', examplePinyin: 'āi', group: '复韵母', tip: '从 a 快速滑到 i，一口气读完。' },
  { char: 'ei', pinyin: 'ēi', exampleChar: '诶', examplePinyin: 'ēi', group: '复韵母', tip: '从 e 快速滑到 i。' },
  { char: 'ui', pinyin: 'uī', exampleChar: '威', examplePinyin: 'wēi', group: '复韵母', tip: '从 u 快速滑到 i，中间不要断开。' },
  { char: 'ao', pinyin: 'āo', exampleChar: '凹', examplePinyin: 'āo', group: '复韵母', tip: '从 a 快速滑到 o，嘴巴由大到圆。' },
  { char: 'ou', pinyin: 'ōu', exampleChar: '欧', examplePinyin: 'ōu', group: '复韵母', tip: '从 o 快速滑到 u，嘴唇收圆。' },
  { char: 'iu', pinyin: 'iū', exampleChar: '优', examplePinyin: 'yōu', group: '复韵母', tip: '从 i 快速滑到 u，中间不要断开。' },
  { char: 'ie', pinyin: 'iē', exampleChar: '耶', examplePinyin: 'yē', group: '复韵母', tip: '从 i 快速滑到 e，嘴角保持展开。' },
  { char: 'üe', pinyin: 'üē', exampleChar: '约', examplePinyin: 'yuē', group: '复韵母', tip: '从 ü 快速滑到 e，嘴唇由圆变扁。' },
  { char: 'er', pinyin: 'ēr', exampleChar: '耳', examplePinyin: 'ěr', group: '复韵母', tip: '舌尖卷起来，像说“儿”一样。' },
  { char: 'an', pinyin: 'ān', exampleChar: '安', examplePinyin: 'ān', group: '前鼻韵母', tip: '发完 a 后，舌尖抵住上牙床，把音收到鼻子里。' },
  { char: 'en', pinyin: 'ēn', exampleChar: '恩', examplePinyin: 'ēn', group: '前鼻韵母', tip: '发完 e 后，舌尖抵住上牙床，声音从鼻子出来。' },
  { char: 'in', pinyin: 'īn', exampleChar: '因', examplePinyin: 'yīn', group: '前鼻韵母', tip: '发完 i 后，舌尖抵住上牙床，声音从鼻子出来。' },
  { char: 'un', pinyin: 'ūn', exampleChar: '温', examplePinyin: 'wēn', group: '前鼻韵母', tip: '发完 u 后，舌尖抵住上牙床，声音从鼻子出来。' },
  { char: 'ün', pinyin: 'ǖn', exampleChar: '晕', examplePinyin: 'yūn', group: '前鼻韵母', tip: '嘴唇撮圆，发完 ü 后把音收到鼻子里。' },
  { char: 'ang', pinyin: 'āng', exampleChar: '昂', examplePinyin: 'áng', group: '后鼻韵母', tip: '嘴巴张大，声音往鼻腔后面送。' },
  { char: 'eng', pinyin: 'ēng', exampleChar: '风', examplePinyin: 'fēng', group: '后鼻韵母', tip: '发 e 时舌根抬起，声音从鼻子出来。' },
  { char: 'ing', pinyin: 'īng', exampleChar: '英', examplePinyin: 'yīng', group: '后鼻韵母', tip: '发 i 时舌根抬起，声音从鼻子出来。' },
  { char: 'ong', pinyin: 'ōng', exampleChar: '翁', examplePinyin: 'wēng', group: '后鼻韵母', tip: '嘴唇收圆，声音从鼻子后面出来。' },
]

/* -------------------------------------------------------------------------- */
/*  整体认读音节：16 个                                                        */
/* -------------------------------------------------------------------------- */

export const WHOLE_SYLLABLES: PinyinLetter[] = [
  { char: 'zhi', pinyin: 'zhī', exampleChar: '知', examplePinyin: 'zhī', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'chi', pinyin: 'chī', exampleChar: '吃', examplePinyin: 'chī', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'shi', pinyin: 'shī', exampleChar: '诗', examplePinyin: 'shī', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'ri', pinyin: 'rì', exampleChar: '日', examplePinyin: 'rì', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'zi', pinyin: 'zī', exampleChar: '资', examplePinyin: 'zī', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'ci', pinyin: 'cī', exampleChar: '雌', examplePinyin: 'cī', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'si', pinyin: 'sī', exampleChar: '丝', examplePinyin: 'sī', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'yi', pinyin: 'yī', exampleChar: '衣', examplePinyin: 'yī', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'wu', pinyin: 'wū', exampleChar: '乌', examplePinyin: 'wū', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'yu', pinyin: 'yū', exampleChar: '鱼', examplePinyin: 'yú', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'ye', pinyin: 'yē', exampleChar: '爷', examplePinyin: 'yé', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'yue', pinyin: 'yuē', exampleChar: '月', examplePinyin: 'yuè', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'yuan', pinyin: 'yuán', exampleChar: '元', examplePinyin: 'yuán', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'yin', pinyin: 'yīn', exampleChar: '音', examplePinyin: 'yīn', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'yun', pinyin: 'yún', exampleChar: '云', examplePinyin: 'yún', group: '整体认读', tip: '整体认读，不要拆开拼。' },
  { char: 'ying', pinyin: 'yīng', exampleChar: '鹰', examplePinyin: 'yīng', group: '整体认读', tip: '整体认读，不要拆开拼。' },
]

/* -------------------------------------------------------------------------- */
/*  可拼读音节                                                                 */
/* -------------------------------------------------------------------------- */

/** 两拼音节（声母 + 韵母），全部配有本地音频 */
export const SPELLING_COMBOS: SyllableCard[] = [
  { id: 'ba', plain: 'ba', tone: 1, word: '八', meaning: '数字八', kind: 'two-part', initial: 'b', final: 'a', audioKey: 'ba1' },
  { id: 'bo', plain: 'bo', tone: 1, word: '波', meaning: '水波', kind: 'two-part', initial: 'b', final: 'o', audioKey: 'bo1' },
  { id: 'ma', plain: 'ma', tone: 1, word: '妈', meaning: '妈妈', kind: 'two-part', initial: 'm', final: 'a', audioKey: 'ma1' },
  { id: 'mi', plain: 'mi', tone: 2, word: '迷', meaning: '迷路', kind: 'two-part', initial: 'm', final: 'i', audioKey: 'mi2' },
  { id: 'da', plain: 'da', tone: 4, word: '大', meaning: '大小', kind: 'two-part', initial: 'd', final: 'a', audioKey: 'da4' },
  { id: 'la', plain: 'la', tone: 1, word: '拉', meaning: '拉手', kind: 'two-part', initial: 'l', final: 'a', audioKey: 'la1' },
  { id: 'ge', plain: 'ge', tone: 1, word: '歌', meaning: '唱歌', kind: 'two-part', initial: 'g', final: 'e', audioKey: 'ge1' },
  { id: 'he', plain: 'he', tone: 1, word: '喝', meaning: '喝水', kind: 'two-part', initial: 'h', final: 'e', audioKey: 'he1' },
  { id: 'ji', plain: 'ji', tone: 1, word: '鸡', meaning: '小鸡', kind: 'two-part', initial: 'j', final: 'i', audioKey: 'ji1' },
  { id: 'qi', plain: 'qi', tone: 1, word: '七', meaning: '数字七', kind: 'two-part', initial: 'q', final: 'i', audioKey: 'qi1' },
  { id: 'xi', plain: 'xi', tone: 1, word: '西', meaning: '西方', kind: 'two-part', initial: 'x', final: 'i', audioKey: 'xi1' },
  { id: 'zhu', plain: 'zhu', tone: 1, word: '猪', meaning: '小猪', kind: 'two-part', initial: 'zh', final: 'u', audioKey: 'zhu1' },
  { id: 'cha', plain: 'cha', tone: 2, word: '茶', meaning: '茶叶', kind: 'two-part', initial: 'ch', final: 'a', audioKey: 'cha2' },
  { id: 'shu', plain: 'shu', tone: 1, word: '书', meaning: '书本', kind: 'two-part', initial: 'sh', final: 'u', audioKey: 'shu1' },
  { id: 'fa', plain: 'fa', tone: 1, word: '发', meaning: '发芽', kind: 'two-part', initial: 'f', final: 'a', audioKey: 'fa1' },
  { id: 'hu', plain: 'hu', tone: 3, word: '虎', meaning: '老虎', kind: 'two-part', initial: 'h', final: 'u', audioKey: 'hu3' },
  { id: 'tu', plain: 'tu', tone: 4, word: '兔', meaning: '兔子', kind: 'two-part', initial: 't', final: 'u', audioKey: 'tu4' },
  { id: 'niu', plain: 'niu', tone: 2, word: '牛', meaning: '水牛', kind: 'two-part', initial: 'n', final: 'iu', audioKey: 'niu2' },
  { id: 'long', plain: 'long', tone: 2, word: '龙', meaning: '龙舟', kind: 'two-part', initial: 'l', final: 'ong', audioKey: 'long2' },
  { id: 'she', plain: 'she', tone: 2, word: '蛇', meaning: '小蛇', kind: 'two-part', initial: 'sh', final: 'e', audioKey: 'she2' },
]

/** 整体认读音节卡（用于听音测验） */
export const WHOLE_CARDS: SyllableCard[] = [
  { id: 'zhi', plain: 'zhi', tone: 1, word: '知', meaning: '知道', kind: 'whole', audioKey: 'zhi1' },
  { id: 'chi', plain: 'chi', tone: 1, word: '吃', meaning: '吃饭', kind: 'whole', audioKey: 'chi1' },
  { id: 'shi', plain: 'shi', tone: 1, word: '诗', meaning: '古诗', kind: 'whole', audioKey: 'shi1' },
  { id: 'ri', plain: 'ri', tone: 4, word: '日', meaning: '日出', kind: 'whole', audioKey: 'ri4' },
  { id: 'zi', plain: 'zi', tone: 4, word: '字', meaning: '汉字', kind: 'whole', audioKey: 'zi4' },
  { id: 'ci', plain: 'ci', tone: 2, word: '词', meaning: '词语', kind: 'whole', audioKey: 'ci2' },
  { id: 'si', plain: 'si', tone: 1, word: '丝', meaning: '丝线', kind: 'whole', audioKey: 'si1' },
  { id: 'yi', plain: 'yi', tone: 1, word: '衣', meaning: '衣服', kind: 'whole', audioKey: 'yi1' },
  { id: 'wu', plain: 'wu', tone: 1, word: '乌', meaning: '乌鸦', kind: 'whole', audioKey: 'wu1' },
  { id: 'yu', plain: 'yu', tone: 2, word: '鱼', meaning: '小鱼', kind: 'whole', audioKey: 'yu2' },
  { id: 'ye', plain: 'ye', tone: 2, word: '爷', meaning: '爷爷', kind: 'whole', audioKey: 'ye2' },
  { id: 'yue', plain: 'yue', tone: 4, word: '月', meaning: '月亮', kind: 'whole', audioKey: 'yue4' },
  { id: 'yuan', plain: 'yuan', tone: 2, word: '元', meaning: '元宝', kind: 'whole', audioKey: 'yuan2' },
  { id: 'yin', plain: 'yin', tone: 1, word: '音', meaning: '音乐', kind: 'whole', audioKey: 'yin1' },
  { id: 'yun', plain: 'yun', tone: 2, word: '云', meaning: '白云', kind: 'whole', audioKey: 'yun2' },
  { id: 'ying', plain: 'ying', tone: 1, word: '鹰', meaning: '老鹰', kind: 'whole', audioKey: 'ying1' },
]

/** 听音测验题库：两拼音节 + 整体认读音节 */
export const QUIZ_SYLLABLES: SyllableCard[] = [...SPELLING_COMBOS, ...WHOLE_CARDS]
