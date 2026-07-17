/* ══════════════════════════════════════════════════════════════
   en.ts — Locale inglés. Mismo shape que es.ts (lo garantiza el
   tipo Locale). El contenido pedagógico del juego ya está en
   inglés; esto solo traduce el chrome de la interfaz.
   ══════════════════════════════════════════════════════════════ */
import type es from './es';

type Locale = typeof es;

const en: Locale = {
  start: {
    pitch1: "Meow! I'm <b>Coco</b>, your guide cat 🐾",
    pitch2: 'Come live in a town where <b>everything happens in English</b> 🗺️',
    pitch3: 'Speak 🎤, listen 🎧 and earn XP, 🪙 & 💎 — B2 level',
    play: '▶ \u00a0PLAY',
    how: '❓ How to play',
    voice: '⚙️ AI Voice (API)',
    micOk: 'Chrome is recommended for the microphone 🎤',
    micNo: '⚠️ Your browser does not support speech recognition. Speaking exercises will be done by typing. Use Chrome to speak 🎤',
    flags: {
      us: 'Zari — American accent', gb: 'Oscar — British accent',
      au: 'Lin — Australian accent', in: 'Priya — Indian accent',
    },
    profile: '👤 Player:',
  },

  profiles: {
    title: '👤 Player profiles',
    sub: 'Each profile keeps its own save on this device. You can also copy a <b>code</b> to continue on another device.',
    guest: 'Guest',
    active: '✓ playing',
    play: 'Play',
    newName: 'New profile name…',
    create: '➕ Create profile',
    confirmDelete: 'Delete the profile "{{name}}" and its save? This cannot be undone.',
    exportBtn: '📤 My game code',
    exportHint: 'Copy this code and paste it into "Import" on the other device:',
    copied: '✅ Code copied to clipboard',
    importBtn: '📥 Import',
    importPlaceholder: 'Paste an ETA1.… code here',
    importOk: '✅ Save imported as a new profile',
    badCode: '❌ That code is not valid',
    close: 'Close',
  },

  hud: {
    level: 'Player level', xp: 'Experience',
    streak: 'Correct-answer streak', coins: 'Coins',
    gems: 'Gems', hearts: 'Lives',
    gym: 'Collocation Gym — quick practice',
    quiz: 'Grammar Quiz Show — 8 B2 questions',
    quests: 'Quests', questsAria: 'Quest log',
    help: 'How to play — game rules',
    settings: 'AI voice settings',
  },

  game: {
    hint: 'Press <b>E</b> / tap to talk 💬',
    up: 'Move up', left: 'Move left',
    down: 'Move down', right: 'Move right',
    action: 'Talk or interact',
  },

  banner: { active: 'ACTIVE QUEST' },

  dialog: {
    listenHidden: '🎧 Listen carefully… (text hidden — use 🔊 to repeat)',
    showText: '👁 Show text',
    close: 'Leave the conversation',
    replay: 'Listen again',
  },

  questlog: {
    title: '📜 Quests',
    talkTo: ' — talk to {{name}}',
    badges: '🏆 Badges ({{got}}/{{total}})',
    locked: '???',
    close: 'Close',
  },

  reward: { continue: 'CONTINUE' },

  gameover: {
    title: 'You ran out of hearts!',
    body: 'Practice a bit more and try again.<br>Your hearts refill.',
    refill: 'REFILL ❤️ (see review)',
  },

  settings: {
    title: '⚙️ AI-generated voice',
    sub: 'Connect a TTS API provider so the characters speak with ultra-realistic AI voices. Your API Key is stored <b>only on this device</b> (localStorage) and is sent solely to the chosen provider.<br><i>Note: Anthropic (Claude) has no text-to-speech API; use OpenAI, Google or ElevenLabs.</i>',
    provider: 'Voice provider',
    providerBrowser: '🖥️ Browser voice (free, no API)',
    apiKey: 'API Key',
    toggleKey: 'Show or hide the API Key',
    elevenIds: 'Voice ID per accent (ElevenLabs)',
    accUS: '🇺🇸 American', accGB: '🇬🇧 British',
    accAU: '🇦🇺 Australian', accIN: '🇮🇳 Indian',
    test: '🔊 Test voice',
    testing: '⏳ Generating audio…',
    save: '💾 Save',
    close: 'Close',
    language: '🌍 Idioma de la interfaz / UI language',
  },

  help: {
    title: '❓ How to play',
    ok: 'Got it!',
    sections: [
      {
        h: '🎯 The game',
        html: '<p>You are the newest resident of a town where <b>everyone speaks English</b>. Explore the map, talk to the neighbours and complete quests by listening 🎧 and speaking 🎤 in B2-level English, with 4 accents: 🇺🇸 American, 🇬🇧 British, 🇦🇺 Australian and 🇮🇳 Indian.</p>',
      },
      {
        h: '🕹️ Controls',
        html: '<ul><li><b>Move:</b> WASD / arrow keys (on mobile, the touch D-pad).</li><li><b>Talk / interact:</b> <b>E</b> or the 💬 button when you are near a character or object.</li><li><b>🔊</b> replays the character\'s audio as many times as you like.</li></ul>',
      },
      {
        h: '📜 Quests',
        html: '<ul><li>There are <b>12 chained quests</b>: complete one to unlock the next. NPCs with an available quest show a <b>⭐</b>; locked ones appear as 🔒 in the log 📜.</li><li>Each quest mixes conversation, vocabulary, listening, speaking, collocations and <b>item hunts 🔍</b> around the map.</li><li>If you leave a conversation halfway, talking to the NPC again <b>resumes where you left off</b>.</li></ul>',
      },
      {
        h: '❤️ Lives',
        html: '<ul><li>You have at most <b>5 hearts</b>. Missing an answer (or switching from mic to keyboard) costs <b>1 ❤️</b>.</li><li>At <b>0 ❤️</b> the conversation closes… but nothing bad happens: press <b>REFILL</b> and you are back with all 5 ❤️.</li><li>You can also <b>win hearts</b> from the chests 🎁 that appear around the map.</li></ul>',
      },
      {
        h: '⚡ XP, levels and ranks',
        html: '<ul><li>Each correct answer gives <b>+5 XP</b> (+2 extra with a 🔥 streak ≥ 3) and quests give much more.</li><li>Every <b>100 XP you level up</b>: golden banner, new rank 🏅 (from <i>Newcomer</i> to <i>Legend</i>), <b>level×10 🪙</b> and <b>+1 💎 every 3 levels</b>.</li><li>The 🔥 streak grows with every correct answer and <b>resets when you miss</b>.</li></ul>',
      },
      {
        h: '🪙 Coins, 💎 gems and 🎁 chests',
        html: '<ul><li><b>Coins 🪙:</b> from quests, surprise bonuses 🎲 and levels.</li><li><b>Gems 💎:</b> the rare treasure — special quests, surprise gem (3% per correct answer!), jackpot chests, every 3 levels and the Quiz Show\'s perfect round 📺.</li><li><b>Chests 🎁:</b> appear on the map from time to time; open them with E/💬 for random loot (🪙, XP, 💎 or ❤️).</li></ul>',
      },
      {
        h: '💪📺 Endless practice',
        html: '<ul><li><b>Collocation Gym 💪</b> (💪 button or talking to Coco): 5 natural word combinations — +15 XP and +10 🪙 each time.</li><li><b>Grammar Quiz Show 📺</b> (📺 button or talking to Amara): 8 random B2 questions — +25 XP and +20 🪙; perfect round = <b>+1 💎</b>.</li></ul>',
      },
      {
        h: '🏆 Badges and progress',
        html: '<p>In the log 📜 you will see your <b>badges</b> (locked ones show as 🔒 "???" — discover them by playing!). Your progress (XP, coins, quests, badges) <b>saves automatically</b> on this device.</p>',
      },
      {
        h: '💡 Tips',
        html: '<ul><li>In listening exercises 🎧 the text is hidden: use 🔊 to replay the audio as many times as you need.</li><li>When speaking 🎤, say the sentence calmly; contractions are accepted (<i>I\'m, don\'t…</i>). If the mic fails twice, you can type.</li><li>After each correct answer, read the <b>💡 Why is this the right answer?</b> block — that is where the learning gold is.</li></ul>',
      },
    ],
  },
};

export default en;
