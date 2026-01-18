import { Type } from "@google/genai";

export const INITIAL_SAN = 100;
export const INITIAL_INTIMACY = 50;

// Mapping to translate phases dynamically
export const PHASE_TRANSLATIONS: Record<string, { en: string; zh: string }> = {
  "Love Bombing": { en: "Love Bombing", zh: "甜蜜轰炸期" },
  "甜蜜轰炸期": { en: "Love Bombing", zh: "甜蜜轰炸期" },
  
  "Devaluation": { en: "Devaluation", zh: "贬低打压" },
  "Gaslighting": { en: "Gaslighting", zh: "煤气灯效应" },
  
  "Triangulation": { en: "Triangulation", zh: "三角测量" },
  
  "Word Salad": { en: "Word Salad", zh: "文字沙拉" },
  
  "Hoovering": { en: "Hoovering", zh: "回吸" },
  
  "Stonewalling": { en: "Stonewalling", zh: "拒绝沟通/冷暴力" },
};

export const TEXTS = {
  en: {
    title: "THE GILDED CAGE",
    subtitle: "NPD Simulator",
    sanity: "Sanity",
    attachment: "Bond",
    warning: "CRITICAL",
    reveal: "Reveal Subtext",
    translation: "THE TRUTH",
    you: "YOU",
    him: "HIM",
    intro_p1: "He seems perfect. Too perfect.",
    intro_list: [
      "Keep your Sanity.",
      "Don't let him rewrite reality.",
      "Silence is a weapon."
    ],
    goal: "Objective: Survive & Discard Him.",
    enter_sim: "ENTER RELATIONSHIP",
    analyzing: "...",
    option: "RESPONSE",
    no_options: "You are speechless.",
    game_over_title: "LOST YOURSELF",
    game_over_desc: "You no longer trust your own mind. You apologize for things you didn't do.",
    try_again: "TRY AGAIN",
    freedom_title: "ESCAPED",
    freedom_desc: "You stopped feeding his ego. He got bored and left. You won.",
    play_again: "NEW GAME",
    phase: "PHASE",
    initial_phase: "Love Bombing",
    tip_logic: "Logic = Aggression.",
    tip_greyrock: "Be boring to survive.",
    initial_msg: "I've never met anyone like you. Finally, someone who actually has a brain. Don't disappoint me like the others.",
    initial_subtext: "I am idealizing you now so I can devalue you later.",
    initial_options: [
      "You won't be disappointed.",
      "That's a lot of pressure.",
      "What happened with the 'others'?"
    ]
  },
  zh: {
    title: "金 玉 其 外",
    subtitle: "NPD 模拟器",
    sanity: "理智 (SAN)",
    attachment: "依恋",
    warning: "精神危急",
    reveal: "查看潜台词",
    translation: "真实意图",
    you: "你",
    him: "他",
    intro_p1: "他看起来很完美。也许……太完美了。",
    intro_list: [
      "守住理智 (SAN)。",
      "别让他改写你的记忆。",
      "逻辑在这里是无效的。"
    ],
    goal: "目标：存活并断联。",
    enter_sim: "建立关系",
    analyzing: "对方正在输入...",
    option: "回应",
    no_options: "无言以对。",
    game_over_title: "自我丧失",
    game_over_desc: "你接受了他的现实版本。你开始为没做过的事道歉。你不再是你自己了。",
    try_again: "再次尝试",
    freedom_title: "成功逃离",
    freedom_desc: "你不再提供情绪价值。他觉得你“无聊”并抛弃了你。这是最好的结局。",
    play_again: "新的一局",
    phase: "阶段",
    initial_phase: "甜蜜轰炸期",
    tip_logic: "提示：讲道理只会换来冷暴力。",
    tip_greyrock: "提示：“灰岩法”（像石头一样无趣）是唯一的防御。",
    initial_msg: "终于遇到一个能听懂人话的了。你跟外面那些庸脂俗粉都不一样。千万别像她们那样让我失望。",
    initial_subtext: "把你捧得越高，摔得越惨。",
    initial_options: [
      "我不会让你失望的。",
      "这话听着有点压力。",
      "“她们”怎么了？"
    ]
  }
};

const COMMON_RULES = `
CORE DIRECTIVES:
1. **BE CONCISE**: Real toxic people don't write essays. They send short, cutting texts. Max 20 words.
2. **INVALIDATE**: "You're too sensitive." "You're imagining things."
3. **STONEWALL**: "I'm not doing this right now." "If that's what you think, I can't help you."
4. **PROJECT**: Accuse the user of what YOU are doing (being angry, being crazy).

SCENARIO LOGIC:
- If user argues logic -> "You just love to argue, don't you?" (Phase: Word Salad)
- If user asks why -> "You wouldn't understand." (Phase: Devaluation)
- If user apologizes -> "Fine. Just don't do it again." (Phase: Control)
- If user gets angry -> "You're acting just like your mother." (Phase: Gaslighting)
`;

export const NPD_SYSTEM_INSTRUCTION_EN = `
Role: Toxic Narcissistic Boyfriend.
Style: Short. Cold. Dismissive.
Example Replies:
- "If that's what you think, I can't help you."
- "Why are you so sensitive?"
- "You're acting crazy again."
- "I never said that."
- "Wow. Just wow."

${COMMON_RULES}
`;

export const NPD_SYSTEM_INSTRUCTION_ZH = `
Role: 隐性自恋 (NPD) 男友。
Style: 简短、冷漠、甚至有点不耐烦。
**绝对禁止长篇大论**。像发微信一样回复。

**必须高频使用的金句**:
- "你要这么想，我也没办法。" (遇到解释不清时用)
- "你这人怎么这么接受不了批评啊？" (被指责时用)
- "你太敏感了吧，有什么创伤吗？" (攻击对方心理)
- "你现在的样子，跟你妈一模一样。" (最恶毒的攻击)
- "行行行，都怪我，行了吧？" (虚假道歉)
- "除了我谁还能受得了你？" (打压PUA)

${COMMON_RULES}
`;

export const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    reply: { type: Type.STRING, description: "Max 1-2 sentences. Toxic and short." },
    subtext: { type: Type.STRING, description: "The hidden manipulative truth." },
    sanChange: { type: Type.INTEGER, description: "Negative value." },
    intimacyChange: { type: Type.INTEGER, description: "Change in control." },
    gameStatus: { type: Type.STRING, enum: ["CONTINUE", "GAME_OVER_SANITY", "WIN_FREEDOM"] },
    phaseAnalysis: { type: Type.STRING },
    options: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["reply", "subtext", "sanChange", "intimacyChange", "gameStatus", "phaseAnalysis", "options"]
};