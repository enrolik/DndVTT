import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile as updateFirebaseProfile,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  LogOut, DoorOpen, Moon, Image as ImageIcon, Mail, Lock, KeyRound,
  CloudRain, Volume2, VolumeX, Dices, X, User, Shield, BookOpen, Skull,
  Sword, Crown, Check, Edit3, Sparkles, Plus, Trash2, Upload, Heart,
  Wand2, Flame, Scroll, Award, Backpack, Eye, Zap, Navigation, Users,
  Compass, Search, Copy, EyeOff, Move, Ruler, Pencil, Circle, Triangle,
  Minus, Square, Grid, ZoomOut, ZoomIn, RotateCcw, SkipForward,
  MessageSquare, Settings
} from 'lucide-react';

// ============================================================================
// ИНИЦИАЛИЗАЦИЯ FIREBASE
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyAVrtGz0518rVO6lvHb67i3lwHq4rvyehg",
  authDomain: "arcane-table-dnd.firebaseapp.com",
  projectId: "arcane-table-dnd",
  storageBucket: "arcane-table-dnd.firebasestorage.app",
  messagingSenderId: "155848196322",
  appId: "1:155848196322:web:b29acf2182de5bf3251ebb",
  measurementId: "G-FZ2PCVZD6P"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'dnd-vtt-companion-default';

// ============================================================================
// КОНСТАНТЫ И ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ D&D 5E
// ============================================================================
const ABILITIES = [
  { key: 'str', label: 'Сила', short: 'СИЛ' },
  { key: 'dex', label: 'Ловкость', short: 'ЛОВ' },
  { key: 'con', label: 'Телосложение', short: 'ТЕЛ' },
  { key: 'int', label: 'Интеллект', short: 'ИНТ' },
  { key: 'wis', label: 'Мудрость', short: 'МДР' },
  { key: 'cha', label: 'Харизма', short: 'ХАР' },
];

const SKILLS = [
  { key: 'acrobatics', label: 'Акробатика', ability: 'dex' },
  { key: 'animalHandling', label: 'Уход за животными', ability: 'wis' },
  { key: 'arcana', label: 'Магия', ability: 'int' },
  { key: 'athletics', label: 'Атлетика', ability: 'str' },
  { key: 'deception', label: 'Обман', ability: 'cha' },
  { key: 'history', label: 'История', ability: 'int' },
  { key: 'insight', label: 'Проницательность', ability: 'wis' },
  { key: 'intimidation', label: 'Запугивание', ability: 'cha' },
  { key: 'investigation', label: 'Анализ', ability: 'int' },
  { key: 'medicine', label: 'Медицина', ability: 'wis' },
  { key: 'nature', label: 'Природа', ability: 'int' },
  { key: 'perception', label: 'Внимательность', ability: 'wis' },
  { key: 'performance', label: 'Выступление', ability: 'cha' },
  { key: 'persuasion', label: 'Убеждение', ability: 'cha' },
  { key: 'religion', label: 'Религия', ability: 'int' },
  { key: 'sleightOfHand', label: 'Ловкость рук', ability: 'dex' },
  { key: 'stealth', label: 'Скрытность', ability: 'dex' },
  { key: 'survival', label: 'Выживание', ability: 'wis' },
];

const SPELL_SCHOOLS = [
  'Воплощение',
  'Ограждение',
  'Прорицание',
  'Иллюзия',
  'Некромантия',
  'Преобразование',
  'Очарование',
  'Вызов'
];

const DAMAGE_TYPES = [
  'Рубящий',
  'Колющий',
  'Дробящий',
  'Огонь',
  'Холод',
  'Электричество',
  'Кислота',
  'Яд',
  'Некротический',
  'Излучение',
  'Психический',
  'Силовое поле',
  'Звук'
];

const RICH_TEXT_COLORS = [
  { label: 'Светлый', hex: '#e2e8f0' },
  { label: 'Золотой', hex: '#fbbf24' },
  { label: 'Алый', hex: '#fb7185' },
  { label: 'Изумрудный', hex: '#34d399' },
  { label: 'Небесный', hex: '#38bdf8' },
  { label: 'Аметистовый', hex: '#c084fc' }
];

const CLASS_RESOURCE_PRESETS = [
  { name: 'Второе дыхание', max: 1, resetOn: 'short' },
  { name: 'Всплеск действий', max: 1, resetOn: 'short' },
  { name: 'Ярость', max: 2, resetOn: 'long' },
  { name: 'Очки Ки', max: 2, resetOn: 'short' },
  { name: 'Единицы чародейства', max: 2, resetOn: 'long' },
  { name: 'Вдохновение барда', max: 3, resetOn: 'long' },
  { name: 'Божественный канал', max: 1, resetOn: 'short' },
  { name: 'Наложение рук (хиты)', max: 5, resetOn: 'long' },
  { name: 'Дикий облик', max: 2, resetOn: 'short' }
];

const AOE_COLORS = [
  { name: 'Огненный оранжевый', hex: '#f97316' },
  { name: 'Ледяной голубой', hex: '#38bdf8' },
  { name: 'Ядовитый зелёный', hex: '#22c55e' },
  { name: 'Некротический фиолетовый', hex: '#a855f7' },
  { name: 'Золотой свет', hex: '#eab308' },
  { name: 'Кроваво-красный', hex: '#ef4444' },
  { name: 'Белый', hex: '#f8fafc' }
];

const TOKEN_CONDITIONS = [
  {
    id: 'blinded',
    label: 'Ослеплён',
    short: 'Слеп',
    icon: '🙈',
    badgeClass: 'bg-slate-800 border-slate-500 text-slate-200',
    ruleHint: 'D&D 5e: не видит карту и окружение, проваливает проверки зрения; атаки с помехой, атаки по нему с преимуществом.'
  },
  {
    id: 'poisoned',
    label: 'Отравлен',
    short: 'Яд',
    icon: '🤢',
    badgeClass: 'bg-emerald-950 border-emerald-500 text-emerald-300',
    ruleHint: 'D&D 5e: помеха на броски атаки и проверки характеристик.'
  },
  {
    id: 'prone',
    label: 'Сбит с ног',
    short: 'Лежит',
    icon: '🛌',
    badgeClass: 'bg-amber-950 border-amber-500 text-amber-300',
    ruleHint: 'D&D 5e: может только ползать (встать — половина скорости); помеха на атаки, ближние атаки по нему с преимуществом.'
  },
  {
    id: 'concentration',
    label: 'Концентрация',
    short: 'Конц.',
    icon: '🔮',
    badgeClass: 'bg-purple-950 border-purple-500 text-purple-300',
    ruleHint: 'D&D 5e: при получении урона спасбросок ТЕЛ (Сл 10 или половина урона).'
  },
  {
    id: 'cover',
    label: 'Укрытие',
    short: 'Укр.',
    icon: '🛡️',
    badgeClass: 'bg-sky-950 border-sky-500 text-sky-300',
    ruleHint: 'D&D 5e: +2 к КД и спасброскам Ловкости (1/2) или +5 (3/4).'
  },
  {
    id: 'invisible',
    label: 'Невидимка',
    short: 'Невид.',
    icon: '👻',
    badgeClass: 'bg-indigo-950 border-indigo-400 text-indigo-200',
    ruleHint: 'D&D 5e: скрыт от глаз противников; его атаки с преимуществом, атаки по нему с помехой.'
  }
];

const DEFAULT_SPELL_SLOTS = {
  1: { max: 2, used: 0 },
  2: { max: 0, used: 0 },
  3: { max: 0, used: 0 },
  4: { max: 0, used: 0 },
  5: { max: 0, used: 0 },
  6: { max: 0, used: 0 },
  7: { max: 0, used: 0 },
  8: { max: 0, used: 0 },
  9: { max: 0, used: 0 }
};

const DEFAULT_CHARACTER = {
  name: 'Новый Герой',
  race: 'Человек',
  className: 'Воин',
  level: 1,
  background: 'Солдат',
  alignment: 'Законно-добрый',
  avatar: '',
  ac: 16,
  initiativeBonus: 0,
  speed: 30,
  inspiration: false,
  hpMax: 12,
  hpCurrent: 12,
  hpTemp: 0,
  hitDice: '1к10',
  deathSaves: { successes: 0, failures: 0 },
  stats: { str: 16, dex: 14, con: 14, int: 10, wis: 12, cha: 8 },
  saveProfs: { str: true, dex: false, con: true, int: false, wis: false, cha: false },
  skillProfs: { athletics: true, intimidation: true, perception: true },
  armorProfs: { light: false, medium: false, heavy: false, shields: false },
  weaponProfs: { simple: false, martial: false },
  attacks: [
    { id: '1', name: 'Длинный меч', bonus: '+5', damage: '1d8+3', type: 'Рубящий' },
    { id: '2', name: 'Длинный лук', bonus: '+4', damage: '1d8+2', type: 'Колющий' }
  ],
  classResources: [
    { id: 'res_1', name: 'Второе дыхание', current: 1, max: 1, resetOn: 'short' }
  ],
  spellcastingAbility: 'none',
  spellSlots: DEFAULT_SPELL_SLOTS,
  spells: [
    {
      id: 'sp_1',
      name: 'Огненный снаряд',
      level: 0,
      school: 'Воплощение',
      castingTime: '1 действие',
      range: '120 фт.',
      components: 'В, С',
      duration: 'Мгновенная',
      prepared: true,
      concentration: false,
      isAttack: true,
      damageDice: '1d10',
      description: 'Вы мечете сгусток огня в существо или объект в пределах дистанции. При попадании цель получает 1к10 урона огнём.'
    },
    {
      id: 'sp_2',
      name: 'Огненный шар',
      level: 3,
      school: 'Воплощение',
      castingTime: '1 действие',
      range: '150 фт. (Сфера 20 фт.)',
      components: 'В, С, М',
      duration: 'Мгновенная',
      prepared: true,
      concentration: false,
      isAttack: false,
      damageDice: '8d6',
      description: 'Яркий луч устремляется из вашего указательного пальца в точку в пределах дистанции и взрывается пламенем в сфере радиусом 20 футов. Спасбросок Ловкости.'
    }
  ],
  currency: { gp: 15, sp: 40, cp: 0 },
  size: 'Средний',
  equipment: 'Кольчуга, щит, длинный меч, длинный лук, 20 стрел, набор путешественника.',
  features: 'Боевой стиль: Оборона (+1 к КД в доспехах).\nВторое дыхание: бонусным действием восстановить 1к10 + уровень хитов.',
  feats: '',
  notes: 'Ищет пропавший фамильный клинок в землях Невервинтера.',
  personalityTraits: '',
  ideals: '',
  bonds: '',
  flaws: '',
  otherProficiencies: 'Все доспехи, щиты, простое и воинское оружие.',
  languages: 'Общий',
  allies: '',
  goals: '',
  backstory: '',
  appearance: {
    age: '',
    height: '',
    weight: '',
    eyes: '',
    skin: '',
    hair: ''
  }
};

// Сжатие изображения на клиенте в DataURL для безопасного хранения в Firestore
const compressImageFile = (file, maxDim = 256, quality = 0.78) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });

// Расчет модификатора характеристики
const getModifier = (score) => Math.floor(((Number(score) || 10) - 10) / 2);

// Форматирование модификатора со знаком
const formatMod = (mod) => (mod >= 0 ? `+${mod}` : `${mod}`);

// Бонус мастерства по уровню (1-20)
const getProficiencyBonus = (level) => {
  const lvl = Math.max(1, Math.min(20, Number(level) || 1));
  return Math.ceil(lvl / 4) + 1;
};

// Генератор коротких кодов комнат и кампаний
const generateCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

// Парсер и бросок составных формул кубиков (напр. "1d6 + 2d12 + 3d20 + 4", "2к6+1к8-1")
const rollDiceFormula = (formulaStr) => {
  const clean = String(formulaStr)
    .replace(/\s+/g, '')
    .toLowerCase()
    .replace(/к/g, 'd');
  if (!clean) return null;

  // Разбиваем строку на слагаемые со знаками + или -
  const tokens = clean.match(/[+-]?[^+-]+/g);
  if (!tokens || tokens.join('') !== clean) return null;

  const rolls = [];
  let diceTotal = 0;
  let modifier = 0;
  const formulaParts = [];
  let diceGroupCount = 0;
  let singleDiceSides = 0;
  let singleDiceCount = 0;

  for (const token of tokens) {
    const sign = token.startsWith('-') ? -1 : 1;
    const unsigned = token.replace(/^[+-]/, '');
    if (!unsigned) return null;

    const diceMatch = unsigned.match(/^(\d+)?d(\d+)$/);
    if (diceMatch) {
      const count = Math.min(50, Math.max(1, parseInt(diceMatch[1] || '1', 10)));
      const sides = Math.min(1000, Math.max(2, parseInt(diceMatch[2], 10)));

      diceGroupCount += 1;
      singleDiceSides = sides;
      singleDiceCount = count;

      const prefix = formulaParts.length === 0 ? (sign < 0 ? '-' : '') : sign < 0 ? '-' : '+';
      formulaParts.push(`${prefix}${count}d${sides}`);

      for (let i = 0; i < count; i++) {
        const r = Math.floor(Math.random() * sides) + 1;
        rolls.push(sign * r);
        diceTotal += sign * r;
      }
    } else if (/^\d+$/.test(unsigned)) {
      const val = parseInt(unsigned, 10);
      modifier += sign * val;
    } else {
      return null;
    }
  }

  if (diceGroupCount === 0) return null;

  const formattedFormula =
    formulaParts.join('') + (modifier !== 0 ? formatMod(modifier) : '');

  return {
    formula: formattedFormula,
    count: diceGroupCount === 1 ? singleDiceCount : rolls.length,
    sides: diceGroupCount === 1 ? singleDiceSides : 0,
    rolls,
    modifier,
    total: diceTotal + modifier
  };
};

// ============================================================================
// ГЛАВНЫЙ КОМПОНЕНТ ПРИЛОЖЕНИЯ
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [gateAuthenticated, setGateAuthenticated] = useState(false);
  const [virtualAccountId, setVirtualAccountId] = useState('');
  const [authTab, setAuthTab] = useState('login');
  const [googleFallbackOpen, setGoogleFallbackOpen] = useState(false);
  const [googleFallbackForm, setGoogleFallbackForm] = useState({
    email: '',
    displayName: ''
  });
  const [authForm, setAuthForm] = useState({
    displayName: '',
    email: '',
    password: ''
  });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [profile, setProfile] = useState({
    displayName: 'Странник',
    role: 'player',
    activeCharId: '',
    activeRoomId: '',
    savedRooms: []
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    if (!profileMenuOpen) return;
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
        setIsEditingProfile(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [profileMenuOpen]);

  const effectiveUid = virtualAccountId || user?.uid || '';

  const [activeTab, setActiveTab] = useState('character');
  const [characters, setCharacters] = useState([]);
  const [activeChar, setActiveChar] = useState(null);
  const [saveStatus, setSaveStatus] = useState('saved');

  const [campaignCode, setCampaignCode] = useState('DEFAULT');
  const [campaignInput, setCampaignInput] = useState('DEFAULT');
  const [worldsList, setWorldsList] = useState([]);
  const [activeWorldId, setActiveWorldId] = useState('');
  const [loreEntries, setLoreEntries] = useState([]);
  const [bestiaryEntries, setBestiaryEntries] = useState([]);

  const [roomCode, setRoomCode] = useState('');
  const [roomInput, setRoomInput] = useState('');
  const [roomData, setRoomData] = useState(null);
  const [tokens, setTokens] = useState([]);
  const [roomLogs, setRoomLogs] = useState([]);
  const [allRoomsList, setAllRoomsList] = useState([]);
  const autoReconnectedRef = useRef(false);

  const [diceDrawerOpen, setDiceDrawerOpen] = useState(false);
  const [localRolls, setLocalRolls] = useState([]);
  const [rollFeedOpen, setRollFeedOpen] = useState(false);
  const [quickDiceCounts, setQuickDiceCounts] = useState({});
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // 1. Инициализация Firebase Auth и проверка сохранённой сессии входа
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      let savedSession = null;
      try {
        const raw = window.localStorage?.getItem(`arcane_auth_gate_${appId}`);
        if (raw) savedSession = JSON.parse(raw);
      } catch {}

      if (savedSession?.authenticated) {
        if (savedSession.virtualAccountId) {
          setVirtualAccountId(savedSession.virtualAccountId);
          setGateAuthenticated(true);
          if (!u) {
            try {
              await signInAnonymously(auth);
            } catch {}
          }
        } else if (u && !u.isAnonymous) {
          setGateAuthenticated(true);
        }
      } else if (u && !u.isAnonymous) {
        setGateAuthenticated(true);
      }
      setAuthChecking(false);
    });
    return () => unsub();
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const gUser = cred.user;
      const gName = gUser.displayName || gUser.email?.split('@')[0] || 'Герой';

      setVirtualAccountId('');
      setGateAuthenticated(true);
      try {
        window.localStorage?.setItem(
          `arcane_auth_gate_${appId}`,
          JSON.stringify({ authenticated: true, method: 'google', uid: gUser.uid })
        );
      } catch {}

      const profileRef = doc(db, 'artifacts', appId, 'users', gUser.uid, 'settings', 'profile');
      const snap = await getDoc(profileRef);
      if (!snap.exists()) {
        await setDoc(
          profileRef,
          { displayName: gName, email: gUser.email || '', role: 'player', activeRoomId: '', savedRooms: [] },
          { merge: true }
        );
      }
      showToast(`Добро пожаловать, ${gName}!`);
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user') {
        setAuthError('Окно входа через Google было закрыто.');
      } else if (
        err?.code === 'auth/unauthorized-domain' ||
        err?.code === 'auth/operation-not-allowed' ||
        err?.code === 'auth/popup-blocked'
      ) {
        setAuthError('');
        setGoogleFallbackOpen(true);
      } else {
        setAuthError(err?.message || 'Не удалось выполнить вход через Google.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleFallbackSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const emailClean = googleFallbackForm.email.trim().toLowerCase();
    if (!emailClean || !emailClean.includes('@')) {
      setAuthError('Укажите корректный адрес Google-почты.');
      return;
    }
    const nameClean =
      googleFallbackForm.displayName.trim() || emailClean.split('@')[0] || 'Герой';

    setAuthLoading(true);
    try {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }

      const safeKey = encodeURIComponent(emailClean).replace(/\./g, '%2E');
      const generatedVirtualUid = `google_${safeKey}`;
      const accRef = doc(db, 'artifacts', appId, 'public', 'data', 'manual_accounts', `g_${safeKey}`);
      await setDoc(
        accRef,
        {
          email: emailClean,
          displayName: nameClean,
          provider: 'google',
          virtualUid: generatedVirtualUid,
          updatedAt: Date.now()
        },
        { merge: true }
      );

      const profileRef = doc(db, 'artifacts', appId, 'users', generatedVirtualUid, 'settings', 'profile');
      const snap = await getDoc(profileRef);
      if (!snap.exists()) {
        await setDoc(
          profileRef,
          {
            displayName: nameClean,
            email: emailClean,
            role: 'player',
            activeRoomId: '',
            savedRooms: []
          },
          { merge: true }
        );
      }

      setVirtualAccountId(generatedVirtualUid);
      setGateAuthenticated(true);
      setGoogleFallbackOpen(false);
      try {
        window.localStorage?.setItem(
          `arcane_auth_gate_${appId}`,
          JSON.stringify({
            authenticated: true,
            method: 'google-sandbox',
            virtualAccountId: generatedVirtualUid
          })
        );
      } catch {}
      showToast(`Добро пожаловать, ${snap.data()?.displayName || nameClean}!`);
    } catch (err) {
      setAuthError(err?.message || 'Не удалось завершить вход через Google.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleManualAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const emailClean = authForm.email.trim().toLowerCase();
    const passwordClean = authForm.password;
    const nameClean = authForm.displayName.trim() || emailClean.split('@')[0] || 'Странник';

    if (!emailClean || !passwordClean) {
      setAuthError('Введите Email и пароль.');
      return;
    }
    if (passwordClean.length < 6) {
      setAuthError('Пароль должен содержать минимум 6 символов.');
      return;
    }

    setAuthLoading(true);
    try {
      let targetUid = '';
      try {
        if (authTab === 'register') {
          const cred = await createUserWithEmailAndPassword(auth, emailClean, passwordClean);
          await updateFirebaseProfile(cred.user, { displayName: nameClean });
          targetUid = cred.user.uid;
        } else {
          const cred = await signInWithEmailAndPassword(auth, emailClean, passwordClean);
          targetUid = cred.user.uid;
        }
        setVirtualAccountId('');
      } catch (fbErr) {
        if (
          fbErr?.code === 'auth/operation-not-allowed' ||
          fbErr?.code === 'auth/admin-restricted-operation'
        ) {
          if (!auth.currentUser) {
            await signInAnonymously(auth);
          }
          const safeKey = encodeURIComponent(emailClean).replace(/\./g, '%2E');
          const accRef = doc(db, 'artifacts', appId, 'public', 'data', 'manual_accounts', safeKey);
          const accSnap = await getDoc(accRef);

          if (authTab === 'register') {
            if (accSnap.exists()) {
              throw new Error('Аккаунт с таким Email уже зарегистрирован. Переключитесь на вкладку «Вход».');
            }
            const generatedVirtualUid = `acc_${safeKey}`;
            await setDoc(accRef, {
              email: emailClean,
              password: passwordClean,
              displayName: nameClean,
              role: 'player',
              virtualUid: generatedVirtualUid,
              createdAt: Date.now()
            });
            targetUid = generatedVirtualUid;
          } else {
            if (!accSnap.exists()) {
              throw new Error('Аккаунт с таким Email не найден. Пожалуйста, зарегистрируйтесь.');
            }
            const accData = accSnap.data();
            if (accData.password !== passwordClean) {
              throw new Error('Неверный пароль.');
            }
            targetUid = accData.virtualUid;
          }
          setVirtualAccountId(targetUid);
        } else if (fbErr?.code === 'auth/email-already-in-use') {
          throw new Error('Этот Email уже зарегистрирован. Переключитесь на вкладку «Вход».');
        } else if (
          fbErr?.code === 'auth/invalid-credential' ||
          fbErr?.code === 'auth/wrong-password' ||
          fbErr?.code === 'auth/user-not-found'
        ) {
          throw new Error('Неверный Email или пароль.');
        } else {
          throw fbErr;
        }
      }

      const profileRef = doc(db, 'artifacts', appId, 'users', targetUid, 'settings', 'profile');
      const snap = await getDoc(profileRef);
      if (!snap.exists() || authTab === 'register') {
        await setDoc(
          profileRef,
          {
            displayName: nameClean,
            email: emailClean,
            role: 'player',
            activeRoomId: '',
            savedRooms: []
          },
          { merge: true }
        );
      }

      setGateAuthenticated(true);
      try {
        window.localStorage?.setItem(
          `arcane_auth_gate_${appId}`,
          JSON.stringify({
            authenticated: true,
            method: 'manual',
            virtualAccountId: targetUid.startsWith('acc_') ? targetUid : ''
          })
        );
      } catch {}
      showToast(
        authTab === 'register'
          ? `Аккаунт создан! Добро пожаловать, ${nameClean}!`
          : `С возвращением, ${snap.data()?.displayName || nameClean}!`
      );
    } catch (err) {
      setAuthError(err?.message || 'Ошибка авторизации.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOutAccount = async () => {
    try {
      window.localStorage?.removeItem(`arcane_auth_gate_${appId}`);
      if (effectiveUid) {
        window.localStorage?.removeItem(`arcane_vtt_room_${appId}_${effectiveUid}`);
      }
    } catch {}
    setGateAuthenticated(false);
    setVirtualAccountId('');
    setRoomCode('');
    setRoomData(null);
    setCharacters([]);
    setActiveChar(null);
    setIsEditingProfile(false);
    autoReconnectedRef.current = false;
    try {
      await signOut(auth);
    } catch {}
    showToast('Вы вышли из аккаунта.');
  };

  // 2. Подписка на профиль, список комнат и персонажей пользователя
  useEffect(() => {
    if (!user || !gateAuthenticated || !effectiveUid) return;

    const profileRef = doc(db, 'artifacts', appId, 'users', effectiveUid, 'settings', 'profile');
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setProfile((prev) => ({ ...prev, ...data }));
          if (data.lastCampaignCode) {
            setCampaignCode(data.lastCampaignCode);
            setCampaignInput(data.lastCampaignCode);
          }
          if (data.activeWorldId) {
            setActiveWorldId(data.activeWorldId);
          }
          if (!autoReconnectedRef.current) {
            autoReconnectedRef.current = true;
            let savedRoom = data.activeRoomId || '';
            try {
              const localRoom = window.localStorage?.getItem(`arcane_vtt_room_${appId}_${effectiveUid}`);
              if (!savedRoom && localRoom) savedRoom = localRoom;
            } catch {}
            if (savedRoom) {
              setRoomCode(savedRoom);
              setRoomInput(savedRoom);
            }
          }
        } else {
          setDoc(
            profileRef,
            { displayName: `Герой_${effectiveUid.slice(0, 4)}`, role: 'player', activeRoomId: '', savedRooms: [] },
            { merge: true }
          );
        }
      },
      (err) => console.error('Ошибка чтения профиля:', err)
    );

    const allRoomsCol = collection(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms');
    const unsubAllRooms = onSnapshot(
      allRoomsCol,
      (snap) => {
        setAllRoomsList(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error('Ошибка списка комнат:', err)
    );

    const charsCol = collection(db, 'artifacts', appId, 'users', effectiveUid, 'characters');
    const unsubChars = onSnapshot(
      charsCol,
      async (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        if (list.length === 0) {
          const newDoc = doc(charsCol);
          await setDoc(newDoc, { ...DEFAULT_CHARACTER, createdAt: Date.now() });
        } else {
          setCharacters(list);
        }
      },
      (err) => console.error('Ошибка чтения персонажей:', err)
    );

    return () => {
      unsubProfile();
      unsubAllRooms();
      unsubChars();
    };
  }, [user, gateAuthenticated, effectiveUid]);

  // Синхронизация активного персонажа по activeCharId из профиля
  useEffect(() => {
    if (characters.length === 0) {
      setActiveChar(null);
      return;
    }
    const found =
      characters.find((c) => c.id === profile.activeCharId) || characters[0];
    setActiveChar(found);
  }, [characters, profile.activeCharId]);

  // Подписка на список миров Хроники
  useEffect(() => {
    if (!user || !gateAuthenticated) return;
    const worldsCol = collection(db, 'artifacts', appId, 'public', 'data', 'lore_worlds');
    const unsubWorlds = onSnapshot(
      worldsCol,
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setWorldsList(items);
      },
      (err) => console.error('Ошибка чтения миров:', err)
    );
    return () => unsubWorlds();
  }, [user, gateAuthenticated]);

  // 3. Подписка на Хронологию и Бестиарий кампании
  useEffect(() => {
    if (!user || !gateAuthenticated) return;
    const activeWorldKey = activeWorldId || campaignCode || 'DEFAULT';
    const loreCol = collection(db, 'artifacts', appId, 'public', 'data', `lore_${activeWorldKey}`);
    const unsubLore = onSnapshot(
      loreCol,
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setLoreEntries(items);
      },
      (err) => console.error('Ошибка чтения хроники:', err)
    );

    const bestiaryCol = collection(db, 'artifacts', appId, 'public', 'data', `bestiary_${campaignCode}`);
    const unsubBestiary = onSnapshot(
      bestiaryCol,
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        items.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        setBestiaryEntries(items);
      },
      (err) => console.error('Ошибка чтения бестиария:', err)
    );

    return () => {
      unsubLore();
      unsubBestiary();
    };
  }, [user, gateAuthenticated, activeWorldId, campaignCode]);

  // 4. Подписка на комнату VTT
  useEffect(() => {
    if (!user || !gateAuthenticated || !roomCode) {
      setRoomData(null);
      setTokens([]);
      setRoomLogs([]);
      return;
    }

    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', roomCode);
    const unsubRoom = onSnapshot(
      roomRef,
      (snap) => {
        if (snap.exists()) {
          setRoomData({ id: snap.id, ...snap.data() });
        } else {
          showToast('Лобби не найдено или было закрыто Мастером.');
          setRoomCode('');
          try {
            window.localStorage?.removeItem(`arcane_vtt_room_${appId}_${effectiveUid}`);
          } catch {}
          updateProfile({ activeRoomId: '' });
        }
      },
      (err) => console.error('Ошибка комнаты VTT:', err)
    );

    const tokensCol = collection(db, 'artifacts', appId, 'public', 'data', `vtt_tokens_${roomCode}`);
    const unsubTokens = onSnapshot(
      tokensCol,
      (snap) => {
        setTokens(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (err) => console.error('Ошибка токенов VTT:', err)
    );

    const logsCol = collection(db, 'artifacts', appId, 'public', 'data', `vtt_logs_${roomCode}`);
    const unsubLogs = onSnapshot(
      logsCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
        setRoomLogs(list.slice(-40));
      },
      (err) => console.error('Ошибка логов VTT:', err)
    );

    return () => {
      unsubRoom();
      unsubTokens();
      unsubLogs();
    };
  }, [user, gateAuthenticated, effectiveUid, roomCode]);

  // Heartbeat присутствия в постоянном лобби
  useEffect(() => {
    if (!user || !gateAuthenticated || !effectiveUid || !roomCode || !roomData) return;

    const pingPresence = async (isOnline) => {
      try {
        const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', roomCode);
        const isHostMember = roomData.hostId === effectiveUid || roomData.members?.[effectiveUid]?.role === 'dm';
        const patch = {
          [`members.${effectiveUid}.online`]: isOnline,
          [`members.${effectiveUid}.lastSeen`]: Date.now()
        };
        if (!isHostMember) {
          patch[`members.${effectiveUid}.name`] = activeChar?.name || profile.displayName;
        }
        await updateDoc(roomRef, patch);
      } catch {}
    };

    pingPresence(true);
    const interval = setInterval(() => pingPresence(true), 25000);

    const handleVisibility = () => pingPresence(!document.hidden);
    const handleBeforeUnload = () => pingPresence(false);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [user, gateAuthenticated, effectiveUid, roomCode, Boolean(roomData), Boolean(roomData?.hostId === effectiveUid), activeChar?.name, profile.displayName]);

  const updateProfile = async (patch) => {
    if (!user || !effectiveUid) return;
    setProfile((prev) => ({ ...prev, ...patch }));
    const profileRef = doc(db, 'artifacts', appId, 'users', effectiveUid, 'settings', 'profile');
    await setDoc(profileRef, patch, { merge: true });
  };

  const handleUpdateCharacter = async (patch) => {
    if (!user || !effectiveUid || !activeChar) return;
    setSaveStatus('saving');
    const updated = { ...activeChar, ...patch };
    setActiveChar(updated);
    try {
      const charRef = doc(db, 'artifacts', appId, 'users', effectiveUid, 'characters', activeChar.id);
      await setDoc(charRef, patch, { merge: true });

      if (roomCode && roomData?.hostId !== effectiveUid) {
        const myTokenId = `player_${effectiveUid}_${activeChar.id}`;
        const tokenRef = doc(db, 'artifacts', appId, 'public', 'data', `vtt_tokens_${roomCode}`, myTokenId);
        const tokenSnap = await getDoc(tokenRef);
        if (tokenSnap.exists()) {
          await updateDoc(tokenRef, {
            name: updated.name,
            hpCurrent: updated.hpCurrent,
            hpMax: updated.hpMax,
            ac: updated.ac,
            avatar: updated.avatar || ''
          });
        }
      }
      setSaveStatus('saved');
    } catch (err) {
      console.error('Ошибка сохранения персонажа:', err);
      setSaveStatus('error');
    }
  };

  const handleCreateCharacter = async () => {
    if (!user || !effectiveUid) return;
    if (characters.length >= 10) {
      showToast('Достигнут лимит: максимум 10 персонажей.');
      return;
    }
    const charsCol = collection(db, 'artifacts', appId, 'users', effectiveUid, 'characters');
    const newDoc = doc(charsCol);
    await setDoc(newDoc, {
      ...DEFAULT_CHARACTER,
      name: `Герой #${characters.length + 1}`,
      createdAt: Date.now()
    });
    await updateProfile({ activeCharId: newDoc.id });
    showToast('Новый лист персонажа создан!');
  };

  const handleDeleteCharacter = async (charId) => {
    if (!user || !effectiveUid || characters.length <= 1) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'users', effectiveUid, 'characters', charId));
    const remaining = characters.filter((c) => c.id !== charId);
    if (remaining[0]) {
      await updateProfile({ activeCharId: remaining[0].id });
    }
    showToast('Персонаж удалён');
  };

  // Единый обработчик бросков кубиков и заклинаний
  const triggerRoll = async (label, formulaStr, spellMeta = null) => {
    const parsed = formulaStr ? rollDiceFormula(formulaStr) : null;
    const isDmRoll = profile.role === 'dm';
    const rollerName =
      isDmRoll ? `${profile.displayName} (Мастер)` : activeChar?.name || profile.displayName;

    const entry = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 5),
      ownerId: user?.uid || '',
      roller: rollerName,
      label: isDmRoll ? `[Скрыто] ${label}` : label,
      formula: parsed ? parsed.formula : spellMeta ? `${spellMeta.level} кр.` : '',
      rolls: parsed ? parsed.rolls : [],
      modifier: parsed ? parsed.modifier : 0,
      total: parsed ? parsed.total : null,
      isCrit: parsed && parsed.sides === 20 && parsed.count === 1 && parsed.rolls[0] === 20,
      isFumble: parsed && parsed.sides === 20 && parsed.count === 1 && parsed.rolls[0] === 1,
      spellMeta: spellMeta
        ? {
            name: spellMeta.name,
            level: spellMeta.level,
            school: spellMeta.school,
            range: spellMeta.range,
            duration: spellMeta.duration,
            description: spellMeta.description
          }
        : null,
      isSecret: isDmRoll,
      timestamp: Date.now()
    };

    if (parsed) {
      setLocalRolls((prev) => [entry, ...prev].slice(0, 25));
      setRollFeedOpen(true);
    } else if (spellMeta) {
      showToast(`Сотворено заклинание: ${spellMeta.name}`);
    }

    if (user && roomCode && !isDmRoll) {
      try {
        const logsCol = collection(db, 'artifacts', appId, 'public', 'data', `vtt_logs_${roomCode}`);
        await addDoc(logsCol, entry);
      } catch (err) {
        console.error('Ошибка отправки броска в комнату:', err);
      }
    }
  };

  const rollQuickDicePool = async () => {
    const entries = Object.entries(quickDiceCounts).filter(([, qty]) => qty > 0);
    if (entries.length === 0) return;

    const allRolls = [];
    let grandTotal = 0;
    const parts = [];

    for (const [sidesStr, qty] of entries) {
      const sides = Number(sidesStr);
      parts.push(`${qty}d${sides}`);
      for (let i = 0; i < qty; i++) {
        const r = Math.floor(Math.random() * sides) + 1;
        allRolls.push(r);
        grandTotal += r;
      }
    }

    const formulaLabel = parts.join(' + ');
    const isSingleD20 = entries.length === 1 && Number(entries[0][0]) === 20 && entries[0][1] === 1;
    const isDmRoll = profile.role === 'dm';
    const rollerName =
      isDmRoll ? `${profile.displayName} (Мастер)` : activeChar?.name || profile.displayName;

    const entry = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 5),
      ownerId: user?.uid || '',
      roller: rollerName,
      label: isDmRoll ? `[Скрыто] Быстрый бросок: ${formulaLabel}` : `Быстрый бросок: ${formulaLabel}`,
      formula: formulaLabel,
      rolls: allRolls,
      modifier: 0,
      total: grandTotal,
      isCrit: isSingleD20 && allRolls[0] === 20,
      isFumble: isSingleD20 && allRolls[0] === 1,
      spellMeta: null,
      isSecret: isDmRoll,
      timestamp: Date.now()
    };

    setLocalRolls((prev) => [entry, ...prev].slice(0, 25));
    setRollFeedOpen(true);
    setQuickDiceCounts({});

    if (user && roomCode && !isDmRoll) {
      try {
        const logsCol = collection(db, 'artifacts', appId, 'public', 'data', `vtt_logs_${roomCode}`);
        await addDoc(logsCol, entry);
      } catch (err) {
        console.error('Ошибка отправки броска в комнату:', err);
      }
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen font-serif bg-gradient-to-t from-slate-950 to-slate-900 text-slate-200 flex flex-col items-center justify-center p-4">
        <div className="w-14 h-14 rounded-2xl bg-slate-900/80 border border-amber-500/40 overflow-hidden flex items-center justify-center animate-pulse shadow-lg shadow-amber-500/20 mb-3">
          <img src="/squad.png" alt="ULTIMA DRACONIS" className="w-full h-full object-cover" />
        </div>
        <p className="text-xs uppercase tracking-widest text-amber-400 font-bold">
          Открываем врата ULTIMA DRACONIS...
        </p>
      </div>
    );
  }

  if (!gateAuthenticated) {
    return (
      <div className="min-h-screen font-serif bg-gradient-to-t from-slate-950 to-slate-900 text-slate-100 relative overflow-hidden flex items-center justify-center p-4">
        <div className="absolute inset-0 pointer-events-none" />

        <div className="relative z-10 w-full max-w-md bg-slate-900/5 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <img src="/squad.png" alt="ULTIMA DRACONIS" className="w-full h-full object-cover" />
            <h1 className="text-2xl font-serif font-extrabold tracking-wide text-amber-400">
              ULTIMA DRACONIS
            </h1>
            <p className="text-xs font-serif text-slate-400 leading-relaxed">
              Виртуальный стол D&D 5e: листы персонажей, бестиарий, хроника мира и тактические бои
            </p>
          </div>

          <div className="space-y-3">
            {!googleFallbackOpen ? (
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={authLoading}
                className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-bold text-sm flex items-center justify-center gap-3 shadow-lg transition-all"
              >
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-2.9 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.02v3.14C3.05 21.2 7.24 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.18H1.02C.37 7.47 0 8.93 0 10.48s.37 3.01 1.02 4.3l4.01-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.79 0 3.41.62 4.68 1.82l3.51-3.51C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.8 1.02 6.82l4.01 3.14c.98-2.94 3.73-5.21 6.97-5.21Z"
                  />
                </svg>
                <span>Войти через Google аккаунт</span>
              </button>
            ) : (
              <form
                onSubmit={handleGoogleFallbackSubmit}
                className="p-4 rounded-2xl bg-slate-950/35 border border-sky-500/40 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-300 flex items-center gap-1.5">
                    Аккаунт Google (режим предпросмотра)
                  </span>
                  <button
                    type="button"
                    onClick={() => setGoogleFallbackOpen(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <input
                  type="email"
                  required
                  placeholder="Ваш Google Email (example@gmail.com)"
                  value={googleFallbackForm.email}
                  onChange={(e) =>
                    setGoogleFallbackForm({ ...googleFallbackForm, email: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
                <input
                  type="text"
                  placeholder="Отображаемое имя (необязательно)"
                  value={googleFallbackForm.displayName}
                  onChange={(e) =>
                    setGoogleFallbackForm({ ...googleFallbackForm, displayName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs shadow transition-all"
                >
                  Продолжить с Google
                </button>
              </form>
            )}
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-800 w-full" />
            <span className="bg-slate-900 px-3 font-serif text-[11px] uppercase tracking-wider text-slate-500 shrink-0">
              или 
            </span>
            <div className="border-t border-slate-800 w-full" />
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('login');
                  setAuthError('');
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  authTab === 'login'
                    ? 'bg-amber-500 font-serif text-slate-950 shadow-sm'
                    : 'text-slate-400 font-serif hover:text-slate-200'
                }`}
              >
                Вход
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('register');
                  setAuthError('');
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  authTab === 'register'
                    ? 'bg-amber-500 font-serif text-slate-950 shadow-sm'
                    : 'text-slate-400 font-serif hover:text-slate-200'
                }`}
              >
                Регистрация
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs leading-relaxed">
                {authError}
              </div>
            )}

            <form onSubmit={handleManualAuthSubmit} className="space-y-3">
              {authTab === 'register' && (
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Ваше имя в игре</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      placeholder="Напр. Торин или Мастер Эльминстер"
                      value={authForm.displayName}
                      onChange={(e) => setAuthForm({ ...authForm, displayName: e.target.value })}
                      className="w-full font-serif pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] text-slate-400 font-serif block mb-1">Электронная почта (Email)</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="adventurer@example.com"
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Пароль</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="Минимум 6 символов"
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    className="font-serif w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-60 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
              >
                <KeyRound className="w-4 h-4" />
                <span>
                  {authLoading
                    ? 'Подождите...'
                    : authTab === 'register'
                    ? 'Создать аккаунт и войти'
                    : 'Войти в мир'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-serif bg-gradient-to-t from-slate-950 to-slate-900 text-slate-100 flex flex-col">
      <header className="fixed top-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-amber-500/20 shadow-lg shadow-slate-950/60">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-16 h-16 rounded-xl bg-slate-900/5 overflow-hidden flex items-center justify-center">
              <img src="/squadMain.png" alt="ULTIMA DRACONIS" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-serif font-extrabold tracking-wide text-amber-400 leading-none">
                ULTIMA DRACONIS
              </h1>
              <span className="text-[10px] font-serif text-slate-400 tracking-wider uppercase">
                D&D 5e VTT & Companion
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 order-3 sm:order-2 w-full sm:w-auto justify-around">
            {[
              { id: 'character', label: 'Персонаж', icon: Shield },
              { id: 'lore', label: 'Хроника', icon: BookOpen },
              { id: 'bestiary', label: 'Бестиарий', icon: Skull },
              { id: 'battle', label: 'Боевой стол', icon: Sword }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    active
                      ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div ref={profileMenuRef} className="relative order-2 sm:order-3">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              className="flex font-serif items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-amber-500/40 text-xs text-slate-200 transition-all shadow-sm"
              title="Меню профиля, роли и выхода"
            >
              {profile.role === 'dm' ? (
                <Crown className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              ) : (
                <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              )}
              <span className="font-semibold truncate max-w-[120px]">{profile.displayName}</span>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                  profile.role === 'dm'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                }`}
              >
                {profile.role === 'dm' ? 'Мастер' : 'Игрок'}
              </span>
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-slate-900/95 backdrop-blur-xl border border-slate-700/90 rounded-2xl p-3.5 shadow-2xl z-50 space-y-3">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-serif font-bold uppercase tracking-wider text-slate-400 block">
                    Роль за столом
                  </span>
                  <div className="grid grid-cols-2 bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
                    <button
                      type="button"
                      onClick={() => updateProfile({ role: 'player' })}
                      className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        profile.role !== 'dm'
                          ? 'bg-sky-500 text-slate-950 shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <User className="w-3.5 h-3.5 font-serif" /> Игрок
                    </button>
                    <button
                      type="button"
                      onClick={() => updateProfile({ role: 'dm' })}
                      className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        profile.role === 'dm'
                          ? 'bg-purple-500 text-black shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Crown className="w-3.5 h-3.5 font-serif" /> Мастер
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-800">
                  <span className="text-[10px] font-serif font-bold uppercase tracking-wider text-slate-400 block">
                    Имя игрока
                  </span>
                  {isEditingProfile ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setIsEditingProfile(false);
                      }}
                      className="flex items-center gap-1.5"
                    >
                      <input
                        type="text"
                        autoFocus
                        maxLength={30}
                        value={profile.displayName}
                        onChange={(e) => updateProfile({ displayName: e.target.value.slice(0, 30) })}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-amber-500 text-xs text-slate-100 focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="p-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/30"
                        title="Сохранить имя"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsEditingProfile(true)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 transition-colors"
                    >
                      <span className="truncate">{profile.displayName}</span>
                      <span className="flex items-center gap-1 text-[11px] text-amber-400 font-semibold shrink-0">
                        <Edit3 className="w-3.5 h-3.5 font-serif" /> Изменить
                      </span>
                    </button>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      handleSignOutAccount();
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5 font-serif" /> Выйти из аккаунта
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 pt-28 sm:pt-20 pb-5">
        {activeTab === 'character' && (
          <CharacterSheetTab
            characters={characters}
            activeChar={activeChar}
            saveStatus={saveStatus}
            onSelectChar={(id) => updateProfile({ activeCharId: id })}
            onCreateChar={handleCreateCharacter}
            onDeleteChar={handleDeleteCharacter}
            onUpdateChar={handleUpdateCharacter}
            onRoll={triggerRoll}
            showToast={showToast}
          />
        )}

        {activeTab === 'lore' && (
          <LoreChronicleTab
            user={user}
            effectiveUid={effectiveUid}
            profile={profile}
            updateProfile={updateProfile}
            worldsList={worldsList}
            activeWorldId={activeWorldId}
            setActiveWorldId={setActiveWorldId}
            loreEntries={loreEntries}
            showToast={showToast}
          />
        )}

        {activeTab === 'bestiary' && (
          <BestiaryTab
            user={user}
            profile={profile}
            campaignCode={campaignCode}
            bestiaryEntries={bestiaryEntries}
            onRoll={triggerRoll}
            showToast={showToast}
          />
        )}

        {activeTab === 'battle' && (
          <VttBattleTab
            user={user}
            profile={profile}
            updateProfile={updateProfile}
            activeChar={activeChar}
            bestiaryEntries={bestiaryEntries}
            roomCode={roomCode}
            setRoomCode={setRoomCode}
            roomInput={roomInput}
            setRoomInput={setRoomInput}
            roomData={roomData}
            allRoomsList={allRoomsList}
            tokens={tokens}
            roomLogs={roomLogs}
            onRoll={triggerRoll}
            showToast={showToast}
          />
        )}
      </main>

      {/* Плавающая панель кубиков и лога бросков */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
        {rollFeedOpen && localRolls.length > 0 && (
          <div className="w-72 sm:w-80 max-h-64 overflow-y-auto bg-slate-900/95 backdrop-blur-md border border-slate-700 rounded-2xl p-3 shadow-2xl space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="text-[11px] font-serif font-bold uppercase tracking-wider text-amber-400">
                Журнал бросков
              </span>
              <button
                onClick={() => setRollFeedOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {localRolls.map((r) => (
              <div
                key={r.id}
                className={`p-2 rounded-xl border text-xs ${
                  r.isCrit
                    ? 'bg-emerald-950/60 border-emerald-500/50'
                    : r.isFumble
                    ? 'bg-rose-950/60 border-rose-500/50'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200 truncate">{r.label}</span>
                  <span
                    className={`font-mono font-extrabold text-sm ${
                      r.isCrit ? 'text-emerald-400' : r.isFumble ? 'text-rose-400' : 'text-amber-400'
                    }`}
                  >
                    {r.total}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                  {r.formula}: [{r.rolls.join(', ')}] {r.modifier !== 0 ? formatMod(r.modifier) : ''}
                </div>
              </div>
            ))}
          </div>
        )}

        {diceDrawerOpen && (
          <div className="w-72 bg-slate-900/95 backdrop-blur-md border border-amber-500/40 rounded-2xl p-3.5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-serif font-bold text-amber-400">Быстрые кубы</span>
              <button
                onClick={() => setDiceDrawerOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[4, 6, 8, 10, 12, 20, 100].map((sides) => {
                const count = quickDiceCounts[sides] || 0;
                return (
                  <div key={sides} className="relative flex flex-col">
                    <button
                      type="button"
                      onClick={() =>
                        setQuickDiceCounts((prev) => ({
                          ...prev,
                          [sides]: Math.min(30, (prev[sides] || 0) + 1)
                        }))
                      }
                      className={`py-1.5 rounded-xl border font-mono text-xs font-bold transition-colors ${
                        count > 0
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-slate-950 hover:bg-amber-500 hover:text-slate-950 border-slate-800'
                      }`}
                    >
                      {count > 0 ? `${count}d${sides}` : `d${sides}`}
                    </button>
                    {count > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setQuickDiceCounts((prev) => {
                            const next = { ...prev };
                            if (next[sides] <= 1) delete next[sides];
                            else next[sides] -= 1;
                            return next;
                          })
                        }
                        title="Уменьшить на 1"
                        className="mt-1 py-0.5 rounded-lg bg-slate-950 hover:bg-rose-950 border border-slate-800 text-[10px] font-mono text-slate-400 hover:text-rose-300"
                      >
                        −1
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              {Object.values(quickDiceCounts).some((v) => v > 0) && (
                <button
                  type="button"
                  onClick={() => setQuickDiceCounts({})}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 text-xs"
                  title="Сбросить выбранные кубы"
                >
                  Сброс
                </button>
              )}
              <button
                type="button"
                disabled={!Object.values(quickDiceCounts).some((v) => v > 0)}
                onClick={rollQuickDicePool}
                className="flex-1 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-serif font-bold text-xs transition-colors"
              >
                {Object.values(quickDiceCounts).some((v) => v > 0)
                  ? `Кинуть (${Object.entries(quickDiceCounts)
                      .filter(([, q]) => q > 0)
                      .map(([s, q]) => `${q}d${s}`)
                      .join(' + ')})`
                  : 'Выберите кубы'}
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          {localRolls.length > 0 && (
            <button
              onClick={() => setRollFeedOpen(!rollFeedOpen)}
              className="px-3 py-2.5 rounded-2xl bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300 shadow-lg hover:border-amber-500"
            >
              Последний: {localRolls[0].total}
            </button>
          )}
          <button
            onClick={() => setDiceDrawerOpen(!diceDrawerOpen)}
            className="w-12 h-12 font-serif rounded-2xl bg-gradient-to-br from-amber-500 to-red-600 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-500/25 hover:scale-105 transition-transform"
            title="Бросить кубики"
          >
            <Dices className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-4 left-4 z-50 bg-slate-900 border border-amber-500/50 text-amber-200 px-4 py-2.5 rounded-2xl shadow-2xl text-xs font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// ВКЛАДКА 1: ИНТЕРАКТИВНЫЙ ЛИСТ ПЕРСОНАЖА D&D 5E
// ============================================================================
function CharacterSheetTab({
  characters,
  activeChar,
  saveStatus,
  onSelectChar,
  onCreateChar,
  onDeleteChar,
  onUpdateChar,
  onRoll,
  showToast
}) {
  const [sheetSubTab, setSheetSubTab] = useState('main');
  const [charToDelete, setCharToDelete] = useState(null);
  const [newAttack, setNewAttack] = useState({ name: '', bonus: '+0', damage: '1d6', type: 'Рубящий' });
  const [editingAttackId, setEditingAttackId] = useState(null);
  const [editingAttackData, setEditingAttackData] = useState({
    name: '',
    bonus: '',
    damage: '',
    type: ''
  });
  const [showAddResource, setShowAddResource] = useState(false);
  const [newResource, setNewResource] = useState({
    name: '',
    max: 2,
    resetOn: 'short'
  });
  const [spellLevelFilter, setSpellLevelFilter] = useState('all');
  const [showAddSpell, setShowAddSpell] = useState(false);
  const [spellAbilityOpen, setSpellAbilityOpen] = useState(false);
  const spellAbilityRef = useRef(null);
  const [addDamageTypeOpen, setAddDamageTypeOpen] = useState(false);
  const addDamageTypeRef = useRef(null);
  const [editDamageTypeOpen, setEditDamageTypeOpen] = useState(false);
  const editDamageTypeRef = useRef(null);

  useEffect(() => {
    const handleOutsideDropdowns = (e) => {
      if (spellAbilityRef.current && !spellAbilityRef.current.contains(e.target)) {
        setSpellAbilityOpen(false);
      }
      if (addDamageTypeRef.current && !addDamageTypeRef.current.contains(e.target)) {
        setAddDamageTypeOpen(false);
      }
      if (editDamageTypeRef.current && !editDamageTypeRef.current.contains(e.target)) {
        setEditDamageTypeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideDropdowns);
    document.addEventListener('touchstart', handleOutsideDropdowns);
    return () => {
      document.removeEventListener('mousedown', handleOutsideDropdowns);
      document.removeEventListener('touchstart', handleOutsideDropdowns);
    };
  }, []);

  const [newSpell, setNewSpell] = useState({
    name: '',
    level: 1,
    school: 'Воплощение',
    castingTime: '1 действие',
    range: '60 фт.',
    components: 'В, С',
    duration: 'Мгновенная',
    concentration: false,
    isAttack: false,
    damageDice: '',
    description: ''
  });

  if (!activeChar) {
    return (
      <div className="p-12 text-center font-serif text-slate-400 text-sm">
        Загрузка листа персонажа...
      </div>
    );
  }

  const profBonus = getProficiencyBonus(activeChar.level);
  const perceptionProfLevel = activeChar.skillProfs?.perception
    ? Number(activeChar.skillProfs.perception)
    : 0;
  const passivePerception =
    10 + getModifier(activeChar.stats?.wis) + perceptionProfLevel * profBonus;

  const insightProfLevel = activeChar.skillProfs?.insight
    ? Number(activeChar.skillProfs.insight)
    : 0;
  const passiveInsight =
    10 + getModifier(activeChar.stats?.wis) + insightProfLevel * profBonus;

  const investigationProfLevel = activeChar.skillProfs?.investigation
    ? Number(activeChar.skillProfs.investigation)
    : 0;
  const passiveInvestigation =
    10 + getModifier(activeChar.stats?.int) + investigationProfLevel * profBonus;

  const strScore = Number(activeChar.stats?.str) || 10;
  const strMod = getModifier(strScore);
  const longJumpRunning = Math.max(0, strScore);
  const longJumpStanding = Math.floor(longJumpRunning / 2);
  const highJumpRunning = Math.max(0, 3 + strMod);
  const highJumpStanding = Math.floor(highJumpRunning / 2);

  const spellAbilityKey = activeChar.spellcastingAbility || 'none';
  const spellAbilityMod =
    spellAbilityKey !== 'none' ? getModifier(activeChar.stats?.[spellAbilityKey]) : 0;
  const spellSaveDC = 8 + profBonus + spellAbilityMod;
  const spellAttackBonus = profBonus + spellAbilityMod;
  const currentSlots = activeChar.spellSlots || DEFAULT_SPELL_SLOTS;
  const spellsList = activeChar.spells || [];
  const classResourcesList = Array.isArray(activeChar.classResources)
    ? activeChar.classResources
    : [];

  const creatureSize = activeChar.size || 'Средний';
  const sizeCarryMult =
    creatureSize === 'Крошечный'
      ? 0.5
      : creatureSize === 'Большой'
      ? 2
      : creatureSize === 'Огромный'
      ? 4
      : 1;
  const carryCapacity = Math.floor(strScore * 15 * sizeCarryMult);
  const pushDragLift = carryCapacity * 2;
  const dailyFoodWater =
    creatureSize === 'Крошечный'
      ? { food: '1/4 фунта', water: '1/4 галлона' }
      : creatureSize === 'Большой'
      ? { food: '4 фунта', water: '4 галлона' }
      : creatureSize === 'Огромный'
      ? { food: '16 фунтов', water: '16 галлонов' }
      : { food: '1 фунт', water: '1 галлон' };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 256, 0.8);
      await onUpdateChar({ avatar: dataUrl });
      showToast('Аватар токена обновлён!');
    } catch {
      showToast('Не удалось загрузить изображение.');
    }
  };

  const handleStatChange = (key, rawVal) => {
    const nextStats = { ...(activeChar.stats || {}) };
    if (rawVal === '') {
      nextStats[key] = '';
    } else {
      nextStats[key] = Math.max(1, Math.min(30, parseInt(rawVal, 10)));
    }
    onUpdateChar({ stats: nextStats });
  };

  const toggleSaveProf = (key) => {
    const next = { ...(activeChar.saveProfs || {}), [key]: !activeChar.saveProfs?.[key] };
    onUpdateChar({ saveProfs: next });
  };

  const cycleSkillProf = (key) => {
    const cur = activeChar.skillProfs?.[key] ? Number(activeChar.skillProfs[key]) : 0;
    const nextVal = (cur + 1) % 3;
    onUpdateChar({ skillProfs: { ...(activeChar.skillProfs || {}), [key]: nextVal } });
  };

  const addAttack = (e) => {
    e.preventDefault();
    if (!newAttack.name.trim()) return;
    const created = {
      id: Date.now().toString(),
      name: newAttack.name.trim(),
      bonus: newAttack.bonus.trim() || '+0',
      damage: newAttack.damage.trim() || '1d6',
      type: newAttack.type.trim() || 'Обычный'
    };
    onUpdateChar({ attacks: [...(activeChar.attacks || []), created] });
    setNewAttack({ name: '', bonus: '+0', damage: '1d6', type: 'Рубящий' });
  };

  const startEditAttack = (atk) => {
    setEditingAttackId(atk.id);
    setEditingAttackData({
      name: atk.name || '',
      bonus: atk.bonus || '+0',
      damage: atk.damage || '1d6',
      type: atk.type || ''
    });
  };

  const saveEditAttack = (e) => {
    e.preventDefault();
    const updated = (activeChar.attacks || []).map((a) =>
      a.id === editingAttackId
        ? {
            ...a,
            name: editingAttackData.name.trim() || a.name,
            bonus: editingAttackData.bonus.trim() || '+0',
            damage: editingAttackData.damage.trim() || '1d6',
            type: editingAttackData.type.trim() || 'Обычный'
          }
        : a
    );
    onUpdateChar({ attacks: updated });
    setEditingAttackId(null);
    showToast('Атака обновлена!');
  };

  const removeAttack = (id) => {
    onUpdateChar({ attacks: (activeChar.attacks || []).filter((a) => a.id !== id) });
  };

  const handleAddResource = (e) => {
    e.preventDefault();
    if (!newResource.name.trim()) return;
    const maxVal = Math.max(1, Math.min(999, Number(newResource.max) || 1));
    const created = {
      id: 'res_' + Date.now().toString(),
      name: newResource.name.trim(),
      current: maxVal,
      max: maxVal,
      resetOn: newResource.resetOn || 'short'
    };
    onUpdateChar({ classResources: [...classResourcesList, created] });
    setNewResource({ name: '', max: 2, resetOn: 'short' });
    setShowAddResource(false);
    showToast(`Ресурс «${created.name}» добавлен!`);
  };

  const handleUpdateResource = (resId, patch) => {
    const updated = classResourcesList.map((r) => {
      if (r.id !== resId) return r;
      const next = { ...r, ...patch };
      const maxNum = Math.max(1, Number(next.max) || 1);
      next.max = maxNum;
      next.current = Math.max(0, Math.min(maxNum, Number(next.current) ?? 0));
      return next;
    });
    onUpdateChar({ classResources: updated });
  };

  const handleRemoveResource = (resId) => {
    onUpdateChar({
      classResources: classResourcesList.filter((r) => r.id !== resId)
    });
  };

  const handleLongRest = () => {
    const resetSlots = {};
    Object.keys(currentSlots).forEach((lvl) => {
      resetSlots[lvl] = { ...currentSlots[lvl], used: 0 };
    });
    const restoredResources = classResourcesList.map((r) =>
      r.resetOn === 'short' || r.resetOn === 'long'
        ? { ...r, current: Math.max(1, Number(r.max) || 1) }
        : r
    );
    const restoredCount = classResourcesList.filter(
      (r) => (r.resetOn === 'short' || r.resetOn === 'long') && r.current < r.max
    ).length;

    onUpdateChar({
      hpCurrent: activeChar.hpMax,
      spellSlots: resetSlots,
      classResources: restoredResources
    });
    showToast(
      restoredCount > 0
        ? `Долгий отдых завершён: хиты, ячейки и ресурсы класса (${restoredCount}) восстановлены!`
        : 'Долгий отдых завершён: хиты и ячейки заклинаний восстановлены!'
    );
  };

  const handleShortRest = () => {
    const diceStr = String(activeChar.hitDice || '1d8').trim();
    const match = diceStr.match(/(\d+)?\s*[dдк]\s*(\d+)/i);
    const dieSides = match ? parseInt(match[2], 10) : 8;
    const conMod = getModifier(activeChar.stats?.con);
    const rolled = Math.floor(Math.random() * dieSides) + 1;
    const healed = Math.max(1, rolled + conMod);
    const curHp = Number(activeChar.hpCurrent) || 0;
    const maxHp = Number(activeChar.hpMax) || 10;
    const nextHp = Math.min(maxHp, curHp + healed);
    const actualHealed = nextHp - curHp;

    const restoredShortResources = classResourcesList.map((r) =>
      r.resetOn === 'short' ? { ...r, current: Math.max(1, Number(r.max) || 1) } : r
    );
    const restoredShortNames = classResourcesList
      .filter((r) => r.resetOn === 'short' && r.current < r.max)
      .map((r) => r.name);

    const patch = { classResources: restoredShortResources };
    if (actualHealed > 0) {
      patch.hpCurrent = nextHp;
    }
    onUpdateChar(patch);

    if (actualHealed > 0) {
      onRoll(`Короткий отдых (кость хитов)`, `1d${dieSides}${formatMod(conMod)}`);
    }

    const resSuffix =
      restoredShortNames.length > 0 ? ` Восстановлено: ${restoredShortNames.join(', ')}.` : '';
    if (actualHealed > 0) {
      showToast(
        `Короткий отдых: +${actualHealed} HP (${rolled} ${formatMod(conMod)}).${resSuffix}`
      );
    } else {
      showToast(`Короткий отдых завершён.${resSuffix || ' Все доступные ресурсы уже полны.'}`);
    }
  };

  const handleSlotMaxChange = (lvl, raw) => {
    const val = raw === '' ? '' : Math.max(0, Math.min(9, parseInt(raw, 10)));
    const curUsed = currentSlots[lvl]?.used || 0;
    onUpdateChar({
      spellSlots: {
        ...currentSlots,
        [lvl]: {
          max: val,
          used: typeof val === 'number' ? Math.min(curUsed, val) : curUsed
        }
      }
    });
  };

  const toggleSlotPip = (lvl, idx) => {
    const slot = currentSlots[lvl] || { max: 0, used: 0 };
    const nextUsed = idx < slot.used ? idx : idx + 1;
    onUpdateChar({
      spellSlots: {
        ...currentSlots,
        [lvl]: { ...slot, used: nextUsed }
      }
    });
  };

  const handleAddSpell = (e) => {
    e.preventDefault();
    if (!newSpell.name.trim()) return;
    const created = {
      ...newSpell,
      id: 'sp_' + Date.now().toString(),
      prepared: true
    };
    onUpdateChar({ spells: [...spellsList, created] });
    setNewSpell({
      name: '',
      level: 1,
      school: 'Воплощение',
      castingTime: '1 действие',
      range: '60 фт.',
      components: 'В, С',
      duration: 'Мгновенная',
      concentration: false,
      isAttack: false,
      damageDice: '',
      description: ''
    });
    setShowAddSpell(false);
    showToast(`Заклинание «${created.name}» добавлено!`);
  };

  const toggleSpellPrepared = (id) => {
    onUpdateChar({
      spells: spellsList.map((s) => (s.id === id ? { ...s, prepared: !s.prepared } : s))
    });
  };

  const removeSpell = (id) => {
    onUpdateChar({ spells: spellsList.filter((s) => s.id !== id) });
  };

  const handleCastSpell = (sp) => {
    const lvl = Number(sp.level) || 0;
    if (lvl > 0) {
      const slot = currentSlots[lvl] || { max: 0, used: 0 };
      if ((slot.used || 0) < (slot.max || 0)) {
        onUpdateChar({
          spellSlots: {
            ...currentSlots,
            [lvl]: { ...slot, used: (slot.used || 0) + 1 }
          }
        });
      } else {
        showToast(`Нет свободных ячеек ${lvl} круга!`);
      }
    }
    if (sp.isAttack && spellAbilityKey !== 'none') {
      onRoll(`Заклинание: ${sp.name} (Атака)`, `1d20${formatMod(spellAttackBonus)}`, sp);
    } else if (sp.damageDice) {
      onRoll(`Заклинание: ${sp.name}`, sp.damageDice, sp);
    } else {
      onRoll(sp.name, null, sp);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          {characters.map((c) => (
            <button
              key={c.id}
              onClick={() => onSelectChar(c.id)}
              className={`px-3 py-1.5 rounded-xl text-left border transition-all ${
                c.id === activeChar.id
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <div className="text-xs font-serif font-bold leading-tight">
                {c.name || 'Безымянный'} (ур. {c.level || 1})
              </div>
              <div
                className={`text-[10px] leading-tight mt-0.5 ${
                  c.id === activeChar.id ? 'text-slate-900/80 font-medium' : 'text-slate-500'
                }`}
              >
                {[c.race, c.className].filter(Boolean).join(' • ') || 'Без расы и класса'}
              </div>
            </button>
          ))}
          <button
            onClick={onCreateChar}
            disabled={characters.length >= 10}
            title={characters.length >= 10 ? 'Достигнут максимум (10 персонажей)' : 'Создать нового героя'}
            className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed border border-dashed border-slate-700 text-xs font-semibold text-amber-300 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5 font-serif" /> Новый герой ({characters.length}/10)
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-serif text-slate-500">
            {saveStatus === 'saving'
              ? 'Сохранение...'
              : saveStatus === 'error'
              ? 'Ошибка сохранения'
              : '✓ Сохранено в облаке'}
          </span>
          {characters.length > 1 && (
            <button
              onClick={() => setCharToDelete(activeChar)}
              className="p-1.5 rounded-lg font-serif text-slate-500 hover:text-rose-400"
              title="Удалить текущего персонажа"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {charToDelete && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-serif font-bold text-rose-300">Подтверждение удаления персонажа</h3>
            <p className="text-xs font-serif sm:text-sm text-slate-300 leading-relaxed">
              Вы действительно хотите удалить персонажа{' '}
              <strong className="text-amber-300">«{charToDelete.name || 'Безымянный'}»</strong>?
              Это действие нельзя отменить.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCharToDelete(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-serif font-semibold text-slate-200"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={async () => {
                  const id = charToDelete.id;
                  setCharToDelete(null);
                  await onDeleteChar(id);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-serif font-bold text-white"
              >
                Удалить персонажа
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-slate-900 border border-amber-500/25 rounded-2xl p-4 sm:p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <div className="relative group shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-950 border-2 border-amber-500/50 flex items-center justify-center overflow-hidden shadow-inner">
              {activeChar.avatar ? (
                <img src={activeChar.avatar} alt={activeChar.name} className="w-full h-full object-cover" />
              ) : (
                <Shield className="w-10 h-10 text-amber-500/40" />
              )}
            </div>
            <label className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex flex-col items-center justify-center cursor-pointer text-[11px] font-serif font-semibold text-amber-300">
              <Upload className="w-4 h-4 mb-1" />
              <span>Токен</span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
            <div className="sm:col-span-2">
              <label className="text-[11px] uppercase tracking-wider font-serif text-slate-400">Имя Персонажа</label>
              <input
                type="text"
                value={activeChar.name || ''}
                onChange={(e) => onUpdateChar({ name: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-base font-bold text-amber-300 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider font-serif text-slate-400">Раса / Народ</label>
              <input
                type="text"
                value={activeChar.race || ''}
                onChange={(e) => onUpdateChar({ race: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider font-serif text-slate-400">Класс</label>
              <input
                type="text"
                value={activeChar.className || ''}
                onChange={(e) => onUpdateChar({ className: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider font-serif text-slate-400">Уровень</label>
              <input
                type="text"
                inputMode="numeric"
                value={activeChar.level ?? ''}
                onFocus={(e) => e.target.select()}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, '');
                  if (raw === '') {
                    onUpdateChar({ level: '' });
                    return;
                  }
                  onUpdateChar({ level: Math.max(1, Math.min(20, parseInt(raw, 10))) });
                }}
                onBlur={() => {
                  if (!activeChar.level) onUpdateChar({ level: 1 });
                }}
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono font-serif font-bold text-amber-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider font-serif text-slate-400">Предыстория</label>
              <input
                type="text"
                value={activeChar.background || ''}
                onChange={(e) => onUpdateChar({ background: e.target.value })}
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 font-serif text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider font-serif text-slate-400">Мировоззрение</label>
              <input
                type="text"
                value={activeChar.alignment || ''}
                onChange={(e) => onUpdateChar({ alignment: e.target.value })}
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl px-3 py-1.5 flex flex-col justify-center">
              <span className="text-[10px] uppercase tracking-wider font-serif text-slate-400">Бонус Мастерства</span>
              <span className="text-lg font-extrabold text-amber-400 font-mono">
                {formatMod(profBonus)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSheetSubTab('main')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              sheetSubTab === 'main'
                ? 'bg-amber-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Shield className="w-4 h-4 font-serif" /> Характеристики и Бой
          </button>

          <button
            onClick={() => setSheetSubTab('spells')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              sheetSubTab === 'spells'
                ? 'bg-purple-600 text-white shadow-sm shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Wand2 className="w-4 h-4 font-serif" /> Заклинания ({spellsList.length})
          </button>

          <button
            onClick={() => setSheetSubTab('story')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              sheetSubTab === 'story'
                ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4 font-serif" /> История и Личность
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleShortRest}
            className="px-3.5 py-2 rounded-xl bg-teal-950/70 hover:bg-teal-900/80 border border-teal-500/40 text-teal-200 text-xs font-serif font-semibold flex items-center gap-1.5 transition-all"
            title="Потратить кость хитов (1к + мод. ТЕЛ) и восстановить ресурсы короткого отдыха"
          >
            <Heart className="w-3.5 h-3.5 text-emerald-400 font-serif" /> Короткий отдых
          </button>

          <button
            onClick={handleLongRest}
            className="px-3.5 py-2 rounded-xl bg-indigo-950/70 hover:bg-indigo-900/80 border border-indigo-500/40 text-indigo-200 text-xs font-serif font-semibold flex items-center gap-1.5 transition-all"
            title="Восстановить все хиты, ячейки заклинаний и ресурсы класса"
          >
            <Moon className="w-3.5 h-3.5 text-amber-300 font-serif" /> Долгий отдых
          </button>
        </div>
      </div>

      {sheetSubTab === 'spells' && (
        <div className="space-y-6 font-serif">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div ref={spellAbilityRef} className="relative bg-slate-900 border border-purple-500/30 rounded-2xl p-4">
              <label className="text-[11px] uppercase tracking-wider text-slate-400 font-serif block mb-1.5">
                Базовая характеристика заклинаний
              </label>
              {(() => {
                const options = [
                  { value: 'none', title: 'Нет (не заклинатель)', sub: 'Заклинания без базовой характеристики' },
                  { value: 'int', title: 'Интеллект', sub: 'Волшебник, Изобретатель, Мистический рыцарь' },
                  { value: 'wis', title: 'Мудрость', sub: 'Жрец, Друид, Следопыт, Монах' },
                  { value: 'cha', title: 'Харизма', sub: 'Бард, Колдун, Паладин, Чародей' }
                ];
                const currentOpt = options.find((o) => o.value === spellAbilityKey) || options[0];
                return (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setSpellAbilityOpen((prev) => !prev)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-950/80 border border-slate-800 hover:border-purple-500/50 text-left flex items-center justify-between gap-2 transition-all shadow-inner"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-purple-300 truncate">{currentOpt.title}</div>
                        <div className="text-[10px] text-slate-500 truncate">{currentOpt.sub}</div>
                      </div>
                      <svg
                        className={`w-4 h-4 text-purple-400 shrink-0 transition-transform duration-200 ${
                          spellAbilityOpen ? 'rotate-180' : ''
                        }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    {spellAbilityOpen && (
                      <div className="absolute left-0 right-0 mt-2 bg-slate-900/95 backdrop-blur-xl border border-purple-500/40 rounded-2xl p-1.5 shadow-2xl z-30 space-y-1">
                        {options.map((opt) => {
                          const isSelected = opt.value === spellAbilityKey;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                onUpdateChar({ spellcastingAbility: opt.value });
                                setSpellAbilityOpen(false);
                              }}
                              className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition-all ${
                                isSelected
                                  ? 'bg-purple-600/25 border border-purple-400/50 text-purple-200 shadow-sm'
                                  : 'hover:bg-slate-800/80 border border-transparent text-slate-300'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold truncate">{opt.title}</div>
                                <div className="text-[10px] text-slate-400 truncate">{opt.sub}</div>
                              </div>
                              {isSelected && <Check className="w-4 h-4 text-purple-300 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-4 flex flex-col items-center justify-center">
              <span className="text-[11px] uppercase tracking-wider text-slate-400">
                Сложность спасброска (Сл)
              </span>
              <span className="text-3xl font-extrabold text-purple-300 mt-1 font-mono">
                {spellAbilityKey === 'none' ? '—' : spellSaveDC}
              </span>
            </div>

            <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-4 flex flex-col items-center justify-center">
              <span className="text-[11px] uppercase tracking-wider text-slate-400">
                Бонус атаки заклинанием
              </span>
              {spellAbilityKey === 'none' ? (
                <span className="text-3xl font-extrabold text-slate-600 mt-1 font-mono">—</span>
              ) : (
                <button
                  onClick={() => onRoll('Атака заклинанием', `1d20${formatMod(spellAttackBonus)}`)}
                  className="text-3xl font-extrabold text-amber-400 hover:scale-105 transition-transform mt-1 font-mono"
                  title="Бросить атаку заклинанием"
                >
                  {formatMod(spellAttackBonus)}
                </button>
              )}
            </div>
          </div>

          <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" /> Ячейки заклинаний по кругам
              </h4>
              <span className="text-[11px] text-slate-500">
                Укажите максимум ячеек и отмечайте потраченные кружки
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((lvl) => {
                const slot = currentSlots[lvl] || { max: 0, used: 0 };
                const max = slot.max || 0;
                const used = slot.used || 0;
                return (
                  <div
                    key={lvl}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-purple-950/70 border border-purple-500/30 text-purple-300 font-mono text-xs font-bold">
                        {lvl} круг
                      </span>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400">
                        <span>Макс:</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={slot.max ?? ''}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => handleSlotMaxChange(lvl, e.target.value.replace(/\D/g, ''))}
                          onBlur={() => {
                            if (slot.max === '') handleSlotMaxChange(lvl, '0');
                          }}
                          className="w-10 py-0.5 rounded bg-slate-900 border border-slate-700 text-center font-mono text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1 flex-wrap justify-end">
                      {max === 0 ? (
                        <span className="text-[11px] text-slate-600 italic">нет</span>
                      ) : (
                        Array.from({ length: max }).map((_, idx) => {
                          const isSpent = idx < used;
                          return (
                            <button
                              key={idx}
                              onClick={() => toggleSlotPip(lvl, idx)}
                              title={isSpent ? 'Ячейка потрачена (нажмите, чтобы восстановить)' : 'Ячейка доступна'}
                              className={`w-4 h-4 rounded-full border transition-all ${
                                isSpent
                                  ? 'bg-slate-800 border-slate-600'
                                  : 'bg-purple-500 border-purple-300 shadow-sm shadow-purple-500/50'
                              }`}
                            />
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                onClick={() => setSpellLevelFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                  spellLevelFilter === 'all'
                    ? 'bg-purple-600 border-purple-400 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Все ({spellsList.length})
              </button>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((lvl) => {
                const count = spellsList.filter((s) => Number(s.level) === lvl).length;
                if (count === 0 && lvl > 3) return null;
                return (
                  <button
                    key={lvl}
                    onClick={() => setSpellLevelFilter(lvl)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all shrink-0 ${
                      spellLevelFilter === lvl
                        ? 'bg-purple-600 border-purple-400 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {lvl === 0 ? 'Заговоры' : `${lvl} кр.`} ({count})
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setShowAddSpell(!showAddSpell)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" /> Добавить заклинание
            </button>
          </div>

          {showAddSpell && (
            <form
              onSubmit={handleAddSpell}
              className="bg-slate-900 border border-purple-500/40 rounded-2xl p-5 space-y-4"
            >
              <h4 className="text-sm font-bold text-purple-300">Новое заклинание / Заговор</h4>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Название (Щит, Лечащее слово...)"
                  value={newSpell.name}
                  onChange={(e) => setNewSpell({ ...newSpell, name: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-purple-500"
                />
                <select
                  value={newSpell.level}
                  onChange={(e) => setNewSpell({ ...newSpell, level: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-purple-500"
                >
                  <option value={0}>0 круг (Заговор)</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((l) => (
                    <option key={l} value={l}>
                      {l} круг
                    </option>
                  ))}
                </select>
                <select
                  value={newSpell.school}
                  onChange={(e) => setNewSpell({ ...newSpell, school: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-purple-500"
                >
                  {SPELL_SCHOOLS.map((sc) => (
                    <option key={sc} value={sc}>
                      {sc}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Время (1 действие)"
                  value={newSpell.castingTime}
                  onChange={(e) => setNewSpell({ ...newSpell, castingTime: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-purple-500"
                />
                <input
                  type="text"
                  placeholder="Дистанция / Площадь (60 фт.)"
                  value={newSpell.range}
                  onChange={(e) => setNewSpell({ ...newSpell, range: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-purple-500"
                />
                <input
                  type="text"
                  placeholder="Компоненты (В, С, М)"
                  value={newSpell.components}
                  onChange={(e) => setNewSpell({ ...newSpell, components: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-purple-500"
                />
                <input
                  type="text"
                  placeholder="Длительность (Мгновенная)"
                  value={newSpell.duration}
                  onChange={(e) => setNewSpell({ ...newSpell, duration: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <input
                  type="text"
                  placeholder="Кубики урона/лечения (напр. 3d8)"
                  value={newSpell.damageDice}
                  onChange={(e) => setNewSpell({ ...newSpell, damageDice: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono focus:outline-none focus:border-purple-500"
                />
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newSpell.isAttack}
                    onChange={(e) => setNewSpell({ ...newSpell, isAttack: e.target.checked })}
                    className="accent-purple-500"
                  />
                  Требует бросок атаки заклинанием
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newSpell.concentration}
                    onChange={(e) => setNewSpell({ ...newSpell, concentration: e.target.checked })}
                    className="accent-amber-500"
                  />
                  Концентрация (К)
                </label>
              </div>

              <textarea
                rows={3}
                placeholder="Описание эффекта заклинания, спасброски и масштабирование на высоких кругах..."
                value={newSpell.description}
                onChange={(e) => setNewSpell({ ...newSpell, description: e.target.value })}
                className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-purple-500"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddSpell(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                >
                  Сохранить в гримуар
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {spellsList
              .filter((s) => spellLevelFilter === 'all' || Number(s.level) === Number(spellLevelFilter))
              .sort((a, b) => (Number(a.level) || 0) - (Number(b.level) || 0))
              .map((sp) => {
                const lvl = Number(sp.level) || 0;
                return (
                  <div
                    key={sp.id}
                    className={`bg-slate-900 border rounded-2xl p-4 flex flex-col justify-between space-y-3 transition-all ${
                      sp.prepared || lvl === 0
                        ? 'border-purple-500/35'
                        : 'border-slate-800 opacity-75'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {lvl > 0 && (
                            <button
                              onClick={() => toggleSpellPrepared(sp.id)}
                              title={sp.prepared ? 'Подготовлено' : 'Не подготовлено'}
                              className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                                sp.prepared
                                  ? 'bg-purple-500 border-purple-300 text-white'
                                  : 'border-slate-600 hover:border-purple-400'
                              }`}
                            >
                              {sp.prepared && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </button>
                          )}
                          <div>
                            <h5 className="font-bold text-sm text-purple-200 flex items-center gap-1.5">
                              {sp.name}
                              {sp.concentration && (
                                <span
                                  className="px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-mono"
                                  title="Требует концентрации"
                                >
                                  К
                                </span>
                              )}
                            </h5>
                            <span className="text-[11px] text-slate-400">
                              {lvl === 0 ? 'Заговор' : `${lvl} круг`} • {sp.school}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleCastSpell(sp)}
                            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-1 shadow-sm"
                            title={lvl > 0 ? 'Сотворить (потратит 1 ячейку)' : 'Сотворить заговор'}
                          >
                            <Flame className="w-3.5 h-3.5 text-amber-300" /> Сотворить
                          </button>

                          <button
                            onClick={() => removeSpell(sp.id)}
                            className="p-1.5 text-slate-500 hover:text-rose-400"
                            title="Удалить заклинание"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-slate-950/70 p-2 rounded-xl border border-slate-800/80 text-slate-300">
                        <div>
                          <span className="text-slate-500">Время:</span> {sp.castingTime}
                        </div>
                        <div>
                          <span className="text-slate-500">Дистанция:</span> {sp.range}
                        </div>
                        <div>
                          <span className="text-slate-500">Комп.:</span> {sp.components}
                        </div>
                        <div>
                          <span className="text-slate-500">Длит.:</span> {sp.duration}
                        </div>
                      </div>

                      {sp.damageDice && (
                        <div className="text-xs font-mono text-amber-300">
                          Эффект / Урон: <span className="font-bold">{sp.damageDice}</span>
                          {sp.isAttack && spellAbilityKey !== 'none' && (
                            <span className="text-slate-400 ml-2">(Атака {formatMod(spellAttackBonus)})</span>
                          )}
                        </div>
                      )}

                      <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                        {sp.description}
                      </p>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {sheetSubTab === 'story' && (
        <div className="space-y-5 font-serif">
          <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <User className="w-4 h-4" /> Описание внешности персонажа
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                { key: 'age', label: 'Возраст', placeholder: '28 лет' },
                { key: 'height', label: 'Рост', placeholder: '182 см' },
                { key: 'weight', label: 'Вес', placeholder: '80 кг' },
                { key: 'eyes', label: 'Цвет глаз', placeholder: 'Серые' },
                { key: 'skin', label: 'Кожа', placeholder: 'Смуглая' },
                { key: 'hair', label: 'Волосы', placeholder: 'Чёрные' }
              ].map((field) => (
                <div key={field.key} className="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5">
                  <label className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    placeholder={field.placeholder}
                    value={activeChar.appearance?.[field.key] || ''}
                    onChange={(e) =>
                      onUpdateChar({
                        appearance: {
                          ...(activeChar.appearance || {}),
                          [field.key]: e.target.value
                        }
                      })
                    }
                    className="w-full bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-4 space-y-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-sky-400 block mb-1.5">
                  Языки
                </label>
                <input
                  type="text"
                  placeholder="Общий, Эльфийский, Дварфийский..."
                  value={activeChar.languages || ''}
                  onChange={(e) => onUpdateChar({ languages: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-4 space-y-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1.5">
                  Союзники и Организации
                </label>
                <textarea
                  rows={2}
                  placeholder="Гильдии, ордена, покровители, верные спутники..."
                  value={activeChar.allies || ''}
                  onChange={(e) => onUpdateChar({ allies: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-emerald-400 block mb-1.5">
                  Цели и Задачи
                </label>
                <textarea
                  rows={2}
                  placeholder="Личные квесты, долгосрочные амбиции и текущие задачи..."
                  value={activeChar.goals || ''}
                  onChange={(e) => onUpdateChar({ goals: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-5 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Scroll className="w-4 h-4" /> История персонажа (Предыстория и Биография)
            </h3>
            <textarea
              ref={(el) => {
                if (el) {
                  el.style.height = 'auto';
                  el.style.height = `${Math.max(200, el.scrollHeight)}px`;
                }
              }}
              value={activeChar.backstory || ''}
              onChange={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.max(200, e.target.scrollHeight)}px`;
                onUpdateChar({ backstory: e.target.value });
              }}
              placeholder="Напишите историю жизни вашего героя, его прошлое, поворотные события и причину, по которой он отправился в путь..."
              className="w-full min-h-[200px] p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 leading-relaxed resize-y overflow-hidden focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      )}

      {sheetSubTab === 'main' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3.5">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Характеристики, Спасброски и Навыки
              </h3>
            </div>

            {ABILITIES.map((ab) => {
              const score = activeChar.stats?.[ab.key] ?? 10;
              const mod = getModifier(score);
              const isSaveProf = Boolean(activeChar.saveProfs?.[ab.key]);
              const saveTotal = mod + (isSaveProf ? profBonus : 0);
              const linkedSkills = SKILLS.filter((sk) => sk.ability === ab.key);

              return (
                <div
                  key={ab.key}
                  className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 hover:border-amber-500/35 rounded-2xl p-3.5 flex gap-3.5 transition-all"
                >
                  <div className="w-24 shrink-0 bg-slate-950/90 border border-slate-800/90 rounded-xl p-2.5 flex flex-col items-center justify-center text-center">
                    <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      {ab.label}
                    </span>
                    <button
                      onClick={() => onRoll(`Проверка: ${ab.label}`, `1d20${formatMod(mod)}`)}
                      className="my-1 text-2xl font-extrabold text-amber-400 hover:scale-110 transition-transform font-mono"
                      title={`Бросить проверку: ${ab.label}`}
                    >
                      {formatMod(mod)}
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={activeChar.stats?.[ab.key] ?? ''}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => handleStatChange(ab.key, e.target.value.replace(/\D/g, ''))}
                      onBlur={() => {
                        if (activeChar.stats?.[ab.key] === '') handleStatChange(ab.key, '10');
                      }}
                      className="w-14 py-0.5 rounded-lg bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 text-center text-xs font-mono text-slate-300 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-center space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between px-2.5 py-1 rounded-xl bg-slate-950/80 border border-slate-800/80">
                      <button
                        onClick={() => toggleSaveProf(ab.key)}
                        className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                          isSaveProf ? 'bg-amber-500 border-amber-400' : 'border-slate-600 hover:border-slate-400'
                        }`}
                        title="Владение спасброском"
                      />
                      <span className="text-xs font-semibold text-slate-300 flex-1 ml-2 truncate">
                        Спасбросок
                      </span>
                      <button
                        onClick={() => onRoll(`Спасбросок: ${ab.label}`, `1d20${formatMod(saveTotal)}`)}
                        className="font-mono text-xs font-bold text-amber-400 hover:underline ml-2"
                      >
                        {formatMod(saveTotal)}
                      </button>
                    </div>

                    {linkedSkills.length > 0 ? (
                      <div className="space-y-1 pt-0.5">
                        {linkedSkills.map((sk) => {
                          const profLevel = activeChar.skillProfs?.[sk.key]
                            ? Number(activeChar.skillProfs[sk.key])
                            : 0;
                          const total = mod + profLevel * profBonus;

                          return (
                            <div
                              key={sk.key}
                              className="flex items-center justify-between px-2.5 py-1 rounded-lg hover:bg-slate-800/60 transition-colors"
                            >
                              <button
                                onClick={() => cycleSkillProf(sk.key)}
                                title="Нажмите: Нет → Владение → Компетентность (x2)"
                                className={`w-4 h-4 rounded-full border flex items-center justify-center text-[9px] font-bold transition-all shrink-0 ${
                                  profLevel === 2
                                    ? 'bg-purple-500 border-purple-300 text-white'
                                    : profLevel === 1
                                    ? 'bg-amber-500 border-amber-300 text-slate-950'
                                    : 'border-slate-600 hover:border-slate-400'
                                }`}
                              >
                                {profLevel === 2 ? '2' : profLevel === 1 ? '✓' : ''}
                              </button>

                              <span className="text-xs text-slate-200 flex-1 ml-2 truncate">
                                {sk.label}
                              </span>

                              <button
                                onClick={() => onRoll(`Навык: ${sk.label}`, `1d20${formatMod(total)}`)}
                                className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 font-mono text-xs font-bold text-amber-400 hover:border-amber-500 ml-2"
                              >
                                {formatMod(total)}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="px-2.5 py-1 text-[11px] text-slate-500 italic">
                        Нет привязанных навыков
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-3.5 space-y-2 shadow-md">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span>Пассивные чувства</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800/90">
                  <span className="text-slate-200 font-medium">Пассивная Мудрость (Внимательность)</span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-amber-500/35 font-mono text-sm font-extrabold text-amber-400">
                    {passivePerception}
                  </span>
                </div>

                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800/90">
                  <span className="text-slate-200 font-medium">Пассивная Мудрость (Проницательность)</span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-amber-500/35 font-mono text-sm font-extrabold text-amber-400">
                    {passiveInsight}
                  </span>
                </div>

                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800/90">
                  <span className="text-slate-200 font-medium">Пассивный Интеллект (Анализ)</span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 border border-amber-500/35 font-mono text-sm font-extrabold text-amber-400">
                    {passiveInvestigation}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/5 backdrop-blur-xl border border-emerald-500/35 rounded-2xl p-3.5 space-y-2 shadow-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
                  <Navigation className="w-3.5 h-3.5 shrink-0" />
                  <span>Прыжки (от Силы {strScore})</span>
                </div>
                <span className="text-[10px] text-slate-500">Правила D&D 5e</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-800/90 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                    Прыжок в длину
                  </span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-slate-400 text-[11px]">С разбегом (10 фт):</span>
                    <span className="font-mono font-extrabold text-emerald-300 text-sm">
                      {longJumpRunning} фт.
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-slate-500 text-[11px]">С места:</span>
                    <span className="font-mono font-bold text-slate-300 text-xs">
                      {longJumpStanding} фт.
                    </span>
                  </div>
                </div>

                <div className="px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-800/90 space-y-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                    Прыжок в высоту
                  </span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-slate-400 text-[11px]">С разбегом (10 фт):</span>
                    <span className="font-mono font-extrabold text-sky-300 text-sm">
                      {highJumpRunning} фт.
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-slate-500 text-[11px]">С места:</span>
                    <span className="font-mono font-bold text-slate-300 text-xs">
                      {highJumpStanding} фт.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-2.5 space-y-2 shadow-md">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-400">
                  <Shield className="w-3 h-3 shrink-0" />
                  <span>Владения Доспехами</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
                  {[
                    { key: 'light', label: 'Лёгкие' },
                    { key: 'medium', label: 'Средние' },
                    { key: 'heavy', label: 'Тяжёлые' },
                    { key: 'shields', label: 'Щиты' }
                  ].map((item) => {
                    const active = Boolean(activeChar.armorProfs?.[item.key]);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          onUpdateChar({
                            armorProfs: {
                              ...(activeChar.armorProfs || {}),
                              [item.key]: !active
                            }
                          })
                        }
                        className={`px-2 py-1 rounded-lg border flex items-center gap-1.5 text-left transition-all ${
                          active
                            ? 'bg-amber-950/35 border-amber-500/50 text-amber-200 shadow-sm shadow-amber-500/10'
                            : 'bg-slate-950/90 border-slate-800/90 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                            active
                              ? 'bg-amber-500 border-amber-300 text-slate-950 shadow-sm shadow-amber-500/40'
                              : 'bg-slate-900 border-slate-700 text-slate-600'
                          }`}
                        >
                          <Shield className="w-2.5 h-2.5" />
                        </div>
                        <span
                          className={`text-[11px] font-semibold truncate ${
                            active ? 'text-amber-300' : ''
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-400">
                  <Sword className="w-3 h-3 shrink-0" />
                  <span>Владение оружием</span>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {[
                    { key: 'simple', label: 'Простое' },
                    { key: 'martial', label: 'Воинское' }
                  ].map((item) => {
                    const active = Boolean(activeChar.weaponProfs?.[item.key]);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() =>
                          onUpdateChar({
                            weaponProfs: {
                              ...(activeChar.weaponProfs || {}),
                              [item.key]: !active
                            }
                          })
                        }
                        className={`px-2 py-1 rounded-lg border flex items-center gap-1.5 text-left transition-all ${
                          active
                            ? 'bg-amber-950/35 border-amber-500/50 text-amber-200 shadow-sm shadow-amber-500/10'
                            : 'bg-slate-950/90 border-slate-800/90 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                            active
                              ? 'bg-amber-500 border-amber-300 text-slate-950 shadow-sm shadow-amber-500/40'
                              : 'bg-slate-900 border-slate-700 text-slate-600'
                          }`}
                        >
                          <Sword className="w-2.5 h-2.5" />
                        </div>
                        <span
                          className={`text-[11px] font-semibold truncate ${
                            active ? 'text-amber-300' : ''
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-xl p-2.5 flex flex-col items-center">
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    <Shield className="w-3.5 h-3.5 text-sky-400" />
                    <span>КД</span>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={activeChar.ac ?? ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const raw = e.target.value.replace(/\D/g, '');
                      onUpdateChar({ ac: raw === '' ? '' : parseInt(raw, 10) });
                    }}
                    onBlur={() => {
                      if (activeChar.ac === '') onUpdateChar({ ac: 10 });
                    }}
                    className="w-14 mt-1 text-center text-lg font-extrabold bg-slate-950 border border-slate-800 rounded-lg py-0.5 text-sky-300 font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-xl p-2.5 flex flex-col items-center">
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>Инициатива</span>
                  </div>
                  <button
                    onClick={() => {
                      const initTotal =
                        getModifier(activeChar.stats?.dex) + (Number(activeChar.initiativeBonus) || 0);
                      onRoll('Инициатива', `1d20${formatMod(initTotal)}`);
                    }}
                    className="mt-1 text-lg font-extrabold text-amber-400 hover:scale-105 transition-transform font-mono py-0.5"
                    title="Бросить инициативу"
                  >
                    {formatMod(
                      getModifier(activeChar.stats?.dex) + (Number(activeChar.initiativeBonus) || 0)
                    )}
                  </button>
                </div>

                <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-xl p-2.5 flex flex-col items-center">
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Скорость</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={activeChar.speed ?? ''}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '');
                        onUpdateChar({ speed: raw === '' ? '' : parseInt(raw, 10) });
                      }}
                      onBlur={() => {
                        if (activeChar.speed === '') onUpdateChar({ speed: 30 });
                      }}
                      className="w-14 text-center text-lg font-extrabold bg-slate-950 border border-slate-800 rounded-lg py-0.5 text-emerald-300 font-mono focus:outline-none focus:border-emerald-500"
                    />
                    <span className="text-[10px] text-slate-500">фт.</span>
                  </div>
                </div>

                <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-xl p-2.5 flex flex-col items-center">
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-400">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    <span>Владение</span>
                  </div>
                  <button
                    onClick={() => onRoll('Проверка с бонусом владения', `1d20${formatMod(profBonus)}`)}
                    className="mt-1 text-lg font-extrabold text-purple-300 hover:scale-105 transition-transform font-mono py-0.5"
                    title={`Автоматически от уровня ${activeChar.level || 1} (нажмите для броска 1d20${formatMod(profBonus)})`}
                  >
                    {formatMod(profBonus)}
                  </button>
                </div>
              </div>

              <div
                className={`rounded-xl px-3.5 py-2 border flex items-center justify-between gap-2 transition-all ${
                  activeChar.inspiration
                    ? 'bg-amber-950/35 border-amber-500/50 shadow-sm shadow-amber-500/10'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onUpdateChar({ inspiration: !activeChar.inspiration })}
                  className="flex items-center gap-2.5 text-left group"
                >
                  <div
                    className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                      activeChar.inspiration
                        ? 'bg-amber-500 border-amber-300 text-slate-950 shadow-sm shadow-amber-500/40'
                        : 'bg-slate-950 border-slate-700 text-slate-600 group-hover:border-amber-500/50'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span
                      className={`text-xs font-bold block leading-tight ${
                        activeChar.inspiration ? 'text-amber-300' : 'text-slate-300'
                      }`}
                    >
                      Вдохновение
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {activeChar.inspiration
                        ? 'Активно — даёт преимущество на один бросок атаки, спасбросок или проверку характеристики'
                        : 'Нажмите, чтобы отметить получение вдохновения'}
                    </span>
                  </div>
                </button>
              </div>
            </div>

            <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-4 space-y-3">
              {(() => {
                const curHpNum = Number(activeChar.hpCurrent) || 0;
                const maxHpNum = Math.max(1, Number(activeChar.hpMax) || 1);
                const hpRatio = Math.max(0, Math.min(1, curHpNum / maxHpNum));
                const hpTheme =
                  hpRatio > 0.66
                    ? {
                        iconWrap: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400',
                        input: 'border-emerald-500/45 text-emerald-300 focus:border-emerald-400'
                      }
                    : hpRatio > 0.33
                    ? {
                        iconWrap: 'bg-amber-500/15 border-amber-500/35 text-amber-400',
                        input: 'border-amber-500/45 text-amber-300 focus:border-amber-400'
                      }
                    : {
                        iconWrap: 'bg-rose-500/15 border-rose-500/35 text-rose-400',
                        input: 'border-rose-500/45 text-rose-300 focus:border-rose-400'
                      };

                return (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${hpTheme.iconWrap}`}
                      >
                        <Heart className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-slate-400 block">
                          Пункты Здоровья (Хиты)
                        </span>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={activeChar.hpCurrent ?? ''}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/\D/g, '');
                              onUpdateChar({ hpCurrent: raw === '' ? '' : parseInt(raw, 10) });
                            }}
                            onBlur={() => {
                              if (activeChar.hpCurrent === '') onUpdateChar({ hpCurrent: 0 });
                            }}
                            className={`w-16 px-2 py-0.5 rounded-lg bg-slate-950 border text-lg font-extrabold font-mono text-center focus:outline-none transition-colors ${hpTheme.input}`}
                            title="Текущие хиты"
                          />
                          <span className="text-slate-500 font-bold">/</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={activeChar.hpMax ?? ''}
                            onFocus={(e) => e.target.select()}
                            onChange={(e) => {
                              const raw = e.target.value.replace(/\D/g, '');
                              onUpdateChar({ hpMax: raw === '' ? '' : Math.max(1, parseInt(raw, 10)) });
                            }}
                            onBlur={() => {
                              if (!activeChar.hpMax) onUpdateChar({ hpMax: 1 });
                            }}
                            className="w-16 px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-base font-bold text-slate-300 font-mono text-center focus:outline-none focus:border-amber-500"
                            title="Максимум хитов"
                          />
                        </div>
                      </div>

                      <div className="pl-3 border-l border-slate-800">
                        <span className="text-[11px] uppercase tracking-wider text-sky-400 block">
                          Врем. хиты
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={activeChar.hpTemp ?? ''}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/\D/g, '');
                            onUpdateChar({ hpTemp: raw === '' ? '' : Math.max(0, parseInt(raw, 10)) });
                          }}
                          onBlur={() => {
                            if (activeChar.hpTemp === '') onUpdateChar({ hpTemp: 0 });
                          }}
                          className="w-16 mt-0.5 px-2 py-0.5 rounded-lg bg-slate-950 border border-sky-500/40 text-base font-extrabold text-sky-300 font-mono text-center focus:outline-none focus:border-sky-400"
                          title="Временные хиты (снимаются первыми при получении урона)"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {[-5, -1, +1, +5].map((delta) => (
                        <button
                          key={delta}
                          onClick={() => {
                            let curHp = activeChar.hpCurrent || 0;
                            let tempHp = activeChar.hpTemp || 0;
                            if (delta < 0) {
                              let dmg = Math.abs(delta);
                              if (tempHp > 0) {
                                const absorbed = Math.min(tempHp, dmg);
                                tempHp -= absorbed;
                                dmg -= absorbed;
                              }
                              curHp = Math.max(0, curHp - dmg);
                            } else {
                              curHp = Math.min(activeChar.hpMax, curHp + delta);
                            }
                            onUpdateChar({ hpCurrent: curHp, hpTemp: tempHp });
                          }}
                          className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold border transition-all ${
                            delta < 0
                              ? 'bg-rose-950/60 border-rose-500/40 text-rose-300 hover:bg-rose-900/60'
                              : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60'
                          }`}
                        >
                          {delta > 0 ? `+${delta}` : delta}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <div className="pt-2.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Кости хитов:</span>
                  <input
                    type="text"
                    value={activeChar.hitDice || '1к8'}
                    onChange={(e) => onUpdateChar({ hitDice: e.target.value })}
                    className="w-16 px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-center"
                  />
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-emerald-400 font-semibold">Успехи:</span>
                    {[1, 2, 3].map((n) => (
                      <button
                        key={n}
                        onClick={() =>
                          onUpdateChar({
                            deathSaves: {
                              ...activeChar.deathSaves,
                              successes: activeChar.deathSaves?.successes === n ? n - 1 : n
                            }
                          })
                        }
                        className={`w-3.5 h-3.5 rounded-full border ${
                          (activeChar.deathSaves?.successes || 0) >= n
                            ? 'bg-emerald-500 border-emerald-300'
                            : 'border-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-rose-400 font-semibold">Провалы:</span>
                    {[1, 2, 3].map((n) => (
                      <button
                        key={n}
                        onClick={() =>
                          onUpdateChar({
                            deathSaves: {
                              ...activeChar.deathSaves,
                              failures: activeChar.deathSaves?.failures === n ? n - 1 : n
                            }
                          })
                        }
                        className={`w-3.5 h-3.5 rounded-full border ${
                          (activeChar.deathSaves?.failures || 0) >= n
                            ? 'bg-rose-500 border-rose-300'
                            : 'border-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-400" /> Ресурсы Класса
                </h3>

                <button
                  type="button"
                  onClick={() => setShowAddResource((prev) => !prev)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-slate-950 border border-amber-500/40 text-amber-300 font-bold text-[11px] flex items-center gap-1 transition-all"
                >
                  <Plus className="w-3 h-3" /> Добавить
                </button>
              </div>

              {showAddResource && (
                <form
                  onSubmit={handleAddResource}
                  className="bg-slate-950/90 border border-amber-500/40 rounded-xl p-2.5 space-y-2"
                >
                  <div className="flex flex-wrap gap-1">
                    {CLASS_RESOURCE_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          setNewResource({
                            name: preset.name,
                            max: preset.max,
                            resetOn: preset.resetOn
                          })
                        }
                        className="px-2 py-0.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-[10px] text-slate-300 transition-colors"
                      >
                        {preset.name} ({preset.max})
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 items-center">
                    <input
                      type="text"
                      required
                      placeholder="Название (Ярость, Очки Ки...)"
                      value={newResource.name}
                      onChange={(e) => setNewResource({ ...newResource, name: e.target.value })}
                      className="sm:col-span-5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                    <div className="sm:col-span-2 flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1">
                      <span className="text-[10px] text-slate-400">Макс:</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={newResource.max}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/\D/g, '');
                          setNewResource({
                            ...newResource,
                            max: raw === '' ? '' : Math.max(1, Math.min(999, parseInt(raw, 10)))
                          });
                        }}
                        onBlur={() => {
                          if (!newResource.max) setNewResource({ ...newResource, max: 1 });
                        }}
                        className="w-full bg-transparent text-xs font-mono font-bold text-amber-300 text-center focus:outline-none"
                      />
                    </div>
                    <select
                      value={newResource.resetOn}
                      onChange={(e) => setNewResource({ ...newResource, resetOn: e.target.value })}
                      className="sm:col-span-3 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      <option value="short">Короткий отдых</option>
                      <option value="long">Долгий отдых</option>
                      <option value="manual">Вручную</option>
                    </select>
                    <button
                      type="submit"
                      className="sm:col-span-2 py-1 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors"
                    >
                      Создать
                    </button>
                  </div>
                </form>
              )}

              {classResourcesList.length === 0 ? (
                <div className="text-center py-2.5 px-3 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-[11px] text-slate-500">
                  Нет счётчиков ресурсов. Нажмите «Добавить» для отслеживания Ярости, Ки или зарядов.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {classResourcesList.map((res) => {
                    const cur = Math.max(0, Number(res.current) || 0);
                    const max = Math.max(1, Number(res.max) || 1);
                    const isShort = res.resetOn === 'short';
                    const isLong = res.resetOn === 'long';
                    const showPips = max <= 8;

                    return (
                      <div
                        key={res.id}
                        className="bg-slate-950/90 border border-slate-800 hover:border-amber-500/35 rounded-xl px-2.5 py-2 flex flex-col gap-1.5 transition-all"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-bold text-xs text-slate-100 truncate">
                              {res.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const order = ['short', 'long', 'manual'];
                                const nextMode =
                                  order[(order.indexOf(res.resetOn || 'short') + 1) % order.length];
                                handleUpdateResource(res.id, { resetOn: nextMode });
                              }}
                              title="Нажмите, чтобы сменить условие восстановления на отдыхе"
                              className={`shrink-0 px-1.5 py-0.2 rounded border text-[9px] font-semibold transition-colors ${
                                isShort
                                  ? 'bg-teal-950/70 border-teal-500/40 text-teal-300'
                                  : isLong
                                  ? 'bg-indigo-950/70 border-indigo-500/40 text-indigo-300'
                                  : 'bg-slate-900 border-slate-700 text-slate-400'
                              }`}
                            >
                              {isShort ? '↻ Кор.' : isLong ? '☾ Долг.' : '• Ручн.'}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveResource(res.id)}
                            className="p-0.5 text-slate-600 hover:text-rose-400 transition-colors shrink-0"
                            title="Удалить счётчик ресурса"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          {showPips ? (
                            <div className="flex items-center gap-1 flex-wrap">
                              {Array.from({ length: max }).map((_, idx) => {
                                const filled = idx < cur;
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => {
                                      const nextCur = idx < cur ? idx : idx + 1;
                                      handleUpdateResource(res.id, { current: nextCur });
                                    }}
                                    title={
                                      filled
                                        ? 'Заряд доступен (нажмите, чтобы потратить)'
                                        : 'Заряд потрачен (нажмите, чтобы восстановить)'
                                    }
                                    className={`w-3.5 h-3.5 rounded-full border transition-all ${
                                      filled
                                        ? isShort
                                          ? 'bg-teal-400 border-teal-200 shadow-sm shadow-teal-400/40'
                                          : 'bg-amber-400 border-amber-200 shadow-sm shadow-amber-400/40'
                                        : 'bg-slate-900 border-slate-600 hover:border-slate-400'
                                    }`}
                                  />
                                );
                              })}
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleUpdateResource(res.id, { current: cur - 1 })}
                                className="px-1.5 py-0.2 rounded bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 font-mono text-[11px] font-bold"
                              >
                                −1
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateResource(res.id, { current: cur + 1 })}
                                className="px-1.5 py-0.2 rounded bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-500/40 text-emerald-300 font-mono text-[11px] font-bold"
                              >
                                +1
                              </button>
                            </div>
                          )}

                          <div className="flex items-center gap-0.5 font-mono text-[11px] shrink-0">
                            <input
                              type="text"
                              inputMode="numeric"
                              value={cur}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => {
                                const raw = e.target.value.replace(/\D/g, '');
                                handleUpdateResource(res.id, {
                                  current: raw === '' ? 0 : parseInt(raw, 10)
                                });
                              }}
                              className="w-8 py-0.2 rounded bg-slate-900 border border-slate-700 text-center font-bold text-amber-300 focus:outline-none focus:border-amber-500"
                              title="Текущий запас"
                            />
                            <span className="text-slate-500">/</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              value={max}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => {
                                const raw = e.target.value.replace(/\D/g, '');
                                if (raw !== '') {
                                  handleUpdateResource(res.id, {
                                    max: Math.max(1, Math.min(999, parseInt(raw, 10)))
                                  });
                                }
                              }}
                              className="w-8 py-0.2 rounded bg-slate-900 border border-slate-700 text-center text-slate-300 focus:outline-none focus:border-amber-500"
                              title="Максимум зарядов"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Sword className="w-4 h-4" /> Атаки и Боевые Действия
              </h3>

              <div className="space-y-2">
                {(activeChar.attacks || []).map((atk) =>
                  editingAttackId === atk.id ? (
                    <form
                      key={atk.id}
                      onSubmit={saveEditAttack}
                      className="bg-slate-950 border border-amber-500/50 rounded-xl p-2.5 space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Название"
                          value={editingAttackData.name}
                          onChange={(e) =>
                            setEditingAttackData({ ...editingAttackData, name: e.target.value })
                          }
                          className="sm:col-span-2 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-amber-200 focus:outline-none focus:border-amber-500"
                        />
                        <div ref={editDamageTypeRef} className="relative sm:col-span-2">
                          <button
                            type="button"
                            onClick={() => setEditDamageTypeOpen((prev) => !prev)}
                            className="w-full px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/50 text-xs text-slate-200 flex items-center justify-between gap-1.5 transition-colors"
                          >
                            <span className="truncate">{editingAttackData.type || 'Рубящий'}</span>
                            <svg
                              className={`w-3.5 h-3.5 text-amber-400 shrink-0 transition-transform ${
                                editDamageTypeOpen ? 'rotate-180' : ''
                              }`}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="6 9 12 15 18 9" />
                            </svg>
                          </button>
                          {editDamageTypeOpen && (
                            <div className="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-slate-900/95 backdrop-blur-xl border border-amber-500/40 rounded-xl p-1 shadow-2xl z-30 space-y-0.5">
                              {DAMAGE_TYPES.map((dmgType) => {
                                const selected = (editingAttackData.type || 'Рубящий') === dmgType;
                                return (
                                  <button
                                    key={dmgType}
                                    type="button"
                                    onClick={() => {
                                      setEditingAttackData({ ...editingAttackData, type: dmgType });
                                      setEditDamageTypeOpen(false);
                                    }}
                                    className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between transition-colors ${
                                      selected
                                        ? 'bg-amber-500/20 text-amber-300 font-bold'
                                        : 'text-slate-300 hover:bg-slate-800'
                                    }`}
                                  >
                                    <span>{dmgType}</span>
                                    {selected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400">Попадание:</span>
                            <input
                              type="text"
                              placeholder="+5"
                              value={editingAttackData.bonus}
                              onChange={(e) =>
                                setEditingAttackData({ ...editingAttackData, bonus: e.target.value })
                              }
                              className="w-16 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-center text-amber-300 focus:outline-none focus:border-amber-500"
                            />
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400">Урон:</span>
                            <input
                              type="text"
                              placeholder="1d8+3"
                              value={editingAttackData.damage}
                              onChange={(e) =>
                                setEditingAttackData({ ...editingAttackData, damage: e.target.value })
                              }
                              className="w-20 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-center text-rose-300 focus:outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingAttackId(null)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                          >
                            Отмена
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Сохранить
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div
                      key={atk.id}
                      className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 border border-slate-800 rounded-xl p-2.5"
                    >
                      <div className="font-semibold text-sm text-slate-200 min-w-[120px]">
                        {atk.name}
                        <span className="block text-[10px] text-slate-500">{atk.type}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => onRoll(`Атака: ${atk.name}`, `1d20${atk.bonus}`)}
                          className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold hover:bg-amber-500 hover:text-slate-950 transition-colors"
                        >
                          Попадание {atk.bonus}
                        </button>

                        <button
                          onClick={() => onRoll(`Урон: ${atk.name}`, atk.damage)}
                          className="px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 font-mono text-xs font-bold hover:bg-rose-500 hover:text-white transition-colors"
                        >
                          Урон {atk.damage}
                        </button>

                        <button
                          onClick={() => startEditAttack(atk)}
                          className="p-1 text-slate-500 hover:text-amber-400"
                          title="Редактировать атаку"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => removeAttack(atk.id)}
                          className="p-1 text-slate-500 hover:text-rose-400"
                          title="Удалить атаку"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )
                )}
              </div>

              <form onSubmit={addAttack} className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Оружие / Заговор"
                  value={newAttack.name}
                  onChange={(e) => setNewAttack({ ...newAttack, name: e.target.value })}
                  className="col-span-2 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
                />
                <div ref={addDamageTypeRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setAddDamageTypeOpen((prev) => !prev)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 hover:border-amber-500/50 text-xs text-slate-200 flex items-center justify-between gap-1 transition-colors"
                    title="Выберите тип урона"
                  >
                    <span className="truncate">{newAttack.type || 'Рубящий'}</span>
                    <svg
                      className={`w-3.5 h-3.5 text-amber-400 shrink-0 transition-transform ${
                        addDamageTypeOpen ? 'rotate-180' : ''
                      }`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                  {addDamageTypeOpen && (
                    <div className="absolute left-0 min-w-[165px] mt-1.5 max-h-52 overflow-y-auto bg-slate-900/95 backdrop-blur-xl border border-amber-500/40 rounded-xl p-1 shadow-2xl z-30 space-y-0.5">
                      {DAMAGE_TYPES.map((dmgType) => {
                        const selected = (newAttack.type || 'Рубящий') === dmgType;
                        return (
                          <button
                            key={dmgType}
                            type="button"
                            onClick={() => {
                              setNewAttack({ ...newAttack, type: dmgType });
                              setAddDamageTypeOpen(false);
                            }}
                            className={`w-full px-2.5 py-1.5 rounded-lg text-left text-xs flex items-center justify-between transition-colors ${
                              selected
                                ? 'bg-amber-500/20 text-amber-300 font-bold'
                                : 'text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <span>{dmgType}</span>
                            {selected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="+5"
                  value={newAttack.bonus}
                  onChange={(e) => setNewAttack({ ...newAttack, bonus: e.target.value })}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-center focus:outline-none focus:border-amber-500"
                />
                <input
                  type="text"
                  placeholder="1d8+3"
                  value={newAttack.damage}
                  onChange={(e) => setNewAttack({ ...newAttack, damage: e.target.value })}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-center focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="col-span-2 sm:col-span-1 px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400"
                >
                  + Добавить
                </button>
              </form>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Backpack className="w-4 h-4" /> Кошель и Монеты
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
                    <span className="text-slate-100 font-bold">ПМ:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={activeChar.currency?.pp ?? ''}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '');
                        onUpdateChar({
                          currency: { ...activeChar.currency, pp: raw === '' ? '' : parseInt(raw, 10) }
                        });
                      }}
                      onBlur={() => {
                        if (activeChar.currency?.pp === '') {
                          onUpdateChar({ currency: { ...activeChar.currency, pp: 0 } });
                        }
                      }}
                      className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-center focus:outline-none focus:border-amber-500"
                    />
                    <span className="text-amber-400 font-bold">ЗМ:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={activeChar.currency?.gp ?? ''}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '');
                        onUpdateChar({
                          currency: { ...activeChar.currency, gp: raw === '' ? '' : parseInt(raw, 10) }
                        });
                      }}
                      onBlur={() => {
                        if (activeChar.currency?.gp === '') {
                          onUpdateChar({ currency: { ...activeChar.currency, gp: 0 } });
                        }
                      }}
                      className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-center focus:outline-none focus:border-amber-500"
                    />
                    <span className="text-slate-300 font-bold">СМ:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={activeChar.currency?.sp ?? ''}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '');
                        onUpdateChar({
                          currency: { ...activeChar.currency, sp: raw === '' ? '' : parseInt(raw, 10) }
                        });
                      }}
                      onBlur={() => {
                        if (activeChar.currency?.sp === '') {
                          onUpdateChar({ currency: { ...activeChar.currency, sp: 0 } });
                        }
                      }}
                      className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-center focus:outline-none focus:border-amber-500"
                    />
                    <span className="text-orange-400 font-bold">ММ:</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={activeChar.currency?.cp ?? ''}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '');
                        onUpdateChar({
                          currency: { ...activeChar.currency, cp: raw === '' ? '' : parseInt(raw, 10) }
                        });
                      }}
                      onBlur={() => {
                        if (activeChar.currency?.cp === '') {
                          onUpdateChar({ currency: { ...activeChar.currency, cp: 0 } });
                        }
                      }}
                      className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-center focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Backpack className="w-4 h-4" /> Снаряжение и Инвентарь
                  </h4>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative group flex flex-col items-center">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Грузоподъёмность
                      </span>
                      <div className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs font-bold text-slate-200">
                        {carryCapacity} / {pushDragLift} фунт.
                      </div>
                      <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-full mb-1.5 right-0 z-20 whitespace-nowrap bg-slate-100 text-slate-900 rounded-xl px-3 py-2 text-xs shadow-xl border border-slate-300">
                        <div>
                          Еды в день: <strong>{dailyFoodWater.food}</strong>
                        </div>
                        <div>
                          Воды в день: <strong>{dailyFoodWater.water}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-center">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Размер
                      </label>
                      <select
                        value={creatureSize}
                        onChange={(e) => onUpdateChar({ size: e.target.value })}
                        className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200 focus:outline-none focus:border-amber-500"
                      >
                        <option value="Крошечный">Крошечный</option>
                        <option value="Маленький">Маленький</option>
                        <option value="Средний">Средний</option>
                        <option value="Большой">Большой</option>
                        <option value="Огромный">Огромный</option>
                      </select>
                    </div>
                  </div>
                </div>
                <RichCharacterTextBlock
                  value={activeChar.equipment || ''}
                  onChange={(val) => onUpdateChar({ equipment: val })}
                  placeholder="Перечислите доспехи, оружие, зелья, магические предметы и походное снаряжение..."
                  minHeight={150}
                />
              </div>

              <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-5 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Способности и Умения
                </h4>
                <RichCharacterTextBlock
                  value={activeChar.features || ''}
                  onChange={(val) => onUpdateChar({ features: val })}
                  placeholder="Опишите расовые особенности, классовые способности и умения архетипа..."
                  minHeight={150}
                />
              </div>

              <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-5 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-purple-400" /> Черты
                </h4>
                <RichCharacterTextBlock
                  value={activeChar.feats || ''}
                  onChange={(val) => onUpdateChar({ feats: val })}
                  placeholder="Перечислите выбранные черты персонажа (Мастер больших двуручных, Бдительный, Боевой заклинатель...)"
                  minHeight={130}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// РЕДАКТОР ТЕКСТА ЛИСТА ПЕРСОНАЖА С ПАНЕЛЬЮ ФОРМАТИРОВАНИЯ ПРИ ВЫДЕЛЕНИИ
// ============================================================================
function RichCharacterTextBlock({ value, onChange, placeholder, minHeight = 140 }) {
  const editorRef = useRef(null);
  const [toolbarPos, setToolbarPos] = useState(null);

  const normalizeHtml = (raw) => {
    if (!raw) return '';
    if (/<[a-z][\s\S]*>/i.test(raw)) return raw;
    return raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br>');
  };

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const desired = normalizeHtml(value);
    if (el.innerHTML !== desired && document.activeElement !== el) {
      el.innerHTML = desired;
    }
  }, [value]);

  const updateToolbarFromSelection = () => {
    const el = editorRef.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0 || sel.isCollapsed) {
      setToolbarPos(null);
      return;
    }
    const range = sel.getRangeAt(0);
    if (!el.contains(range.commonAncestorContainer)) {
      setToolbarPos(null);
      return;
    }
    const text = sel.toString();
    if (!text.trim()) {
      setToolbarPos(null);
      return;
    }
    const rect = range.getBoundingClientRect();
    const hostRect = el.parentElement.getBoundingClientRect();
    setToolbarPos({
      top: Math.max(-44, rect.top - hostRect.top - 42),
      left: Math.max(8, Math.min(hostRect.width - 255, rect.left - hostRect.left))
    });
  };

  const applyFormat = (cmd, arg = null) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    try {
      document.execCommand('styleWithCSS', false, true);
    } catch {}
    document.execCommand(cmd, false, arg);
    onChange(el.innerHTML);
    setTimeout(updateToolbarFromSelection, 0);
  };

  return (
    <div className="relative">
      {toolbarPos && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          style={{ top: `${toolbarPos.top}px`, left: `${toolbarPos.left}px` }}
          className="absolute z-30 flex items-center gap-1 bg-slate-900/95 backdrop-blur-xl border border-amber-500/50 rounded-xl px-2 py-1 shadow-2xl"
        >
          <button
            type="button"
            onClick={() => applyFormat('bold')}
            className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-100 font-extrabold text-xs flex items-center justify-center transition-colors"
            title="Жирный"
          >
            Ж
          </button>
          <button
            type="button"
            onClick={() => applyFormat('italic')}
            className="w-7 h-7 rounded-lg hover:bg-slate-800 text-slate-100 italic font-serif text-xs flex items-center justify-center transition-colors"
            title="Курсив"
          >
            К
          </button>
          <div className="w-px h-4 bg-slate-700 mx-0.5" />
          <div className="flex items-center gap-1">
            {RICH_TEXT_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => applyFormat('foreColor', c.hex)}
                style={{ backgroundColor: c.hex }}
                title={`Цвет текста: ${c.label}`}
                className="w-4 h-4 rounded-full border border-slate-700 hover:scale-115 transition-transform"
              />
            ))}
          </div>
        </div>
      )}

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        onMouseUp={updateToolbarFromSelection}
        onKeyUp={updateToolbarFromSelection}
        onBlur={() => setTimeout(() => setToolbarPos(null), 150)}
        style={{ minHeight: `${minHeight}px` }}
        className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 leading-relaxed focus:outline-none focus:border-amber-500 whitespace-pre-wrap break-words empty:before:content-[attr(data-placeholder)] empty:before:text-slate-500 empty:before:pointer-events-none"
      />
    </div>
  );
}

// ============================================================================
// ВКЛАДКА 2: ХРОНОЛОГИЯ И МИР (NPC / СОБЫТИЯ / ЛОКАЦИИ)
// ============================================================================
function LoreChronicleTab({
  user,
  effectiveUid,
  profile,
  updateProfile,
  worldsList,
  activeWorldId,
  setActiveWorldId,
  loreEntries,
  showToast
}) {
  const isDM = profile.role === 'dm';
  const [newWorldName, setNewWorldName] = useState('');
  const [newWorldDesc, setNewWorldDesc] = useState('');
  const [isCreatingWorld, setIsCreatingWorld] = useState(false);
  const [joinWorldCode, setJoinWorldCode] = useState('');
  const [worldToDelete, setWorldToDelete] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntryId, setSelectedEntryId] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [partyRosterOpen, setPartyRosterOpen] = useState(false);
  const [partyRosterLoading, setPartyRosterLoading] = useState(false);
  const [partyCharactersList, setPartyCharactersList] = useState([]);
  const [inspectedCharId, setInspectedCharId] = useState('');
  const [inspectedSubTab, setInspectedSubTab] = useState('main');

  const [formState, setFormState] = useState({
    category: 'npc',
    name: '',
    image: '',
    origin: '',
    faction: '',
    status: 'alive',
    eraDate: '',
    description: '',
    dmSecret: ''
  });

  const joinedCodes = profile.joinedWorldCodes || [];
  const availableWorlds = isDM
    ? worldsList
    : worldsList.filter(
        (w) =>
          joinedCodes.includes(w.code) ||
          (Array.isArray(w.memberIds) && w.memberIds.includes(effectiveUid))
      );

  const activeWorld =
    availableWorlds.find((w) => w.id === activeWorldId || w.code === activeWorldId) || null;

  const handleSelectWorld = async (world) => {
    const idToUse = world?.code || world?.id || '';
    setActiveWorldId(idToUse);
    setSelectedEntryId('');
    await updateProfile({ activeWorldId: idToUse });
  };

  const handleCreateWorld = async (e) => {
    e.preventDefault();
    if (!user || !isDM || !newWorldName.trim()) return;
    const code = generateCode();
    const worldRef = doc(db, 'artifacts', appId, 'public', 'data', 'lore_worlds', code);
    await setDoc(worldRef, {
      code,
      name: newWorldName.trim(),
      description: newWorldDesc.trim(),
      hostId: effectiveUid || user.uid,
      hostName: profile.displayName,
      memberIds: [effectiveUid || user.uid],
      createdAt: Date.now()
    });
    setNewWorldName('');
    setNewWorldDesc('');
    setIsCreatingWorld(false);
    setActiveWorldId(code);
    await updateProfile({ activeWorldId: code });
    showToast(`Мир «${newWorldName.trim()}» создан! Код: ${code}`);
  };

  const handleJoinWorldByCode = async (e) => {
    e.preventDefault();
    const clean = joinWorldCode.trim().toUpperCase();
    if (!clean) return;
    const found = worldsList.find((w) => (w.code || w.id)?.toUpperCase() === clean);
    if (!found) {
      showToast(`Мир с кодом ${clean} не найден.`);
      return;
    }
    const worldCodeKey = found.code || found.id;
    const nextJoined = Array.from(new Set([...joinedCodes, worldCodeKey]));
    const nextMembers = Array.from(new Set([...(found.memberIds || []), effectiveUid]));
    await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'lore_worlds', found.id), {
      memberIds: nextMembers
    });
    setJoinWorldCode('');
    setActiveWorldId(worldCodeKey);
    await updateProfile({ activeWorldId: worldCodeKey, joinedWorldCodes: nextJoined });
    showToast(`Вы присоединились к миру «${found.name}»!`);
  };

  const handleConfirmDeleteWorld = async () => {
    if (!user || !isDM || !worldToDelete) return;
    const target = worldToDelete;
    const worldKey = target.code || target.id;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'lore_worlds', target.id));
      if (activeWorldId === target.id || activeWorldId === worldKey) {
        setActiveWorldId('');
        setSelectedEntryId('');
        await updateProfile({ activeWorldId: '' });
      }
      showToast(`Мир «${target.name}» удалён.`);
    } catch (err) {
      console.error('Ошибка удаления мира:', err);
      showToast('Не удалось удалить мир.');
    } finally {
      setWorldToDelete(null);
    }
  };

  const filteredEntries = loreEntries.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (statusFilter !== 'all' && item.category === 'npc' && item.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = item.name?.toLowerCase().includes(q);
      const matchOrigin = item.origin?.toLowerCase().includes(q);
      const matchDesc = item.description?.toLowerCase().includes(q);
      const matchFaction = item.faction?.toLowerCase().includes(q);
      if (!matchName && !matchOrigin && !matchDesc && !matchFaction) return false;
    }
    return true;
  });

  useEffect(() => {
    if (filteredEntries.length === 0) {
      setSelectedEntryId('');
      return;
    }
    if (!selectedEntryId || !filteredEntries.some((item) => item.id === selectedEntryId)) {
      setSelectedEntryId(filteredEntries[0].id);
    }
  }, [filteredEntries, selectedEntryId]);

  const selectedEntry =
    filteredEntries.find((item) => item.id === selectedEntryId) ||
    loreEntries.find((item) => item.id === selectedEntryId) ||
    null;

  const openCreateModal = () => {
    setEditingEntry(null);
    setFormState({
      category: categoryFilter === 'all' ? 'npc' : categoryFilter,
      name: '',
      image: '',
      origin: '',
      faction: '',
      status: 'alive',
      eraDate: '',
      description: '',
      dmSecret: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (entry) => {
    setEditingEntry(entry);
    setFormState({
      category: entry.category || 'npc',
      name: entry.name || '',
      image: entry.image || '',
      origin: entry.origin || '',
      faction: entry.faction || '',
      status: entry.status || 'alive',
      eraDate: entry.eraDate || '',
      description: entry.description || '',
      dmSecret: entry.dmSecret || ''
    });
    setIsModalOpen(true);
  };

  const handleLoreImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 480, 0.8);
      setFormState((prev) => ({ ...prev, image: dataUrl }));
      showToast('Изображение загружено!');
    } catch {
      showToast('Не удалось обработать изображение.');
    }
  };

  const handleSaveEntry = async (e) => {
    e.preventDefault();
    if (!user || !activeWorld || !formState.name.trim()) return;
    const worldKey = activeWorld.code || activeWorld.id;
    const loreCol = collection(db, 'artifacts', appId, 'public', 'data', `lore_${worldKey}`);

    if (editingEntry) {
      await updateDoc(doc(loreCol, editingEntry.id), {
        ...formState,
        updatedAt: Date.now()
      });
      setSelectedEntryId(editingEntry.id);
      showToast('Запись хроники обновлена');
    } else {
      const created = await addDoc(loreCol, {
        ...formState,
        authorId: user.uid,
        authorName: profile.displayName,
        createdAt: Date.now()
      });
      setSelectedEntryId(created.id);
      showToast('Новая запись добавлена в хронику!');
    }
    setIsModalOpen(false);
  };

  const handleDeleteEntry = async (id) => {
    if (!user || !activeWorld) return;
    const worldKey = activeWorld.code || activeWorld.id;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `lore_${worldKey}`, id));
    if (selectedEntryId === id) setSelectedEntryId('');
    showToast('Запись удалена из хроники');
  };

  const loadPartyPlayerSheets = async () => {
    if (!user || !isDM || !activeWorld) return;
    setPartyRosterLoading(true);
    try {
      const candidateMemberIds = new Set();
      (activeWorld.memberIds || []).forEach((memberUid) => {
        if (
          memberUid &&
          memberUid !== effectiveUid &&
          memberUid !== user.uid &&
          memberUid !== activeWorld.hostId
        ) {
          candidateMemberIds.add(memberUid);
        }
      });

      const foundChars = [];
      for (const playerUid of candidateMemberIds) {
        try {
          const pSnap = await getDoc(
            doc(db, 'artifacts', appId, 'users', playerUid, 'settings', 'profile')
          );
          const pData = pSnap.exists() ? pSnap.data() : {};
          const cCol = collection(db, 'artifacts', appId, 'users', playerUid, 'characters');
          const cSnap = await new Promise((resolve) => {
            const unsub = onSnapshot(
              cCol,
              (s) => {
                unsub();
                resolve(s);
              },
              () => {
                unsub();
                resolve(null);
              }
            );
          });
          if (cSnap && !cSnap.empty) {
            cSnap.docs.forEach((d) => {
              foundChars.push({
                id: `${playerUid}__${d.id}`,
                rawId: d.id,
                ownerUid: playerUid,
                ownerName: pData.displayName || 'Игрок',
                ...d.data()
              });
            });
          }
        } catch (err) {
          console.error('Ошибка чтения листа игрока:', err);
        }
      }

      setPartyCharactersList(foundChars);
      if (foundChars.length > 0 && !foundChars.some((c) => c.id === inspectedCharId)) {
        setInspectedCharId(foundChars[0].id);
      }
    } finally {
      setPartyRosterLoading(false);
    }
  };

  useEffect(() => {
    if (partyRosterOpen && isDM && activeWorld) {
      loadPartyPlayerSheets();
    }
  }, [partyRosterOpen, isDM, activeWorld?.id, (activeWorld?.memberIds || []).length]);

  const inspectedChar =
    partyCharactersList.find((c) => c.id === inspectedCharId) || partyCharactersList[0] || null;

  if (!activeWorld) {
    return (
      <div className="space-y-6">
        <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-amber-400 flex items-center gap-2">
              <BookOpen className="w-5 h-5" /> Миры
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isDM
                ? 'Общий мир кампании, позволяет всей партии видеть историю встреченных NPC, локаций и событий.'
                : 'Присоединитесь к миру по коду Мастера, чтобы открыть его хронику.'}
            </p>
          </div>

          {isDM ? (
            <button
              onClick={() => setIsCreatingWorld(!isCreatingWorld)}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" /> Создать мир
            </button>
          ) : (
            <form onSubmit={handleJoinWorldByCode} className="flex items-center gap-2">
              <input
                type="text"
                maxLength={8}
                placeholder="КОД МИРА"
                value={joinWorldCode}
                onChange={(e) => setJoinWorldCode(e.target.value.toUpperCase())}
                className="w-32 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 font-mono text-xs uppercase tracking-widest text-amber-300 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Присоединиться
              </button>
            </form>
          )}
        </div>

        {isDM && isCreatingWorld && (
          <form
            onSubmit={handleCreateWorld}
            className="bg-slate-900 border border-amber-500/40 rounded-2xl p-5 space-y-3"
          >
            <h3 className="text-sm font-bold text-amber-400">Новый мир</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Название мира (напр. Забытые Королевства)"
                value={newWorldName}
                onChange={(e) => setNewWorldName(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
              />
              <input
                type="text"
                placeholder="Краткое описание (необязательно)"
                value={newWorldDesc}
                onChange={(e) => setNewWorldDesc(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreatingWorld(false)}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Создать мир
              </button>
            </div>
          </form>
        )}

        {availableWorlds.length === 0 ? (
          <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl p-12 text-center space-y-2">
            <Compass className="w-10 h-10 text-slate-600 mx-auto" />
            <p className="text-sm font-semibold text-slate-400">
              {isDM ? 'Вы ещё не создали ни одного мира' : 'Вы ещё не присоединились ни к одному миру'}
            </p>
            <p className="text-xs text-slate-500">
              {isDM
                ? 'Нажмите «Создать мир», чтобы начать вести хронику кампании.'
                : 'Введите код мира, полученный от вашего Мастера.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableWorlds.map((w) => (
              <div
                key={w.id}
                onClick={() => handleSelectWorld(w)}
                className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 hover:border-amber-500/50 rounded-2xl p-4 cursor-pointer transition-all space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-base text-amber-300 truncate">{w.name}</h3>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 font-mono text-[11px] text-amber-400">
                      {w.code || w.id}
                    </span>
                    {isDM && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setWorldToDelete(w);
                        }}
                        className="p-1 rounded-lg bg-rose-950/50 hover:bg-rose-900/70 border border-rose-500/30 text-rose-300 transition-colors"
                        title="Удалить мир"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {w.description && (
                  <p className="text-xs text-slate-400 line-clamp-2">{w.description}</p>
                )}
                <div className="text-[11px] text-slate-500 pt-1">
                  Мастер: {w.hostName || 'Мастер'}
                </div>
              </div>
            ))}
          </div>
        )}

        {worldToDelete && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-rose-500/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
              <h3 className="text-base font-bold text-rose-300">Подтверждение удаления мира</h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Вы действительно хотите удалить мир{' '}
                <strong className="text-amber-300">«{worldToDelete.name}»</strong> (код:{' '}
                <span className="font-mono text-amber-400">{worldToDelete.code || worldToDelete.id}</span>)?
                Это действие нельзя отменить.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWorldToDelete(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                >
                  Отмена
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteWorld}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white"
                >
                  Удалить мир
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="border-b border-slate-800 pb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-amber-400 flex items-center gap-2">
              <BookOpen className="w-5 h-5" /> Хронология Мира: {activeWorld.name}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              История встреченных NPC, локаций и важных событий вашего приключения.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {isDM && (
              <button
                type="button"
                onClick={() => setPartyRosterOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-purple-950/70 hover:bg-purple-900/80 border border-purple-500/40 text-purple-200 font-bold text-xs flex items-center gap-1.5 transition-all"
                title="Просмотр листов персонажей игроков (только чтение)"
              >
                <Users className="w-4 h-4 text-purple-300" /> Листы игроков
              </button>
            )}
            <button
              type="button"
              onClick={openCreateModal}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" /> Добавить запись
            </button>
            <span className="px-2.5 py-1 rounded-xl bg-slate-950 border border-amber-500/30 font-mono text-xs text-amber-300 flex items-center gap-1.5">
              Код: {activeWorld.code || activeWorld.id}
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(activeWorld.code || activeWorld.id);
                  showToast('Код мира скопирован!');
                }}
                className="text-slate-400 hover:text-white"
                title="Скопировать код мира"
              >
                <Copy className="w-3 h-3" />
              </button>
            </span>
            <button
              type="button"
              onClick={() => setActiveWorldId('')}
              className="px-3 py-1 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300"
            >
              Сменить мир
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'Все' },
              { id: 'npc', label: 'NPC' },
              { id: 'event', label: 'События' },
              { id: 'location', label: 'Локации' }
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                  categoryFilter === cat.id
                    ? 'bg-amber-500 border-amber-400 text-slate-950'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Поиск по хронике..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl p-12 text-center space-y-2">
          <Scroll className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-400">В летописи пока нет подходящих записей</p>
          <p className="text-xs text-slate-500">
            Нажмите «Добавить запись», чтобы сохранить первого NPC, город или важное событие кампании.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-3.5 space-y-2 max-h-[680px] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-1 pb-1 border-b border-slate-800/80">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Записи ({filteredEntries.length})
              </span>
              <span className="text-[10px] text-slate-500">Выберите для просмотра</span>
            </div>

            <div className="space-y-1.5">
              {filteredEntries.map((item) => {
                const isSelected = selectedEntry?.id === item.id;
                const isNpc = item.category === 'npc';
                const isEvent = item.category === 'event';

                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedEntryId(item.id)}
                    className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-all ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 text-amber-100 shadow-sm'
                        : 'bg-slate-950/90 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      ) : isNpc ? (
                        <Users className="w-5 h-5 text-sky-400/70" />
                      ) : isEvent ? (
                        <Scroll className="w-5 h-5 text-amber-400/70" />
                      ) : (
                        <Compass className="w-5 h-5 text-emerald-400/70" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm truncate">{item.name}</div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate mt-0.5">
                        <span
                          className={
                            isNpc
                              ? 'text-sky-400'
                              : isEvent
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }
                        >
                          {isNpc ? 'NPC' : isEvent ? 'Событие' : 'Локация'}
                        </span>
                        {(item.origin || item.eraDate) && (
                          <span className="truncate">• {item.origin || item.eraDate}</span>
                        )}
                      </div>
                    </div>

                    {isNpc && (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          item.status === 'alive'
                            ? 'bg-emerald-400'
                            : item.status === 'dead'
                            ? 'bg-rose-500'
                            : 'bg-slate-500'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8">
            {selectedEntry ? (
              (() => {
                const isNpc = selectedEntry.category === 'npc';
                const isEvent = selectedEntry.category === 'event';

                return (
                  <div className="bg-slate-900 border border-amber-500/30 rounded-2xl overflow-hidden shadow-2xl">
                    {selectedEntry.image && (
                      <div className="w-full max-h-80 bg-slate-950 border-b border-slate-800 overflow-hidden flex items-center justify-center">
                        <img
                          src={selectedEntry.image}
                          alt={selectedEntry.name}
                          className="w-full max-h-80 object-cover"
                        />
                      </div>
                    )}

                    <div className="p-5 sm:p-7 space-y-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider ${
                                isNpc
                                  ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                                  : isEvent
                                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                  : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              }`}
                            >
                              {isNpc ? 'Персонаж (NPC)' : isEvent ? 'Событие хронологии' : 'Локация / Город'}
                            </span>

                            {isNpc && (
                              <span
                                className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                                  selectedEntry.status === 'alive'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                                    : selectedEntry.status === 'dead'
                                    ? 'bg-rose-950 text-rose-400 border border-rose-500/30'
                                    : 'bg-slate-800 text-slate-400'
                                }`}
                              >
                                {selectedEntry.status === 'alive'
                                  ? '● Жив'
                                  : selectedEntry.status === 'dead'
                                  ? '✝ Мертв'
                                  : '? Неизвестно'}
                              </span>
                            )}

                            {selectedEntry.eraDate && (
                              <span className="px-2.5 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-xs font-mono text-amber-300">
                                {selectedEntry.eraDate}
                              </span>
                            )}
                          </div>

                          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
                            {selectedEntry.name}
                          </h3>

                          {(selectedEntry.origin || selectedEntry.faction) && (
                            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-amber-400/90">
                              {selectedEntry.origin && (
                                <span className="flex items-center gap-1">
                                  <Compass className="w-3.5 h-3.5" /> Откуда: {selectedEntry.origin}
                                </span>
                              )}
                              {selectedEntry.faction && (
                                <span className="flex items-center gap-1">
                                  <Shield className="w-3.5 h-3.5" /> Фракция: {selectedEntry.faction}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        {(isDM || selectedEntry.authorId === user?.uid) && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => openEditModal(selectedEntry)}
                              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5"
                            >
                              <Edit3 className="w-3.5 h-3.5" /> Изменить
                            </button>
                            <button
                              onClick={() => handleDeleteEntry(selectedEntry.id)}
                              className="p-2 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30"
                              title="Удалить запись"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                          История, характер и хроника
                        </h4>
                        <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                          {selectedEntry.description || 'Подробное описание пока не добавлено.'}
                        </p>
                      </div>

                      {selectedEntry.dmSecret && (isDM || selectedEntry.authorId === user?.uid) && (
                        <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/35 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-300">
                            <EyeOff className="w-4 h-4" /> Тайна Мастера (скрыто от игроков)
                          </div>
                          <p className="text-xs sm:text-sm text-purple-100/90 leading-relaxed whitespace-pre-line">
                            {selectedEntry.dmSecret}
                          </p>
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                        <span>Летописец: {selectedEntry.authorName || 'Мастер'}</span>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl p-16 text-center space-y-2">
                <BookOpen className="w-12 h-12 text-slate-700 mx-auto" />
                <p className="text-sm font-semibold text-slate-400">Выберите запись из списка слева</p>
              </div>
            )}
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveEntry}
            className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl my-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-amber-400">
                {editingEntry ? 'Редактировать запись' : 'Новая запись в Хронику'}
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3.5 bg-slate-950/90 border border-slate-800 rounded-xl p-3">
              <div className="w-20 h-20 rounded-xl bg-slate-900 border border-amber-500/40 overflow-hidden flex items-center justify-center shrink-0">
                {formState.image ? (
                  <img src={formState.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon className="w-7 h-7 text-slate-600" />
                )}
              </div>

              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center gap-2">
                  <label className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-amber-300 flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Загрузить фото
                    <input type="file" accept="image/*" onChange={handleLoreImageUpload} className="hidden" />
                  </label>
                  {formState.image && (
                    <button
                      type="button"
                      onClick={() => setFormState({ ...formState, image: '' })}
                      className="text-xs text-slate-500 hover:text-rose-400"
                    >
                      Удалить
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  placeholder="Или вставьте URL изображения..."
                  value={formState.image?.startsWith('data:') ? '' : formState.image}
                  onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                  className="w-full px-2.5 py-1 rounded-lg bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Тип записи</label>
                <select
                  value={formState.category}
                  onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                >
                  <option value="npc">Персонаж (NPC)</option>
                  <option value="event">Событие хронологии</option>
                  <option value="location">Локация / Город</option>
                </select>
              </div>

              {formState.category === 'npc' ? (
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Текущий статус</label>
                  <select
                    value={formState.status}
                    onChange={(e) => setFormState({ ...formState, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                  >
                    <option value="alive">Жив</option>
                    <option value="dead">Мертв</option>
                    <option value="unknown">Неизвестно</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Дата / Эпоха / Сессия</label>
                  <input
                    type="text"
                    placeholder="Напр. 1492 ЛД, Сессия #4"
                    value={formState.eraDate}
                    onChange={(e) => setFormState({ ...formState, eraDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">
                {formState.category === 'npc'
                  ? 'Имя и титул NPC'
                  : formState.category === 'event'
                  ? 'Название события'
                  : 'Название локации / города'}
              </label>
              <input
                type="text"
                required
                placeholder="Напр. Лорд Дагульт Неверембер или Невервинтер"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-semibold focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Откуда родом / Регион</label>
                <input
                  type="text"
                  placeholder="Напр. Побережье Мечей"
                  value={formState.origin}
                  onChange={(e) => setFormState({ ...formState, origin: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Фракция / Гильдия</label>
                <input
                  type="text"
                  placeholder="Напр. Альянс Лордов"
                  value={formState.faction}
                  onChange={(e) => setFormState({ ...formState, faction: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-slate-400 block mb-1">История, характер и заметки</label>
              <textarea
                rows={4}
                placeholder="Подробная предыстория, мотивы, внешность или описание локации..."
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            {isDM && (
              <div>
                <label className="text-xs text-purple-300 flex items-center gap-1 mb-1">
                  <EyeOff className="w-3.5 h-3.5" /> Тайна Мастера (игроки не увидят этот блок)
                </label>
                <textarea
                  rows={2}
                  placeholder="Скрытые мотивы, истинная личность, ловушки..."
                  value={formState.dmSecret}
                  onChange={(e) => setFormState({ ...formState, dmSecret: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-purple-950/30 border border-purple-500/40 text-xs text-purple-100 focus:outline-none focus:border-purple-400"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Сохранить в летопись
              </button>
            </div>
          </form>
        </div>
      )}

      {isDM && partyRosterOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-slate-900 border border-purple-500/40 rounded-3xl max-w-5xl w-full h-[700px] flex flex-col overflow-hidden shadow-2xl my-auto">
            <div className="px-5 py-4 bg-slate-950/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-amber-300 flex items-center gap-2">
                    Листы персонажей игроков
                    <span className="px-2 py-0.5 rounded-md bg-purple-950 border border-purple-500/40 text-purple-300 text-[10px] font-mono uppercase">
                      Только чтение
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Просмотр характеристик, навыков, снаряжения и заклинаний участников без риска изменить лист
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={loadPartyPlayerSheets}
                  disabled={partyRosterLoading}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-amber-300 transition-colors"
                >
                  {partyRosterLoading ? 'Обновление...' : 'Обновить'}
                </button>
                <button
                  type="button"
                  onClick={() => setPartyRosterOpen(false)}
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {partyRosterLoading && partyCharactersList.length === 0 ? (
              <div className="p-14 text-center text-xs text-slate-400">
                Загрузка листов персонажей игроков...
              </div>
            ) : partyCharactersList.length === 0 ? (
              <div className="p-14 text-center space-y-2">
                <Users className="w-10 h-10 text-slate-700 mx-auto" />
                <p className="text-sm font-semibold text-slate-400">
                  В этом мире пока нет листов других игроков
                </p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Передайте игрокам код мира ({activeWorld.code || activeWorld.id}), чтобы они присоединились к хронике — после этого их листы персонажей сразу появятся здесь.
                </p>
              </div>
            ) : (
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
                <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-800 p-3.5 space-y-2 overflow-y-auto bg-slate-950/50">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                    Персонажи ({partyCharactersList.length})
                  </div>
                  {partyCharactersList.map((c) => {
                    const selected = inspectedChar?.id === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setInspectedCharId(c.id)}
                        className={`w-full text-left p-3 rounded-xl border flex items-center gap-3 transition-all ${
                          selected
                            ? 'bg-amber-500/15 border-amber-500 text-amber-100'
                            : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 text-slate-300'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                          {c.avatar ? (
                            <img src={c.avatar} alt={c.name} className="w-full h-full object-cover" />
                          ) : (
                            <Shield className="w-5 h-5 text-amber-400/70" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm truncate">
                            {c.name || 'Безымянный'}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">
                            {c.race || 'Раса'} • {c.className || 'Класс'} (ур. {c.level || 1})
                          </div>
                          <div className="text-[10px] text-purple-300/80 truncate mt-0.5">
                            Игрок: {c.ownerName}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {inspectedChar && (
                  <div className="lg:col-span-8 flex flex-col min-h-0 overflow-hidden">
                    <div className="shrink-0 p-5 pb-4 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 z-10">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                          <div className="w-14 h-14 rounded-2xl bg-slate-950 border-2 border-amber-500/40 overflow-hidden flex items-center justify-center shrink-0">
                            {inspectedChar.avatar ? (
                              <img
                                src={inspectedChar.avatar}
                                alt={inspectedChar.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Shield className="w-7 h-7 text-amber-400/50" />
                            )}
                          </div>
                          <div>
                            <h4 className="text-xl font-extrabold text-amber-300">
                              {inspectedChar.name || 'Безымянный'}
                            </h4>
                            <p className="text-xs text-slate-400">
                              {inspectedChar.race} • {inspectedChar.className} • Уровень{' '}
                              {inspectedChar.level || 1} • Игрок: {inspectedChar.ownerName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                          {[
                            { id: 'main', label: 'Статы и Бой' },
                            { id: 'spells', label: `Заклинания (${(inspectedChar.spells || []).length})` },
                            { id: 'story', label: 'История' }
                          ].map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setInspectedSubTab(t.id)}
                              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                                inspectedSubTab === t.id
                                  ? 'bg-amber-500 text-slate-950'
                                  : 'text-slate-400 hover:text-white'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 p-5 space-y-5 overflow-y-auto">
                      {inspectedSubTab === 'main' && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
                              <span className="text-[10px] uppercase text-slate-400 block">КД</span>
                              <span className="text-lg font-extrabold font-mono text-sky-300">
                                {inspectedChar.ac ?? 10}
                              </span>
                            </div>
                            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
                              <span className="text-[10px] uppercase text-slate-400 block">Хиты</span>
                              <span className="text-lg font-extrabold font-mono text-rose-300">
                                {inspectedChar.hpCurrent ?? 0}/{inspectedChar.hpMax ?? 0}
                                {(inspectedChar.hpTemp || 0) > 0 && (
                                  <span className="text-xs text-sky-400 ml-1">+{inspectedChar.hpTemp}</span>
                                )}
                              </span>
                            </div>
                            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
                              <span className="text-[10px] uppercase text-slate-400 block">Скорость</span>
                              <span className="text-lg font-extrabold font-mono text-emerald-300">
                                {inspectedChar.speed ?? 30} фт.
                              </span>
                            </div>
                            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center">
                              <span className="text-[10px] uppercase text-slate-400 block">Мастерство</span>
                              <span className="text-lg font-extrabold font-mono text-amber-400">
                                {formatMod(getProficiencyBonus(inspectedChar.level))}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                            {ABILITIES.map((ab) => {
                              const score = inspectedChar.stats?.[ab.key] ?? 10;
                              const mod = getModifier(score);
                              return (
                                <div
                                  key={ab.key}
                                  className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-center"
                                >
                                  <span className="text-[10px] font-bold text-slate-400 block">
                                    {ab.short}
                                  </span>
                                  <span className="text-lg font-extrabold font-mono text-amber-400 block">
                                    {formatMod(mod)}
                                  </span>
                                  <span className="text-[11px] font-mono text-slate-500">{score}</span>
                                </div>
                              );
                            })}
                          </div>

                          {(inspectedChar.classResources || []).length > 0 && (
                            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                                Ресурсы класса
                              </span>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {inspectedChar.classResources.map((res) => (
                                  <div
                                    key={res.id}
                                    className="flex items-center justify-between text-xs bg-slate-900/80 border border-slate-800 rounded-lg px-3 py-2"
                                  >
                                    <span className="font-semibold text-slate-200 truncate">
                                      {res.name}
                                    </span>
                                    <span className="font-mono font-bold text-amber-300 shrink-0 ml-2">
                                      {res.current ?? 0}/{res.max ?? 1}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {(inspectedChar.attacks || []).length > 0 && (
                            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                                Атаки
                              </span>
                              <div className="space-y-1.5">
                                {inspectedChar.attacks.map((atk) => (
                                  <div
                                    key={atk.id}
                                    className="flex items-center justify-between text-xs bg-slate-900/5 backdrop-blur-xl border border-amber-200/35/80 rounded-lg px-3 py-2"
                                  >
                                    <div>
                                      <span className="font-bold text-slate-200">{atk.name}</span>{' '}
                                      <span className="text-[11px] text-slate-500">({atk.type})</span>
                                    </div>
                                    <div className="font-mono text-xs">
                                      <span className="text-amber-300 font-bold mr-2">{atk.bonus}</span>
                                      <span className="text-rose-300 font-bold">{atk.damage}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
                              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                                Снаряжение и Монеты
                              </span>
                              <div className="text-[11px] font-mono text-amber-300">
                                ПМ: {inspectedChar.currency?.pp || 0} • ЗМ: {inspectedChar.currency?.gp || 0} •
                                СМ: {inspectedChar.currency?.sp || 0} • ММ: {inspectedChar.currency?.cp || 0}
                              </div>
                              <div
                                className="text-xs text-slate-300 leading-relaxed"
                                dangerouslySetInnerHTML={{
                                  __html: inspectedChar.equipment || '<span class="text-slate-500">Пусто</span>'
                                }}
                              />
                            </div>

                            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 space-y-1.5">
                              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                                Способности и Черты
                              </span>
                              <div
                                className="text-xs text-slate-300 leading-relaxed"
                                dangerouslySetInnerHTML={{
                                  __html: inspectedChar.features || '<span class="text-slate-500">Не указаны</span>'
                                }}
                              />
                              {inspectedChar.feats && (
                                <div
                                  className="text-xs text-purple-200/90 leading-relaxed pt-2 border-t border-slate-800"
                                  dangerouslySetInnerHTML={{ __html: inspectedChar.feats }}
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      )}

                      {inspectedSubTab === 'spells' && (
                        <div className="space-y-3">
                          {(inspectedChar.spells || []).length === 0 ? (
                            <p className="text-xs text-slate-500 py-8 text-center">
                              У персонажа нет записанных заклинаний.
                            </p>
                          ) : (
                            (inspectedChar.spells || []).map((sp) => (
                              <div
                                key={sp.id}
                                className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1.5"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-sm text-purple-300">{sp.name}</span>
                                  <span className="text-[11px] font-mono text-slate-400">
                                    {Number(sp.level) === 0 ? 'Заговор' : `${sp.level} круг`} • {sp.school}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                                  {sp.description}
                                </p>
                              </div>
                            ))
                          )}
                        </div>
                      )}

                      {inspectedSubTab === 'story' && (
                        <div className="space-y-3 text-xs text-slate-300">
                          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1">
                            <span className="font-bold text-emerald-400 block">Цели и Задачи</span>
                            <p className="whitespace-pre-line">{inspectedChar.goals || 'Не указаны'}</p>
                          </div>
                          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-1">
                            <span className="font-bold text-amber-400 block">История персонажа</span>
                            <p className="whitespace-pre-line leading-relaxed">
                              {inspectedChar.backstory || 'История пока не написана.'}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// ВКЛАДКА 3: ТАКТИЧЕСКИЙ БОЕВОЙ СТОЛ (VTT) В РЕАЛЬНОМ ВРЕМЕНИ
// ============================================================================
const WEATHER_PRESETS = [
  { id: 'none', label: 'Ясно' },
  { id: 'rain', label: 'Дождь' },
  { id: 'storm', label: 'Гроза' },
  { id: 'snow', label: 'Снег' },
  { id: 'fog', label: 'Туман' },
  { id: 'embers', label: 'Пепел и искры' },
  { id: 'night', label: 'Ночь / Сумерки' }
];

const WEATHER_VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const WEATHER_FRAGMENT_SHADER = `
  precision mediump float;
  uniform vec2 u_resolution;
  uniform float u_time;
  uniform int u_mode;
  uniform float u_intensity;
  uniform vec2 u_pan;
  uniform float u_zoom;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash12(i);
    float b = hash12(i + vec2(1.0, 0.0));
    float c = hash12(i + vec2(0.0, 1.0));
    float d = hash12(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  float rainLayer(vec2 uv, float scale, float speed, float angle, float density) {
    float s = sin(angle);
    float c = cos(angle);
    vec2 ruv = mat2(c, -s, s, c) * uv;
    ruv.x *= scale;
    ruv.y *= scale * 0.24;
    ruv.y -= u_time * speed;

    vec2 id = floor(ruv);
    vec2 f = fract(ruv);
    float rnd = hash12(id);
    if (rnd > density) return 0.0;

    float offset = hash12(id + 17.3) * 0.64 + 0.18;
    float dropLen = 0.28 + 0.34 * hash12(id + 53.7);
    float dropStart = hash12(id + 29.4) * (0.95 - dropLen);
    float t = clamp((f.y - dropStart) / dropLen, 0.0, 1.0);
    float inSpan = step(dropStart, f.y) * step(f.y, dropStart + dropLen);

    // Каплевидный профиль: тонкий хвост сверху и округлая головка капли снизу
    float headbulb = smoothstep(0.0, 0.85, t) * (1.0 - smoothstep(0.85, 1.0, t) * 0.45);
    float radius = mix(0.012, 0.068, headbulb);
    float dx = abs(f.x - offset);
    float body = smoothstep(radius, radius * 0.18, dx) * inSpan;
    float alphaProfile = mix(0.15, 1.0, pow(t, 1.4));

    return body * alphaProfile * (0.45 + 0.55 * hash12(id + 41.1));
  }

  float rainSplashLayer(vec2 uv, float scale, float speed, float density) {
    vec2 suv = uv * scale;
    vec2 id = floor(suv);
    vec2 f = fract(suv) - 0.5;
    float rnd = hash12(id + 11.7);
    if (rnd > density) return 0.0;

    float cycle = fract(u_time * speed + rnd * 13.7);
    vec2 jitter = (hash22(id + 3.9) - 0.5) * 0.55;
    vec2 delta = (f - jitter) * vec2(1.0, 1.65); // лёгкая перспектива кругов на земле
    float d = length(delta);

    float maxR = 0.16 + 0.14 * hash12(id + 71.2);
    float ringR = cycle * maxR;
    float ring = smoothstep(0.028, 0.0, abs(d - ringR));
    float core = smoothstep(0.05, 0.0, d) * (1.0 - smoothstep(0.0, 0.22, cycle));
    float fade = (1.0 - cycle) * smoothstep(0.0, 0.08, cycle);

    return (ring * 0.8 + core) * fade;
  }

  float snowLayer(vec2 uv, float scale, float speed, float sway, float density) {
    vec2 suv = uv * scale;
    suv.y += u_time * speed;
    vec2 id = floor(suv);
    vec2 f = fract(suv) - 0.5;
    float rnd = hash12(id);
    if (rnd > density) return 0.0;

    vec2 jitter = (hash22(id) - 0.5) * 0.55;
    jitter.x += sin(u_time * (1.2 + rnd) + rnd * 6.28) * sway;
    float d = length(f - jitter);
    float radius = 0.08 + 0.08 * hash12(id + 9.2);
    return smoothstep(radius, radius * 0.2, d) * (0.5 + 0.5 * rnd);
  }

  float emberLayer(vec2 uv, float scale, float speed, float density) {
    vec2 euv = uv * scale;
    euv.y -= u_time * speed;
    vec2 id = floor(euv);
    vec2 f = fract(euv) - 0.5;
    float rnd = hash12(id);
    if (rnd > density) return 0.0;

    vec2 jitter = (hash22(id) - 0.5) * 0.5;
    jitter.x += sin(u_time * (2.0 + rnd * 2.0) + rnd * 12.0) * 0.22;
    float d = length(f - jitter);
    float flicker = 0.55 + 0.45 * sin(u_time * (5.0 + rnd * 6.0) + rnd * 20.0);
    return smoothstep(0.11, 0.01, d) * flicker;
  }

  void main() {
    vec2 frag = gl_FragCoord.xy;
    vec2 uv = vec2(frag.x, u_resolution.y - frag.y) / u_resolution.y;
    vec2 parallax = (u_pan / max(u_resolution.y, 1.0)) * 0.25;
    float inten = clamp(u_intensity, 0.05, 1.0);

    vec3 col = vec3(0.0);
    float alpha = 0.0;

    // 1 = rain, 2 = storm
    if (u_mode == 1 || u_mode == 2) {
      float isStorm = u_mode == 2 ? 1.0 : 0.0;
      float dens = mix(0.24, 0.66, inten) + isStorm * 0.14;
      float angle = 0.14 + isStorm * 0.09;

      // 3 слоя глубины: дальний мелкий, средний и ближний крупный
      float rFar = rainLayer(uv + parallax * 0.25 + vec2(7.3, 4.1), 54.0, 11.5 + isStorm * 3.5, angle, dens * 0.9);
      float rMid = rainLayer(uv + parallax * 0.55, 34.0, 15.5 + isStorm * 4.5, angle * 1.08, dens);
      float rNear = rainLayer(uv + parallax * 0.95 + vec2(3.1, 1.7), 20.0, 20.0 + isStorm * 5.5, angle * 1.15, dens * 0.65);
      float rain = clamp(rFar * 0.45 + rMid * 0.85 + rNear, 0.0, 1.0);

      // Всплески и расходящиеся круги от капель на поверхности карты
      float sp1 = rainSplashLayer(uv + parallax * 0.9, 13.0, 1.45 + isStorm * 0.35, dens * 0.75);
      float sp2 = rainSplashLayer(uv + parallax * 0.9 + vec2(5.7, 2.3), 19.0, 1.85 + isStorm * 0.4, dens * 0.65);
      float splashes = clamp(sp1 + sp2 * 0.75, 0.0, 1.0);

      vec3 tint = mix(vec3(0.05, 0.09, 0.16), vec3(0.03, 0.05, 0.10), isStorm);
      float baseDim = (0.14 + 0.18 * inten) + isStorm * 0.14;
      vec3 dropColor = vec3(0.66, 0.80, 0.95);

      col = tint + dropColor * (rain * (0.52 + 0.35 * inten) + splashes * (0.42 + 0.28 * inten));
      alpha = clamp(baseDim + rain * 0.58 + splashes * 0.38, 0.0, 0.9);

      if (isStorm > 0.5) {
        float tBlock = floor(u_time * 0.42);
        float trigger = step(0.76, hash12(vec2(tBlock, 7.13)));
        float phase = fract(u_time * 0.42);
        float bolt1 = exp(-pow((phase - 0.12) * 28.0, 2.0));
        float bolt2 = exp(-pow((phase - 0.24) * 36.0, 2.0)) * 0.75;
        float flash = trigger * (bolt1 + bolt2) * (0.5 + 0.5 * inten);
        col += vec3(0.78, 0.86, 1.0) * flash * 0.85;
        alpha = clamp(alpha + flash * 0.32, 0.0, 0.9);
      }
    }
    // 3 = snow
    else if (u_mode == 3) {
      float dens = mix(0.22, 0.68, inten);
      float s1 = snowLayer(uv + parallax * 0.35, 11.0, 0.9, 0.18, dens * 0.75);
      float s2 = snowLayer(uv + parallax * 0.7 + vec2(4.2, 2.9), 20.0, 1.45, 0.22, dens);
      float s3 = snowLayer(uv + parallax * 1.1 + vec2(8.5, 5.1), 33.0, 2.1, 0.15, dens * 0.9);
      float snow = clamp(s1 + s2 * 0.85 + s3 * 0.65, 0.0, 1.0);

      col = mix(vec3(0.10, 0.16, 0.26), vec3(0.92, 0.96, 1.0), snow);
      alpha = clamp(0.10 * inten + snow * 0.82, 0.0, 0.88);
    }
    // 4 = fog
    else if (u_mode == 4) {
      vec2 fuv = (uv - parallax * 0.65) * 2.4;
      float n1 = fbm(fuv + vec2(u_time * 0.045, -u_time * 0.025));
      float n2 = fbm(fuv * 1.8 - vec2(u_time * 0.03, u_time * 0.04) + n1 * 0.65);
      float mist = smoothstep(0.28, 0.85, mix(n1, n2, 0.55));
      float fogAlpha = mist * (0.28 + 0.48 * inten);

      col = mix(vec3(0.45, 0.52, 0.58), vec3(0.74, 0.80, 0.84), n2);
      alpha = clamp(fogAlpha, 0.0, 0.78);
    }
    // 5 = embers
    else if (u_mode == 5) {
      float dens = mix(0.20, 0.62, inten);
      float e1 = emberLayer(uv + parallax * 0.5, 12.0, 1.35, dens * 0.8);
      float e2 = emberLayer(uv + parallax * 0.9 + vec2(5.4, 2.1), 22.0, 2.15, dens);
      float embers = clamp(e1 + e2 * 0.85, 0.0, 1.0);

      float smoke = fbm((uv - parallax * 0.4) * 3.0 - vec2(0.0, u_time * 0.12));
      vec3 glow = mix(vec3(1.0, 0.28, 0.04), vec3(1.0, 0.78, 0.22), e1);
      vec3 baseSmoke = vec3(0.14, 0.05, 0.02) * smoke;

      col = baseSmoke + glow * embers * 1.35;
      alpha = clamp((0.14 + 0.16 * smoke) * inten + embers * 0.85, 0.0, 0.9);
    }
    // 6 = night
    else if (u_mode == 6) {
      vec2 centered = (gl_FragCoord.xy / u_resolution) - 0.5;
      float vig = smoothstep(0.25, 0.85, length(centered));
      float shimmer = fbm(uv * 3.5 + vec2(u_time * 0.02, 0.0)) * 0.08;
      col = vec3(0.02, 0.05, 0.14) + vec3(0.03, 0.06, 0.14) * shimmer;
      alpha = clamp((0.32 + 0.34 * inten) + vig * 0.18 * inten, 0.0, 0.82);
    }

    gl_FragColor = vec4(col, alpha);
  }
`;

function VttWeatherGpuOverlay({ mode, intensity = 0.65, pan, zoom }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ mode, intensity, pan, zoom });

  useEffect(() => {
    stateRef.current = { mode, intensity, pan, zoom };
  }, [mode, intensity, pan, zoom]);

  useEffect(() => {
    if (!mode || mode === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false
    });
    if (!gl) return;

    const compileShader = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, WEATHER_VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, WEATHER_FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const modeLoc = gl.getUniformLocation(program, 'u_mode');
    const intenLoc = gl.getUniformLocation(program, 'u_intensity');
    const panLoc = gl.getUniformLocation(program, 'u_pan');
    const zoomLoc = gl.getUniformLocation(program, 'u_zoom');

    const modeMap = {
      none: 0,
      rain: 1,
      storm: 2,
      snow: 3,
      fog: 4,
      embers: 5,
      night: 6
    };

    let rafId = 0;
    const startTs = performance.now();

    const render = (now) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const displayW = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const displayH = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== displayW || canvas.height !== displayH) {
        canvas.width = displayW;
        canvas.height = displayH;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.enableVertexAttribArray(posLoc);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const cur = stateRef.current;
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, (now - startTs) * 0.001);
      gl.uniform1i(modeLoc, modeMap[cur.mode] || 0);
      gl.uniform1f(intenLoc, cur.intensity ?? 0.65);
      gl.uniform2f(panLoc, cur.pan?.x || 0, cur.pan?.y || 0);
      gl.uniform1f(zoomLoc, cur.zoom || 1);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      gl.deleteBuffer(posBuffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [mode]);

  if (!mode || mode === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
    />
  );
}

function VttBattleTab({
  user,
  profile,
  updateProfile,
  activeChar,
  bestiaryEntries,
  roomCode,
  setRoomCode,
  roomInput,
  setRoomInput,
  roomData,
  allRoomsList,
  tokens,
  roomLogs,
  onRoll,
  showToast
}) {
  const isRoomHost = Boolean(user?.uid && roomData?.hostId && roomData.hostId === user.uid);
  const isDmModeActive = isRoomHost;
  const canCreateRoom = profile.role === 'dm';

  const [pan, setPan] = useState({ x: 40, y: 40 });
  const [zoom, setZoom] = useState(1);
  const [tool, setTool] = useState('move');
  const [drawColor, setDrawColor] = useState('#f97316');
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [localWeatherEnabled, setLocalWeatherEnabled] = useState(true);
  const [weatherSoundEnabled, setWeatherSoundEnabled] = useState(false);

  const weatherAudioRef = useRef({
    ctx: null,
    masterGain: null,
    noiseBuffer: null,
    activeMode: 'none',
    nodes: [],
    timers: []
  });

  const stopWeatherAudioNodes = () => {
    const wa = weatherAudioRef.current;
    wa.timers.forEach((id) => {
      clearInterval(id);
      clearTimeout(id);
    });
    wa.timers = [];
    wa.nodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch {}
    });
    wa.nodes = [];
    wa.activeMode = 'none';
  };

  const ensureWeatherAudioContext = () => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    const wa = weatherAudioRef.current;
    if (!wa.ctx) {
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(ctx.destination);

      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, length, sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }

      wa.ctx = ctx;
      wa.masterGain = masterGain;
      wa.noiseBuffer = noiseBuffer;
    }
    if (wa.ctx.state === 'suspended') {
      wa.ctx.resume().catch(() => {});
    }
    return wa;
  };

  useEffect(() => {
    const mode = roomData?.weatherType || 'none';
    const intensity = Math.max(0.1, Math.min(1, roomData?.weatherIntensity ?? 0.65));
    const shouldPlay =
      Boolean(roomCode && roomData) &&
      localWeatherEnabled &&
      weatherSoundEnabled &&
      mode !== 'none';

    if (!shouldPlay) {
      const wa = weatherAudioRef.current;
      if (wa.ctx && wa.masterGain) {
        try {
          wa.masterGain.gain.setTargetAtTime(0.0001, wa.ctx.currentTime, 0.08);
        } catch {}
      }
      stopWeatherAudioNodes();
      return;
    }

    const wa = ensureWeatherAudioContext();
    if (!wa || !wa.ctx || !wa.masterGain) return;
    const { ctx, masterGain, noiseBuffer } = wa;

    if (wa.activeMode !== mode) {
      stopWeatherAudioNodes();
      wa.activeMode = mode;

      if (mode === 'rain' || mode === 'storm') {
        const isStorm = mode === 'storm';
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;

        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = isStorm ? 550 : 750;

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = isStorm ? 4600 : 3400;

        const rainGain = ctx.createGain();
        rainGain.gain.value = isStorm ? 0.42 : 0.28;

        src.connect(hp);
        hp.connect(lp);
        lp.connect(rainGain);
        rainGain.connect(masterGain);
        src.start();
        wa.nodes.push(src, hp, lp, rainGain);

        if (isStorm) {
          const triggerThunder = () => {
            if (!wa.ctx || wa.activeMode !== 'storm') return;
            const now = wa.ctx.currentTime;
            const thunderSrc = wa.ctx.createBufferSource();
            thunderSrc.buffer = noiseBuffer;
            thunderSrc.loop = true;

            const lowFilter = wa.ctx.createBiquadFilter();
            lowFilter.type = 'lowpass';
            lowFilter.frequency.setValueAtTime(160, now);
            lowFilter.frequency.exponentialRampToValueAtTime(52, now + 2.8);

            const tGain = wa.ctx.createGain();
            tGain.gain.setValueAtTime(0.0001, now);
            tGain.gain.linearRampToValueAtTime(0.65, now + 0.25);
            tGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

            thunderSrc.connect(lowFilter);
            lowFilter.connect(tGain);
            tGain.connect(masterGain);
            thunderSrc.start(now);
            thunderSrc.stop(now + 3.3);
          };

          triggerThunder();
          const intervalId = setInterval(triggerThunder, 8500);
          wa.timers.push(intervalId);
        }
      } else if (mode === 'snow') {
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 420;
        bp.Q.value = 2.4;

        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.16;

        const lfoDepth = ctx.createGain();
        lfoDepth.gain.value = 180;

        const windGain = ctx.createGain();
        windGain.gain.value = 0.24;

        lfo.connect(lfoDepth);
        lfoDepth.connect(bp.frequency);
        src.connect(bp);
        bp.connect(windGain);
        windGain.connect(masterGain);

        src.start();
        lfo.start();
        wa.nodes.push(src, bp, lfo, lfoDepth, windGain);
      } else if (mode === 'fog') {
        // Таинственный влажный ветер в низине + редкое далёкое эхо
        const mistWind = ctx.createBufferSource();
        mistWind.buffer = noiseBuffer;
        mistWind.loop = true;

        const bp1 = ctx.createBiquadFilter();
        bp1.type = 'bandpass';
        bp1.frequency.value = 260;
        bp1.Q.value = 3.2;

        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.09;

        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 85;

        const fogGain = ctx.createGain();
        fogGain.gain.value = 0.34;

        lfo.connect(lfoGain);
        lfoGain.connect(bp1.frequency);
        mistWind.connect(bp1);
        bp1.connect(fogGain);
        fogGain.connect(masterGain);

        mistWind.start();
        lfo.start();
        wa.nodes.push(mistWind, bp1, lfo, lfoGain, fogGain);

        const echoTimer = setInterval(() => {
          if (!wa.ctx || wa.activeMode !== 'fog') return;
          const now = wa.ctx.currentTime;
          const baseFreq = 310 + Math.random() * 140;
          const call = wa.ctx.createOscillator();
          call.type = 'sine';
          call.frequency.setValueAtTime(baseFreq, now);
          call.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.9);

          const callFilter = wa.ctx.createBiquadFilter();
          callFilter.type = 'lowpass';
          callFilter.frequency.value = 520;

          const cGain = wa.ctx.createGain();
          cGain.gain.setValueAtTime(0.0001, now);
          cGain.gain.linearRampToValueAtTime(0.022, now + 0.25);
          cGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

          call.connect(callFilter);
          callFilter.connect(cGain);
          cGain.connect(masterGain);
          call.start(now);
          call.stop(now + 1.2);
        }, 5200);
        wa.timers.push(echoTimer);
      } else if (mode === 'embers') {
        // Мягкий, тёплый звук очага и тлеющих углей (без резких высоких частот)
        const hearthRumble = ctx.createBufferSource();
        hearthRumble.buffer = noiseBuffer;
        hearthRumble.loop = true;

        const rumbleLp = ctx.createBiquadFilter();
        rumbleLp.type = 'lowpass';
        rumbleLp.frequency.value = 110;

        const rumbleLfo = ctx.createOscillator();
        rumbleLfo.type = 'sine';
        rumbleLfo.frequency.value = 0.18;

        const rumbleLfoGain = ctx.createGain();
        rumbleLfoGain.gain.value = 25;

        const rumbleGain = ctx.createGain();
        rumbleGain.gain.value = 0.36;

        rumbleLfo.connect(rumbleLfoGain);
        rumbleLfoGain.connect(rumbleLp.frequency);
        hearthRumble.connect(rumbleLp);
        rumbleLp.connect(rumbleGain);
        rumbleGain.connect(masterGain);

        hearthRumble.start();
        rumbleLfo.start();

        // Тёплое приглушённое дыхание пламени
        const warmFlame = ctx.createBufferSource();
        warmFlame.buffer = noiseBuffer;
        warmFlame.loop = true;

        const flameLp = ctx.createBiquadFilter();
        flameLp.type = 'lowpass';
        flameLp.frequency.value = 240;

        const flameGain = ctx.createGain();
        flameGain.gain.value = 0.18;

        warmFlame.connect(flameLp);
        flameLp.connect(flameGain);
        flameGain.connect(masterGain);
        warmFlame.start();

        wa.nodes.push(
          hearthRumble,
          rumbleLp,
          rumbleLfo,
          rumbleLfoGain,
          rumbleGain,
          warmFlame,
          flameLp,
          flameGain
        );

        const softEmberTimer = setInterval(() => {
          if (!wa.ctx || wa.activeMode !== 'embers') return;
          const now = wa.ctx.currentTime;

          // Редкий, очень мягкий приглушённый треск тлеющего уголька
          if (Math.random() < 0.45) {
            const dur = 0.025 + Math.random() * 0.025;
            const popBuf = wa.ctx.createBuffer(
              1,
              Math.ceil(wa.ctx.sampleRate * dur),
              wa.ctx.sampleRate
            );
            const ch = popBuf.getChannelData(0);
            for (let s = 0; s < ch.length; s++) {
              const progress = s / ch.length;
              const env = Math.sin(progress * Math.PI) * Math.pow(1 - progress, 1.8);
              ch[s] = (Math.random() * 2 - 1) * env;
            }

            const popSrc = wa.ctx.createBufferSource();
            popSrc.buffer = popBuf;

            const softLp = wa.ctx.createBiquadFilter();
            softLp.type = 'lowpass';
            softLp.frequency.setValueAtTime(340 + Math.random() * 220, now);

            const popGain = wa.ctx.createGain();
            popGain.gain.setValueAtTime(0.05 + Math.random() * 0.05, now);

            popSrc.connect(softLp);
            softLp.connect(popGain);
            popGain.connect(masterGain);
            popSrc.start(now);
          }
        }, 550);
        wa.timers.push(softEmberTimer);
      } else if (mode === 'night') {
        const breezeSrc = ctx.createBufferSource();
        breezeSrc.buffer = noiseBuffer;
        breezeSrc.loop = true;

        const nightLp = ctx.createBiquadFilter();
        nightLp.type = 'lowpass';
        nightLp.frequency.value = 320;

        const nightGain = ctx.createGain();
        nightGain.gain.value = 0.14;

        breezeSrc.connect(nightLp);
        nightLp.connect(nightGain);
        nightGain.connect(masterGain);
        breezeSrc.start();
        wa.nodes.push(breezeSrc, nightLp, nightGain);

        const cricketTimer = setInterval(() => {
          if (!wa.ctx || wa.activeMode !== 'night') return;
          const now = wa.ctx.currentTime;
          for (let i = 0; i < 3; i++) {
            const startAt = now + i * 0.09;
            const chirp = wa.ctx.createOscillator();
            chirp.type = 'sine';
            chirp.frequency.setValueAtTime(4100, startAt);

            const cGain = wa.ctx.createGain();
            cGain.gain.setValueAtTime(0.0001, startAt);
            cGain.gain.linearRampToValueAtTime(0.025, startAt + 0.015);
            cGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.065);

            chirp.connect(cGain);
            cGain.connect(masterGain);
            chirp.start(startAt);
            chirp.stop(startAt + 0.07);
          }
        }, 3400);
        wa.timers.push(cricketTimer);
      }
    }

    try {
      masterGain.gain.setTargetAtTime(0.18 + intensity * 0.55, ctx.currentTime, 0.12);
    } catch {}
  }, [roomCode, Boolean(roomData), roomData?.weatherType, roomData?.weatherIntensity, localWeatherEnabled, weatherSoundEnabled]);

  useEffect(() => {
    return () => {
      stopWeatherAudioNodes();
      if (weatherAudioRef.current.ctx) {
        weatherAudioRef.current.ctx.close().catch(() => {});
        weatherAudioRef.current.ctx = null;
      }
    };
  }, []);

  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [draggingTokenId, setDraggingTokenId] = useState(null);
  const [dragOriginPos, setDragOriginPos] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [localTokenPos, setLocalTokenPos] = useState({});

  const [rulerStart, setRulerStart] = useState(null);
  const [rulerEnd, setRulerEnd] = useState(null);
  const [activeDrawing, setActiveDrawing] = useState(null);
  const [selectedDrawingId, setSelectedDrawingId] = useState(null);
  const [editingDrawingAction, setEditingDrawingAction] = useState(null);
  const [localDrawingOverride, setLocalDrawingOverride] = useState(null);

  // Реал-тайм синхронизация линейки и черновика рисования через Firestore
  const liveRuler = roomData?.liveRuler || null;
  const liveDrawing = roomData?.liveDrawing || null;
  const lastLiveSyncRef = useRef(0);

  const syncLiveRuler = async (payload) => {
    if (!user || !roomCode) return;
    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', roomCode);
      await updateDoc(roomRef, { liveRuler: payload });
    } catch {}
  };

  const syncLiveDrawing = async (payload) => {
    if (!user || !roomCode) return;
    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', roomCode);
      await updateDoc(roomRef, { liveDrawing: payload });
    } catch {}
  };

  const [enemyForm, setEnemyForm] = useState({
    name: 'Гоблин',
    avatar: '',
    color: '#ef4444',
    size: 1,
    hp: 7,
    ac: 15,
    initiative: 12
  });

  const [mapUrlInput, setMapUrlInput] = useState('');
  const [newMapTitle, setNewMapTitle] = useState('');
  const [selectedBestiaryId, setSelectedBestiaryId] = useState('');
  const [bestiaryDropdownOpen, setBestiaryDropdownOpen] = useState(false);
  const bestiaryDropdownRef = useRef(null);
  const [openConditionMenuTokenId, setOpenConditionMenuTokenId] = useState(null);
  const [conditionMenuPos, setConditionMenuPos] = useState({ top: 0, left: 0 });
  const [mapImageBounds, setMapImageBounds] = useState(null);
  const viewportRef = useRef(null);

  useEffect(() => {
    if (!roomData?.mapImage) {
      setMapImageBounds(null);
    }
  }, [roomData?.mapImage]);

  useEffect(() => {
    if (!bestiaryDropdownOpen) return;
    const handleOutside = (e) => {
      if (bestiaryDropdownRef.current && !bestiaryDropdownRef.current.contains(e.target)) {
        setBestiaryDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [bestiaryDropdownOpen]);

  useEffect(() => {
    if (!openConditionMenuTokenId) return;
    const handleCloseCondMenu = (e) => {
      if (
        !e.target.closest?.('[data-condition-picker]') &&
        !e.target.closest?.('[data-condition-menu-portal]')
      ) {
        setOpenConditionMenuTokenId(null);
      }
    };
    const handleRepositionOrClose = () => {
      setOpenConditionMenuTokenId(null);
    };
    document.addEventListener('mousedown', handleCloseCondMenu);
    document.addEventListener('touchstart', handleCloseCondMenu);
    window.addEventListener('resize', handleRepositionOrClose);
    window.addEventListener('scroll', handleRepositionOrClose, true);
    return () => {
      document.removeEventListener('mousedown', handleCloseCondMenu);
      document.removeEventListener('touchstart', handleCloseCondMenu);
      window.removeEventListener('resize', handleRepositionOrClose);
      window.removeEventListener('scroll', handleRepositionOrClose, true);
    };
  }, [openConditionMenuTokenId]);

  const persistActiveRoom = async (code) => {
    if (!user) return;
    try {
      if (code) {
        window.localStorage?.setItem(`arcane_vtt_room_${appId}_${user.uid}`, code);
      } else {
        window.localStorage?.removeItem(`arcane_vtt_room_${appId}_${user.uid}`);
      }
    } catch {}
    const nextSaved = code
      ? Array.from(new Set([code, ...(profile.savedRooms || [])])).slice(0, 8)
      : profile.savedRooms || [];
    await updateProfile({ activeRoomId: code, savedRooms: nextSaved });
  };

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !roomCode || !roomData) return;

    const handleNativeWheel = (e) => {
      e.preventDefault();
      e.stopPropagation();

      const rect = el.getBoundingClientRect();
      const pointerX = e.clientX - rect.left;
      const pointerY = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 0.89;

      setZoom((prevZoom) => {
        const nextZoom = Math.max(0.25, Math.min(3, Number((prevZoom * factor).toFixed(3))));
        if (nextZoom === prevZoom) return prevZoom;

        setPan((prevPan) => {
          const worldX = (pointerX - prevPan.x) / prevZoom;
          const worldY = (pointerY - prevPan.y) / prevZoom;
          return {
            x: pointerX - worldX * nextZoom,
            y: pointerY - worldY * nextZoom
          };
        });
        return nextZoom;
      });
    };

    el.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleNativeWheel);
    };
  }, [roomCode, Boolean(roomData)]);

  const handleCreateRoom = async () => {
    if (!user || !canCreateRoom) {
      showToast('Создавать комнаты может только пользователь в роли Мастера.');
      return;
    }
    const code = generateCode();
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', code);
    await setDoc(roomRef, {
      code,
      hostId: user.uid,
      hostName: profile.displayName,
      mapImage: '',
      activeMapId: '',
      maps: [],
      gridEnabled: true,
      gridType: 'square',
      gridSize: 50,
      gridOffsetX: 0,
      gridOffsetY: 0,
      gridColor: '#f59e0b',
      gridOpacity: 0.35,
      weatherType: 'none',
      weatherIntensity: 0.65,
      activeTurnIndex: 0,
      round: 1,
      drawings: [],
      liveRuler: null,
      liveDrawing: null,
      members: {
        [user.uid]: {
          uid: user.uid,
          name: profile.displayName,
          role: 'dm',
          characterId: '',
          joinedAt: Date.now(),
          online: true
        }
      },
      createdAt: Date.now()
    });
    setRoomCode(code);
    setRoomInput(code);
    await persistActiveRoom(code);
    showToast(`Постоянное лобби ${code} создано! Передайте код игрокам.`);
  };

  const joinRoomByCode = async (rawCode) => {
    if (!user || !rawCode?.trim()) return;
    const code = rawCode.trim().toUpperCase();
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', code);
    const snap = await getDoc(roomRef);
    if (!snap.exists()) {
      showToast(`Комната с кодом ${code} не найдена!`);
      return;
    }

    const targetRoom = snap.data();
    const isHost = targetRoom.hostId === user.uid;

    await updateDoc(roomRef, {
      [`members.${user.uid}`]: {
        uid: user.uid,
        name: isHost ? profile.displayName : activeChar?.name || profile.displayName,
        role: isHost ? 'dm' : 'player',
        characterId: isHost ? '' : activeChar?.id || '',
        joinedAt: targetRoom.members?.[user.uid]?.joinedAt || Date.now(),
        online: true
      }
    });

    setRoomCode(code);
    setRoomInput(code);
    await persistActiveRoom(code);

    if (!isHost && activeChar) {
      const tokenId = `player_${user.uid}_${activeChar.id}`;
      const tokenRef = doc(db, 'artifacts', appId, 'public', 'data', `vtt_tokens_${code}`, tokenId);
      const existing = await getDoc(tokenRef);
      const dexMod = getModifier(activeChar.stats?.dex);
      const autoInit = Math.floor(Math.random() * 20) + 1 + dexMod + (Number(activeChar.initiativeBonus) || 0);

      await setDoc(
        tokenRef,
        {
          ownerId: user.uid,
          type: 'player',
          name: activeChar.name,
          avatar: activeChar.avatar || '',
          color: '#38bdf8',
          size: 1,
          hpCurrent: activeChar.hpCurrent ?? 10,
          hpMax: activeChar.hpMax ?? 10,
          ac: activeChar.ac ?? 10,
          initiative: existing.exists() ? existing.data().initiative : autoInit,
          x: existing.exists() ? existing.data().x : 100,
          y: existing.exists() ? existing.data().y : 100
        },
        { merge: true }
      );
    }
    showToast(`Вы подключены к лобби ${code}`);
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    await joinRoomByCode(roomInput);
  };

  const handleLeaveLobbyPermanently = async () => {
    if (!user || !roomCode) return;
    const code = roomCode;
    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', code);
      const snap = await getDoc(roomRef);
      if (snap.exists()) {
        const nextMembers = { ...(snap.data().members || {}) };
        delete nextMembers[user.uid];
        await updateDoc(roomRef, { members: nextMembers });
      }
      const myTokens = tokens.filter((t) => t.ownerId === user.uid && t.type === 'player');
      await Promise.all(
        myTokens.map((t) => deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `vtt_tokens_${code}`, t.id)))
      );
    } catch (err) {
      console.error('Ошибка при выходе из лобби:', err);
    }
    const nextSaved = (profile.savedRooms || []).filter((c) => c !== code);
    try {
      window.localStorage?.removeItem(`arcane_vtt_room_${appId}_${user.uid}`);
    } catch {}
    await updateProfile({ activeRoomId: '', savedRooms: nextSaved });
    setRoomCode('');
    showToast('Вы вышли из лобби.');
  };

  const handleStepOutToMenu = () => {
    setRoomCode('');
    showToast('Сессия сохранена. Вы можете вернуться в неё в любой момент.');
  };

  const updateRoomSettings = async (patch) => {
    if (!user || !roomCode || !isRoomHost) return;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', roomCode);
    await updateDoc(roomRef, patch);
  };

  const applyMapToRoom = async (mapImageUrl, mapId = '', title = '') => {
    if (!isRoomHost) return;
    await updateRoomSettings({
      mapImage: mapImageUrl || '',
      activeMapId: mapId || ''
    });
    if (title) {
      showToast(`Активирована карта: «${title}»`);
    }
  };

  const saveMapToLibrary = async (imageUrl, customTitle = '') => {
    if (!isRoomHost || !imageUrl?.trim()) return;
    const existingMaps = Array.isArray(roomData?.maps) ? roomData.maps : [];
    const cleanTitle =
      customTitle.trim() || newMapTitle.trim() || `Карта #${existingMaps.length + 1}`;
    const newMapItem = {
      id: 'map_' + Date.now().toString() + Math.random().toString(36).slice(2, 5),
      title: cleanTitle,
      image: imageUrl.trim()
    };
    const nextMaps = [...existingMaps, newMapItem];
    await updateRoomSettings({
      maps: nextMaps,
      activeMapId: newMapItem.id,
      mapImage: newMapItem.image
    });
    setNewMapTitle('');
    showToast(`Карта «${cleanTitle}» добавлена в список лобби!`);
  };

  const handleSelectSavedMap = async (mapItem) => {
    if (!isRoomHost || !mapItem) return;
    await applyMapToRoom(mapItem.image, mapItem.id, mapItem.title);
  };

  const handleDeleteSavedMap = async (mapId) => {
    if (!isRoomHost) return;
    const existingMaps = Array.isArray(roomData?.maps) ? roomData.maps : [];
    const nextMaps = existingMaps.filter((m) => m.id !== mapId);
    const patch = { maps: nextMaps };
    if (roomData?.activeMapId === mapId) {
      const fallback = nextMaps[0] || null;
      patch.activeMapId = fallback ? fallback.id : '';
      patch.mapImage = fallback ? fallback.image : '';
    }
    await updateRoomSettings(patch);
    showToast('Карта удалена из набора лобби');
  };

  const handleMapFileUpload = (e) => {
    if (!isRoomHost) return;
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = async () => {
        const MAX_DIM = 1400;
        let w = img.width;
        let h = img.height;
        if (w > MAX_DIM || h > MAX_DIM) {
          if (w > h) {
            h = Math.round((h * MAX_DIM) / w);
            w = MAX_DIM;
          } else {
            w = Math.round((w * MAX_DIM) / h);
            h = MAX_DIM;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.72);
        await saveMapToLibrary(compressedDataUrl, newMapTitle.trim() || file.name.replace(/\.[^.]+$/, ''));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddEnemyToken = async (e) => {
    e.preventDefault();
    if (!user || !roomCode || !isRoomHost || !enemyForm.name.trim()) return;
    const tokensCol = collection(db, 'artifacts', appId, 'public', 'data', `vtt_tokens_${roomCode}`);
    await addDoc(tokensCol, {
      ownerId: user.uid,
      type: 'enemy',
      name: enemyForm.name,
      avatar: enemyForm.avatar || '',
      color: enemyForm.color,
      size: Number(enemyForm.size) || 1,
      hpCurrent: Number(enemyForm.hp) || 10,
      hpMax: Number(enemyForm.hp) || 10,
      ac: Number(enemyForm.ac) || 12,
      initiative: Number(enemyForm.initiative) || 10,
      conditions: [],
      hideStats: true,
      x: 150,
      y: 150
    });
    setEnemyForm((prev) => ({ ...prev, avatar: '' }));
    setSelectedBestiaryId('');
    showToast(`Добавлен токен: ${enemyForm.name}`);
  };

  const handleSelectFromBestiary = (monsterId) => {
    setSelectedBestiaryId(monsterId);
    if (!monsterId) return;
    const monster = (bestiaryEntries || []).find((m) => m.id === monsterId);
    if (!monster) return;

    const dexMod = getModifier(monster.stats?.dex ?? 10);
    const rolledInit = Math.floor(Math.random() * 20) + 1 + dexMod;
    const sizeNum =
      monster.size === 'Огромный' || monster.size === 'Громадный'
        ? 3
        : monster.size === 'Большой'
        ? 2
        : 1;

    setEnemyForm({
      name: monster.name || 'Существо',
      avatar: monster.avatar || '',
      color: '#ef4444',
      size: sizeNum,
      hp: Number(monster.hp) || 10,
      ac: Number(monster.ac) || 12,
      initiative: rolledInit
    });
    showToast(`Загружен шаблон «${monster.name}» (инициатива ${rolledInit})`);
  };

  const handleEnemyAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 256, 0.78);
      setEnemyForm((prev) => ({ ...prev, avatar: dataUrl }));
      showToast('Портрет врага загружен!');
    } catch {
      showToast('Не удалось обработать изображение.');
    }
  };

  const saveDrawingsToRoom = async (nextDrawings) => {
    if (!user || !roomCode) return;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', roomCode);
    await updateDoc(roomRef, { drawings: nextDrawings });
  };

  const handleClearMyDrawings = async () => {
    const current = roomData?.drawings || [];
    const filtered = current.filter((d) => d.ownerId !== user?.uid);
    await saveDrawingsToRoom(filtered);
    showToast('Ваши рисунки и шаблоны очищены.');
  };

  const handleClearAllDrawings = async () => {
    if (!isRoomHost) return;
    setSelectedDrawingId(null);
    await saveDrawingsToRoom([]);
    showToast('Все рисунки на карте очищены Мастером.');
  };

  const handleUndoLastDrawing = async () => {
    const current = roomData?.drawings || [];
    if (current.length === 0) return;

    let idxToRemove = -1;
    if (isRoomHost) {
      idxToRemove = current.length - 1;
    } else {
      for (let i = current.length - 1; i >= 0; i--) {
        if (current[i].ownerId === user?.uid) {
          idxToRemove = i;
          break;
        }
      }
    }

    if (idxToRemove === -1) {
      showToast('У вас нет рисунков для отмены.');
      return;
    }

    const removed = current[idxToRemove];
    if (selectedDrawingId === removed?.id) {
      setSelectedDrawingId(null);
    }
    const next = current.filter((_, idx) => idx !== idxToRemove);
    await saveDrawingsToRoom(next);
    showToast('Последний рисунок удалён.');
  };

  const handleDeleteSingleDrawing = async (drawingId) => {
    const current = roomData?.drawings || [];
    const target = current.find((d) => d.id === drawingId);
    if (!target) return;
    if (!isRoomHost && target.ownerId !== user?.uid) return;
    if (selectedDrawingId === drawingId) setSelectedDrawingId(null);
    await saveDrawingsToRoom(current.filter((d) => d.id !== drawingId));
  };

  const updateToken = async (tokenId, patch) => {
    if (!user || !roomCode) return;
    const target = tokens.find((t) => t.id === tokenId);
    if (!target) return;
    if (!isRoomHost && target.ownerId !== user.uid) return;

    const safePatch = { ...patch };
    if (!isRoomHost) {
      delete safePatch.size;
      delete safePatch.ownerId;
      delete safePatch.type;
      delete safePatch.hideStats;
    }

    const tokenRef = doc(db, 'artifacts', appId, 'public', 'data', `vtt_tokens_${roomCode}`, tokenId);
    await updateDoc(tokenRef, safePatch);
  };

  const deleteToken = async (tokenId) => {
    if (!user || !roomCode || !isRoomHost) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `vtt_tokens_${roomCode}`, tokenId));
  };

  const toggleTokenCondition = async (token, conditionId) => {
    if (!user || !roomCode || !token) return;
    if (!isRoomHost && token.ownerId !== user.uid) return;
    const current = Array.isArray(token.conditions) ? token.conditions : [];
    const exists = current.includes(conditionId);
    const next = exists
      ? current.filter((c) => c !== conditionId)
      : [...current, conditionId];
    await updateToken(token.id, { conditions: next });
  };

  const handleCloseRoom = async () => {
    if (!user || !roomCode || !isRoomHost) return;
    const code = roomCode;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', code));
    const nextSaved = (profile.savedRooms || []).filter((c) => c !== code);
    try {
      window.localStorage?.removeItem(`arcane_vtt_room_${appId}_${user.uid}`);
    } catch {}
    await updateProfile({ activeRoomId: '', savedRooms: nextSaved });
    setRoomCode('');
    showToast('Лобби закрыто и удалено для всех участников.');
  };

  const sortedCombatants = [...tokens].sort((a, b) => (b.initiative || 0) - (a.initiative || 0));

  const nextTurn = async () => {
    if (!isRoomHost || sortedCombatants.length === 0) return;
    const curIdx = roomData?.activeTurnIndex || 0;
    let nextIdx = curIdx + 1;
    let nextRound = roomData?.round || 1;
    if (nextIdx >= sortedCombatants.length) {
      nextIdx = 0;
      nextRound += 1;
    }
    await updateRoomSettings({ activeTurnIndex: nextIdx, round: nextRound });
  };

  const resetCombatRounds = async () => {
    if (!isRoomHost) return;
    await updateRoomSettings({ activeTurnIndex: 0, round: 1 });
    showToast('Раунды и порядок хода сброшены (Раунд 1).');
  };

  const screenToWorld = (clientX, clientY) => {
    if (!viewportRef.current) return { x: 0, y: 0 };
    const rect = viewportRef.current.getBoundingClientRect();
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom
    };
  };

  const handlePointerDownCanvas = (e) => {
    if (e.button !== 0 && e.type !== 'touchstart') return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const worldPos = { x: Math.round(screenToWorld(clientX, clientY).x), y: Math.round(screenToWorld(clientX, clientY).y) };

    if (tool === 'move' && selectedDrawingId) {
      setSelectedDrawingId(null);
    }

    if (tool === 'ruler') {
      setRulerStart(worldPos);
      setRulerEnd(worldPos);
      lastLiveSyncRef.current = Date.now();
      syncLiveRuler({
        ownerId: user?.uid || 'anon',
        ownerName: profile.displayName,
        start: worldPos,
        end: worldPos
      });
      return;
    }

    if (['freehand', 'circle', 'cone', 'line', 'square'].includes(tool)) {
      const draft = {
        id: 'draw_' + Date.now().toString() + Math.random().toString(36).slice(2, 5),
        ownerId: user?.uid || 'anon',
        ownerName: profile.displayName,
        type: tool,
        color: drawColor,
        start: worldPos,
        end: worldPos,
        points: [worldPos]
      };
      setActiveDrawing(draft);
      lastLiveSyncRef.current = Date.now();
      syncLiveDrawing(draft);
      return;
    }

    setIsPanning(true);
    setPanStart({ x: clientX - pan.x, y: clientY - pan.y });
  };

  const handlePointerDownToken = (e, token) => {
    e.stopPropagation();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const curPos = localTokenPos[token.id] || { x: token.x || 0, y: token.y || 0 };
    const gsCur = roomData?.gridSize || 50;
    const tokenPx = gsCur * (token.size || 1);
    const tokenCenter = {
      x: Math.round(curPos.x + tokenPx / 2),
      y: Math.round(curPos.y + tokenPx / 2)
    };

    if (tool === 'ruler') {
      setRulerStart(tokenCenter);
      setRulerEnd(tokenCenter);
      lastLiveSyncRef.current = Date.now();
      syncLiveRuler({
        ownerId: user?.uid || 'anon',
        ownerName: profile.displayName,
        start: tokenCenter,
        end: tokenCenter
      });
      return;
    }

    if (['freehand', 'circle', 'cone', 'line', 'square'].includes(tool)) {
      const worldPos = {
        x: Math.round(screenToWorld(clientX, clientY).x),
        y: Math.round(screenToWorld(clientX, clientY).y)
      };
      const draft = {
        id: 'draw_' + Date.now().toString() + Math.random().toString(36).slice(2, 5),
        ownerId: user?.uid || 'anon',
        ownerName: profile.displayName,
        type: tool,
        color: drawColor,
        start: worldPos,
        end: worldPos,
        points: [worldPos]
      };
      setActiveDrawing(draft);
      lastLiveSyncRef.current = Date.now();
      syncLiveDrawing(draft);
      return;
    }

    if (tool !== 'move') return;
    if (!isRoomHost && token.ownerId !== user?.uid) {
      showToast('Вы можете перемещать только своего персонажа.');
      return;
    }
    const worldPos = screenToWorld(clientX, clientY);

    setDraggingTokenId(token.id);
    setDragOriginPos({ x: curPos.x, y: curPos.y });
    setDragOffset({ x: worldPos.x - curPos.x, y: worldPos.y - curPos.y });
  };

  const handlePointerDownDrawing = (e, drawing, mode = 'move') => {
    e.stopPropagation();
    if (tool !== 'move') return;
    if (!isRoomHost && drawing.ownerId !== user?.uid) {
      showToast('Вы можете изменять только свои рисунки.');
      return;
    }
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const worldPos = {
      x: Math.round(screenToWorld(clientX, clientY).x),
      y: Math.round(screenToWorld(clientX, clientY).y)
    };

    setSelectedDrawingId(drawing.id);
    setEditingDrawingAction({
      id: drawing.id,
      mode,
      pointerStart: worldPos,
      original: JSON.parse(JSON.stringify(drawing))
    });
    setLocalDrawingOverride(JSON.parse(JSON.stringify(drawing)));
  };

  const handlePointerMove = (e) => {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const rawWorld = screenToWorld(clientX, clientY);
    const worldPos = { x: Math.round(rawWorld.x), y: Math.round(rawWorld.y) };

    if (editingDrawingAction) {
      const { mode, pointerStart, original } = editingDrawingAction;
      const dx = worldPos.x - pointerStart.x;
      const dy = worldPos.y - pointerStart.y;
      let updated = { ...original };

      if (mode === 'move') {
        updated.start = { x: original.start.x + dx, y: original.start.y + dy };
        updated.end = { x: (original.end?.x ?? original.start.x) + dx, y: (original.end?.y ?? original.start.y) + dy };
        if (Array.isArray(original.points)) {
          updated.points = original.points.map((pt) => ({ x: pt.x + dx, y: pt.y + dy }));
        }
      } else if (mode === 'resize') {
        if (original.type === 'freehand' && Array.isArray(original.points) && original.points.length > 0) {
          const origEnd = original.end || original.points[original.points.length - 1];
          const origDist = Math.max(10, Math.hypot(origEnd.x - original.start.x, origEnd.y - original.start.y));
          const newDist = Math.max(10, Math.hypot(worldPos.x - original.start.x, worldPos.y - original.start.y));
          const scale = newDist / origDist;
          updated.points = original.points.map((pt) => ({
            x: Math.round(original.start.x + (pt.x - original.start.x) * scale),
            y: Math.round(original.start.y + (pt.y - original.start.y) * scale)
          }));
          updated.end = updated.points[updated.points.length - 1];
        } else {
          updated.end = { x: worldPos.x, y: worldPos.y };
        }
      }

      setLocalDrawingOverride(updated);
      return;
    }

    if (tool === 'ruler' && rulerStart) {
      setRulerEnd(worldPos);
      const now = Date.now();
      if (now - lastLiveSyncRef.current >= 65) {
        lastLiveSyncRef.current = now;
        syncLiveRuler({
          ownerId: user?.uid || 'anon',
          ownerName: profile.displayName,
          start: rulerStart,
          end: worldPos
        });
      }
      return;
    }

    if (activeDrawing) {
      let nextDraft = null;
      if (activeDrawing.type === 'freehand') {
        const lastPt = activeDrawing.points[activeDrawing.points.length - 1];
        if (!lastPt || Math.hypot(worldPos.x - lastPt.x, worldPos.y - lastPt.y) >= 6) {
          nextDraft = {
            ...activeDrawing,
            end: worldPos,
            points: [...activeDrawing.points, worldPos]
          };
          setActiveDrawing(nextDraft);
        }
      } else {
        nextDraft = {
          ...activeDrawing,
          end: worldPos
        };
        setActiveDrawing(nextDraft);
      }

      if (nextDraft) {
        const now = Date.now();
        if (now - lastLiveSyncRef.current >= 75) {
          lastLiveSyncRef.current = now;
          const compactDraft =
            nextDraft.type === 'freehand' && nextDraft.points.length > 80
              ? {
                  ...nextDraft,
                  points: nextDraft.points.filter((_, i) => i % 2 === 0 || i === nextDraft.points.length - 1)
                }
              : nextDraft;
          syncLiveDrawing(compactDraft);
        }
      }
      return;
    }

    if (draggingTokenId) {
      let nx = rawWorld.x - dragOffset.x;
      let ny = rawWorld.y - dragOffset.y;

      if (snapToGrid && roomData?.gridEnabled) {
        const gs = roomData.gridSize || 50;
        const ox = roomData.gridOffsetX || 0;
        const oy = roomData.gridOffsetY || 0;
        nx = Math.round((nx - ox) / gs) * gs + ox;
        ny = Math.round((ny - oy) / gs) * gs + oy;
      }

      setLocalTokenPos((prev) => ({ ...prev, [draggingTokenId]: { x: nx, y: ny } }));
      return;
    }

    if (isPanning) {
      setPan({ x: clientX - panStart.x, y: clientY - panStart.y });
    }
  };

  const handlePointerUp = async () => {
    if (editingDrawingAction) {
      const finishedEdit = localDrawingOverride;
      setEditingDrawingAction(null);
      setLocalDrawingOverride(null);
      if (finishedEdit) {
        const current = roomData?.drawings || [];
        const nextList = current.map((item) => (item.id === finishedEdit.id ? finishedEdit : item));
        await saveDrawingsToRoom(nextList);
      }
      return;
    }
    if (draggingTokenId) {
      const finalPos = localTokenPos[draggingTokenId];
      const id = draggingTokenId;
      setDraggingTokenId(null);
      setDragOriginPos(null);
      if (finalPos) {
        await updateToken(id, { x: Math.round(finalPos.x), y: Math.round(finalPos.y) });
        setLocalTokenPos((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
      }
    }
    if (activeDrawing) {
      const finished = activeDrawing;
      setActiveDrawing(null);
      await syncLiveDrawing(null);
      const dist = Math.hypot(
        (finished.end?.x || 0) - (finished.start?.x || 0),
        (finished.end?.y || 0) - (finished.start?.y || 0)
      );
      if (finished.type === 'freehand' ? finished.points.length > 1 : dist > 6) {
        const current = roomData?.drawings || [];
        await saveDrawingsToRoom([...current.slice(-39), finished]);
        setSelectedDrawingId(finished.id);
      }
    }
    setIsPanning(false);
    if (tool === 'ruler') {
      setRulerStart(null);
      setRulerEnd(null);
      await syncLiveRuler(null);
    }
  };

  const renderDrawingShape = (rawD, isPreview = false) => {
    const d = !isPreview && localDrawingOverride?.id === rawD.id ? localDrawingOverride : rawD;
    if (!d || !d.start) return null;
    const gs = roomData?.gridSize || 50;
    const sx = d.start.x;
    const sy = d.start.y;
    const ex = d.end?.x ?? sx;
    const ey = d.end?.y ?? sy;
    const dx = ex - sx;
    const dy = ey - sy;
    const distPx = Math.hypot(dx, dy);
    const distFeet = Math.round((distPx / gs) * 5);
    const color = d.color || '#f97316';
    const canEdit = !isPreview && tool === 'move' && (isRoomHost || d.ownerId === user?.uid);
    const isSelected = !isPreview && selectedDrawingId === d.id && canEdit;

    let handleX = ex;
    let handleY = ey;
    if (d.type === 'freehand' && Array.isArray(d.points) && d.points.length > 0) {
      const lastPt = d.points[d.points.length - 1];
      handleX = lastPt.x;
      handleY = lastPt.y;
    }

    const renderEditControls = () => {
      if (!isSelected) return null;
      return (
        <g>
          <line
            x1={sx}
            y1={sy}
            x2={handleX}
            y2={handleY}
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.7"
          />
          <g
            transform={`translate(${sx}, ${sy})`}
            onMouseDown={(e) => handlePointerDownDrawing(e, d, 'move')}
            onTouchStart={(e) => handlePointerDownDrawing(e, d, 'move')}
            className="cursor-move"
          >
            <circle r="10" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.5" />
            <circle r="3.5" fill="#f59e0b" />
          </g>
          <g
            transform={`translate(${handleX}, ${handleY})`}
            onMouseDown={(e) => handlePointerDownDrawing(e, d, 'resize')}
            onTouchStart={(e) => handlePointerDownDrawing(e, d, 'resize')}
            className="cursor-nwse-resize"
          >
            <circle r="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
            <circle r="3.5" fill="#38bdf8" />
          </g>
          <g
            transform={`translate(${sx + 22}, ${sy - 22})`}
            onMouseDown={(e) => {
              e.stopPropagation();
              handleDeleteSingleDrawing(d.id);
            }}
            onTouchStart={(e) => {
              e.stopPropagation();
              handleDeleteSingleDrawing(d.id);
            }}
            className="cursor-pointer"
          >
            <circle r="10" fill="#9f1239" stroke="#fda4af" strokeWidth="1.5" />
            <text x="0" y="4" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
              ×
            </text>
          </g>
        </g>
      );
    };

    if (d.type === 'freehand') {
      const pts = (d.points || []).map((p) => `${p.x},${p.y}`).join(' ');
      return (
        <g
          key={d.id}
          onMouseDown={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          onTouchStart={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          className={canEdit ? 'cursor-move pointer-events-auto' : 'pointer-events-none'}
        >
          <polyline
            points={pts}
            fill="none"
            stroke="transparent"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            points={pts}
            fill="none"
            stroke={color}
            strokeWidth={isSelected ? '5.5' : '4'}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={isPreview ? 0.8 : 0.92}
          />
          {renderEditControls()}
        </g>
      );
    }

    if (d.type === 'circle') {
      return (
        <g
          key={d.id}
          onMouseDown={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          onTouchStart={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          className={canEdit ? 'cursor-move pointer-events-auto' : 'pointer-events-none'}
        >
          <circle
            cx={sx}
            cy={sy}
            r={distPx}
            fill={color}
            fillOpacity={isSelected ? 0.3 : 0.22}
            stroke={isSelected ? '#ffffff' : color}
            strokeWidth={isSelected ? '3' : '2.5'}
            strokeDasharray={isPreview ? '6 4' : undefined}
          />
          <circle cx={sx} cy={sy} r="4" fill={color} />
          {distFeet > 0 && (
            <g transform={`translate(${sx}, ${sy - distPx - 12})`} className="pointer-events-none">
              <rect x="-46" y="-11" width="92" height="20" rx="5" fill="#0f172a" stroke={color} />
              <text x="0" y="3" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold" fontFamily="monospace">
                R: {distFeet} фт. (Ø{distFeet * 2})
              </text>
            </g>
          )}
          {renderEditControls()}
        </g>
      );
    }

    if (d.type === 'cone') {
      const angle = Math.atan2(dy, dx);
      const halfAngle = (26.5 * Math.PI) / 180;
      const x1 = sx + distPx * Math.cos(angle - halfAngle);
      const y1 = sy + distPx * Math.sin(angle - halfAngle);
      const x2 = sx + distPx * Math.cos(angle + halfAngle);
      const y2 = sy + distPx * Math.sin(angle + halfAngle);
      return (
        <g
          key={d.id}
          onMouseDown={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          onTouchStart={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          className={canEdit ? 'cursor-move pointer-events-auto' : 'pointer-events-none'}
        >
          <polygon
            points={`${sx},${sy} ${x1},${y1} ${x2},${y2}`}
            fill={color}
            fillOpacity={isSelected ? 0.33 : 0.25}
            stroke={isSelected ? '#ffffff' : color}
            strokeWidth={isSelected ? '3' : '2.5'}
            strokeDasharray={isPreview ? '6 4' : undefined}
          />
          {distFeet > 0 && (
            <g transform={`translate(${ex}, ${ey - 14})`} className="pointer-events-none">
              <rect x="-38" y="-11" width="76" height="20" rx="5" fill="#0f172a" stroke={color} />
              <text x="0" y="3" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold" fontFamily="monospace">
                Конус {distFeet} фт.
              </text>
            </g>
          )}
          {renderEditControls()}
        </g>
      );
    }

    if (d.type === 'line') {
      return (
        <g
          key={d.id}
          onMouseDown={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          onTouchStart={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          className={canEdit ? 'cursor-move pointer-events-auto' : 'pointer-events-none'}
        >
          <line
            x1={sx}
            y1={sy}
            x2={ex}
            y2={ey}
            stroke={color}
            strokeWidth={Math.max(12, gs * 0.25)}
            strokeOpacity={isSelected ? 0.45 : 0.35}
            strokeLinecap="round"
          />
          <line
            x1={sx}
            y1={sy}
            x2={ex}
            y2={ey}
            stroke={isSelected ? '#ffffff' : color}
            strokeWidth={isSelected ? '3' : '2.5'}
            strokeDasharray={isPreview ? '6 4' : undefined}
          />
          {distFeet > 0 && (
            <g transform={`translate(${(sx + ex) / 2}, ${(sy + ey) / 2 - 14})`} className="pointer-events-none">
              <rect x="-36" y="-11" width="72" height="20" rx="5" fill="#0f172a" stroke={color} />
              <text x="0" y="3" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold" fontFamily="monospace">
                Луч {distFeet} фт.
              </text>
            </g>
          )}
          {renderEditControls()}
        </g>
      );
    }

    if (d.type === 'square') {
      const rx = Math.min(sx, ex);
      const ry = Math.min(sy, ey);
      const rw = Math.abs(dx);
      const rh = Math.abs(dy);
      const wFeet = Math.round((rw / gs) * 5);
      const hFeet = Math.round((rh / gs) * 5);
      return (
        <g
          key={d.id}
          onMouseDown={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          onTouchStart={(e) => canEdit && handlePointerDownDrawing(e, d, 'move')}
          className={canEdit ? 'cursor-move pointer-events-auto' : 'pointer-events-none'}
        >
          <rect
            x={rx}
            y={ry}
            width={rw}
            height={rh}
            fill={color}
            fillOpacity={isSelected ? 0.3 : 0.22}
            stroke={isSelected ? '#ffffff' : color}
            strokeWidth={isSelected ? '3' : '2.5'}
            strokeDasharray={isPreview ? '6 4' : undefined}
          />
          {(wFeet > 0 || hFeet > 0) && (
            <g transform={`translate(${rx + rw / 2}, ${ry - 12})`} className="pointer-events-none">
              <rect x="-42" y="-11" width="84" height="20" rx="5" fill="#0f172a" stroke={color} />
              <text x="0" y="3" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold" fontFamily="monospace">
                {wFeet}×{hFeet} фт.
              </text>
            </g>
          )}
          {renderEditControls()}
        </g>
      );
    }

    return null;
  };

  const handleZoomByStep = (delta) => {
    setZoom((prevZoom) => {
      const nextZoom = Math.max(0.25, Math.min(3, Number((prevZoom + delta).toFixed(2))));
      if (nextZoom === prevZoom || !viewportRef.current) return nextZoom;

      const rect = viewportRef.current.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      setPan((prevPan) => {
        const worldX = (centerX - prevPan.x) / prevZoom;
        const worldY = (centerY - prevPan.y) / prevZoom;
        return {
          x: centerX - worldX * nextZoom,
          y: centerY - worldY * nextZoom
        };
      });
      return nextZoom;
    });
  };

  const activeRulerStart = rulerStart || (liveRuler?.ownerId !== user?.uid ? liveRuler?.start : null);
  const activeRulerEnd = rulerEnd || (liveRuler?.ownerId !== user?.uid ? liveRuler?.end : null);

  const getRulerDistance = () => {
    if (!activeRulerStart || !activeRulerEnd) return null;
    const gs = roomData?.gridSize || 50;
    const dx = activeRulerEnd.x - activeRulerStart.x;
    const dy = activeRulerEnd.y - activeRulerStart.y;
    const px = Math.hypot(dx, dy);
    const cells = Math.round((px / gs) * 10) / 10;
    const feet = Math.round((px / gs) * 5);
    return { cells, feet };
  };

  if (!roomCode || !roomData) {
    const myPersistentRooms = allRoomsList.filter(
      (r) =>
        r.hostId === user?.uid ||
        Boolean(r.members?.[user?.uid]) ||
        (profile.savedRooms || []).includes(r.code)
    );

    return (
      <div className="max-w-2xl mx-auto py-8 space-y-6">
        <div className="bg-slate-900 border border-amber-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-400">
              <Sword className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold text-amber-300">Тактический Боевой Стол (VTT)</h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
              Постоянные лобби с синхронизацией карты, сетки, AoE-шаблонов заклинаний и токенов в реальном времени.
            </p>
          </div>

          {myPersistentRooms.length > 0 && (
            <div className="bg-slate-950/90 border border-amber-500/25 rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <DoorOpen className="w-4 h-4" /> Ваши активные лобби (постоянные сессии)
              </div>
              <div className="space-y-2">
                {myPersistentRooms.map((r) => {
                  const isOwner = r.hostId === user?.uid;
                  const membersCount = Object.values(r.members || {}).filter(
                    (m) => m.uid !== r.hostId && m.role !== 'dm'
                  ).length;
                  return (
                    <div
                      key={r.code}
                      className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-xl px-3.5 py-2.5"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-extrabold text-sm text-amber-300 tracking-wider">
                            {r.code}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isOwner
                                ? 'bg-purple-950 text-purple-300 border border-purple-500/30'
                                : 'bg-sky-950 text-sky-300 border border-sky-500/30'
                            }`}
                          >
                            {isOwner ? 'Вы Мастер' : 'Игрок в лобби'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Ведущий: {r.hostName || 'Мастер'} • Игроков: {membersCount}
                        </p>
                      </div>
                      <button
                        onClick={() => joinRoomByCode(r.code)}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-all"
                      >
                        Вернуться за стол
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`p-5 rounded-2xl border space-y-4 ${
                canCreateRoom
                  ? 'bg-purple-950/25 border-purple-500/40'
                  : 'bg-slate-950/60 border-slate-800 opacity-75'
              }`}
            >
              <div className="flex items-center gap-2 text-purple-300 font-bold text-sm">
                <Crown className="w-5 h-5 text-amber-400" />
                <span>Создать стол (Для Мастера)</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Создайте постоянное лобби, загрузите карту сражения, настройте сетку и добавьте врагов.
              </p>
              <button
                onClick={handleCreateRoom}
                disabled={!canCreateRoom}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs transition-all shadow-lg shadow-amber-500/15"
              >
                {canCreateRoom
                  ? 'Создать постоянное лобби'
                  : 'Переключите роль на «Мастер» в шапке'}
              </button>
            </div>

            <form
              onSubmit={handleJoinRoom}
              className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-4"
            >
              <div className="flex items-center gap-2 text-sky-300 font-bold text-sm">
                <Users className="w-5 h-5" />
                <span>Войти в лобби (Для Игрока)</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Введите 6-значный код от Мастера. Вы останетесь в лобби до нажатия кнопки «Выйти из комнаты».
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={8}
                  placeholder="КОД ЛОББИ"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 font-mono text-sm uppercase tracking-widest text-amber-300 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs"
                >
                  Войти
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const gs = roomData.gridSize || 50;
  const gOffX = roomData.gridOffsetX || 0;
  const gOffY = roomData.gridOffsetY || 0;
  const hasMapImage = Boolean(roomData.mapImage);
  const gridAreaWidth = hasMapImage
    ? mapImageBounds?.width || 1400
    : 1400;
  const gridAreaHeight = hasMapImage
    ? mapImageBounds?.height || 1000
    : 1000;
  const drawingsList = roomData.drawings || [];
  const membersList = Object.values(roomData.members || {}).filter(
    (m) => m.uid !== roomData.hostId && m.role !== 'dm'
  );

  // Проверка по правилам D&D 5e: ослеплён ли текущий игрок (его активный токен)
  const myOwnedTokens = tokens.filter((t) => t.ownerId === user?.uid && t.type === 'player');
  const myPrimaryToken =
    myOwnedTokens.find((t) => activeChar && t.id === `player_${user?.uid}_${activeChar.id}`) ||
    myOwnedTokens[0] ||
    null;
  const isViewerBlinded =
    !isRoomHost &&
    Boolean(myPrimaryToken && Array.isArray(myPrimaryToken.conditions) && myPrimaryToken.conditions.includes('blinded'));

  return (
    <div className="space-y-4">
      <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen space-y-4">
        <div className="relative">
          <div
            ref={viewportRef}
            onMouseDown={handlePointerDownCanvas}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDownCanvas}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
            className={`relative w-full h-[80vh] min-h-[600px] max-h-[900px] bg-slate-950 border-y-2 border-slate-800 overflow-hidden select-none overscroll-contain touch-none shadow-inner ${
              tool !== 'move' ? 'cursor-crosshair' : isPanning ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <div
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: '0 0',
                width: '2400px',
                height: '2400px'
              }}
              className="relative"
            >
              {roomData.mapImage ? (
                <img
                  src={roomData.mapImage}
                  alt="Боевая карта"
                  draggable={false}
                  onLoad={(e) => {
                    const imgEl = e.currentTarget;
                    if (imgEl.naturalWidth && imgEl.naturalHeight) {
                      setMapImageBounds({
                        width: imgEl.naturalWidth,
                        height: imgEl.naturalHeight
                      });
                    }
                  }}
                  className="block max-w-none pointer-events-none"
                />
              ) : (
                <div className="w-[1400px] h-[1000px] bg-slate-900/60 border border-dashed border-slate-700 flex items-center justify-center text-slate-600 text-sm">
                  {isRoomHost
                    ? 'Загрузите карту в панели настроек ниже'
                    : 'Ожидание загрузки карты Мастером...'}
                </div>
              )}

              {roomData.gridEnabled && (
                <svg
                  style={{
                    width: `${gridAreaWidth}px`,
                    height: `${gridAreaHeight}px`,
                    opacity: roomData.gridOpacity ?? 0.35
                  }}
                  className="absolute top-0 left-0 pointer-events-none"
                >
                  <defs>
                    <pattern
                      id="vtt-square-grid"
                      width={gs}
                      height={gs}
                      patternUnits="userSpaceOnUse"
                      x={gOffX}
                      y={gOffY}
                    >
                      <path
                        d={`M ${gs} 0 L 0 0 0 ${gs}`}
                        fill="none"
                        stroke={roomData.gridColor || '#f59e0b'}
                        strokeWidth="1.5"
                      />
                    </pattern>
                  </defs>
                  <rect
                    width="100%"
                    height="100%"
                    fill="url(#vtt-square-grid)"
                  />
                </svg>
              )}

              <svg className="absolute inset-0 w-full h-full pointer-events-none z-15">
                {drawingsList.map((d) => renderDrawingShape(d, false))}
                {activeDrawing && renderDrawingShape(activeDrawing, true)}
                {!activeDrawing && liveDrawing && liveDrawing.ownerId !== user?.uid && (
                  renderDrawingShape(liveDrawing, true)
                )}
              </svg>

              {tokens.map((t) => {
                const pos = localTokenPos[t.id] || { x: t.x || 100, y: t.y || 100 };
                const tokenPx = gs * (t.size || 1);
                const isBeingDragged = draggingTokenId === t.id && Boolean(dragOriginPos);
                const dragDistPx = isBeingDragged
                  ? Math.hypot(pos.x - dragOriginPos.x, pos.y - dragOriginPos.y)
                  : 0;
                const dragFeet = isBeingDragged ? Math.round((dragDistPx / gs) * 5) : 0;
                const heroSpeed =
                  t.ownerId === user?.uid && t.type === 'player' && activeChar?.speed
                    ? Number(activeChar.speed)
                    : null;
                const isOverSpeed = heroSpeed !== null && dragFeet > heroSpeed;
                const hpPct = Math.max(0, Math.min(100, ((t.hpCurrent || 0) / (t.hpMax || 1)) * 100));
                const isActiveTurn = sortedCombatants[roomData.activeTurnIndex || 0]?.id === t.id;
                const canDrag = isRoomHost || t.ownerId === user?.uid;
                const isStatsHiddenForPlayer =
                  !isRoomHost && t.type === 'enemy' && (t.hideStats ?? true);

                const condList = Array.isArray(t.conditions) ? t.conditions : [];
                const isBlinded = condList.includes('blinded');
                const isPoisoned = condList.includes('poisoned');
                const isProne = condList.includes('prone');
                const hasConcentration = condList.includes('concentration');
                const hasCover = condList.includes('cover');
                const isInvisible = condList.includes('invisible');

                // Невидимость D&D 5e: вражеский невидимый токен полностью скрыт от игроков
                if (!isRoomHost && t.type === 'enemy' && isInvisible) {
                  return null;
                }

                // Слепота D&D 5e: ослеплённый игрок не видит другие токены на поле (видит только свой токен)
                if (isViewerBlinded && t.ownerId !== user?.uid) {
                  return null;
                }

                return (
                  <div
                    key={t.id}
                    onMouseDown={(e) => handlePointerDownToken(e, t)}
                    onTouchStart={(e) => handlePointerDownToken(e, t)}
                    style={{
                      transform: `translate(${pos.x}px, ${pos.y}px)`,
                      width: `${tokenPx}px`,
                      height: `${tokenPx}px`
                    }}
                    className={`absolute top-0 left-0 group ${
                      tool === 'ruler'
                        ? 'cursor-crosshair'
                        : canDrag && tool === 'move'
                        ? 'cursor-grab active:cursor-grabbing'
                        : 'cursor-default'
                    }`}
                  >
                    {isActiveTurn && (
                      <div className="absolute -inset-1.5 rounded-full border-2 border-amber-400 animate-ping pointer-events-none" />
                    )}

                    {/* Аура отравления (зелёное свечение) */}
                    {isPoisoned && (
                      <div className="absolute -inset-1 rounded-full bg-emerald-500/25 ring-2 ring-emerald-400/70 pointer-events-none" />
                    )}

                    {/* Аура концентрации (фиолетовое кольцо) */}
                    {hasConcentration && (
                      <div className="absolute -inset-2 rounded-full border border-dashed border-purple-400/90 pointer-events-none" />
                    )}

                    {/* Аура укрытия (голубой щитовой контур) */}
                    {hasCover && (
                      <div className="absolute -inset-1 rounded-full ring-2 ring-sky-400/80 pointer-events-none" />
                    )}

                    <div
                      style={{ borderColor: t.color || '#38bdf8' }}
                      className={`w-full h-full rounded-full border-2 bg-slate-900 overflow-hidden shadow-lg flex items-center justify-center relative transition-transform duration-200 ${
                        isActiveTurn ? 'ring-2 ring-amber-400' : ''
                      } ${isInvisible ? 'opacity-45 border-dashed' : ''} ${
                        isProne ? 'rotate-90 scale-90' : ''
                      }`}
                    >
                      {t.avatar ? (
                        <img
                          src={t.avatar}
                          alt={t.name}
                          draggable={false}
                          className={`w-full h-full object-cover pointer-events-none ${
                            isBlinded ? 'grayscale brightness-75' : ''
                          }`}
                        />
                      ) : (
                        <span
                          style={{ color: t.color || '#38bdf8' }}
                          className="font-extrabold text-xs uppercase select-none"
                        >
                          {t.name?.slice(0, 2)}
                        </span>
                      )}

                      {isBlinded && (
                        <div className="absolute inset-0 bg-slate-950/60 flex items-center justify-center pointer-events-none">
                          <EyeOff className="w-4 h-4 text-slate-200" />
                        </div>
                      )}
                    </div>

                    {/* Плашка имени и ХП над токеном */}
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-950/90 border border-slate-800 px-1.5 py-0.5 rounded text-[10px] font-semibold text-slate-200 pointer-events-none shadow">
                      {t.name}
                      {!isStatsHiddenForPlayer && (
                        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mt-0.5">
                          <div
                            style={{ width: `${hpPct}%` }}
                            className={`h-full ${
                              hpPct > 50 ? 'bg-emerald-500' : hpPct > 25 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                          />
                        </div>
                      )}
                    </div>

                    {/* Компактные значки активных эффектов прямо под токеном */}
                    {condList.length > 0 && !isBeingDragged && (
                      <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-0.5 pointer-events-none z-10">
                        {condList.map((cid) => {
                          const meta = TOKEN_CONDITIONS.find((item) => item.id === cid);
                          if (!meta) return null;
                          return (
                            <span
                              key={cid}
                              className={`w-4 h-4 rounded-full border flex items-center justify-center text-[9px] leading-none shadow ${meta.badgeClass}`}
                            >
                              {meta.icon}
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Пройденная дистанция при перетаскивании токена */}
                    {isBeingDragged && (
                      <div
                        className={`absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded-lg border font-mono text-[11px] font-extrabold pointer-events-none shadow-lg z-30 ${
                          isOverSpeed
                            ? 'bg-rose-950/95 border-rose-500 text-rose-200'
                            : 'bg-slate-950/95 border-sky-400 text-sky-200'
                        }`}
                      >
                        {dragFeet} фт.
                        {heroSpeed !== null && (
                          <span className="opacity-75 font-normal"> / {heroSpeed}</span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Линия пути перетаскиваемого токена от исходной клетки */}
              {draggingTokenId && dragOriginPos && (() => {
                const draggedToken = tokens.find((item) => item.id === draggingTokenId);
                if (!draggedToken) return null;
                const curDragPos = localTokenPos[draggingTokenId] || dragOriginPos;
                const half = (gs * (draggedToken.size || 1)) / 2;
                const sx = dragOriginPos.x + half;
                const sy = dragOriginPos.y + half;
                const ex = curDragPos.x + half;
                const ey = curDragPos.y + half;
                const distPx = Math.hypot(ex - sx, ey - sy);
                if (distPx < 2) return null;
                const feet = Math.round((distPx / gs) * 5);
                const heroSpeed =
                  draggedToken.ownerId === user?.uid &&
                  draggedToken.type === 'player' &&
                  activeChar?.speed
                    ? Number(activeChar.speed)
                    : null;
                const strokeCol = heroSpeed !== null && feet > heroSpeed ? '#f43f5e' : '#38bdf8';

                return (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
                    <line
                      x1={sx}
                      y1={sy}
                      x2={ex}
                      y2={ey}
                      stroke={strokeCol}
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                    <circle cx={sx} cy={sy} r="5" fill={strokeCol} />
                  </svg>
                );
              })()}

              {activeRulerStart && activeRulerEnd && (() => {
                const rulerDist = getRulerDistance();
                const midX = (activeRulerStart.x + activeRulerEnd.x) / 2;
                const midY = (activeRulerStart.y + activeRulerEnd.y) / 2;
                const labelText = rulerDist ? `${rulerDist.feet} фт. (${rulerDist.cells} кл.)` : '0 фт.';
                const badgeW = Math.max(94, labelText.length * 7 + 16);

                return (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none z-20">
                    <line
                      x1={activeRulerStart.x}
                      y1={activeRulerStart.y}
                      x2={activeRulerEnd.x}
                      y2={activeRulerEnd.y}
                      stroke="#f59e0b"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                    <circle cx={activeRulerStart.x} cy={activeRulerStart.y} r="5" fill="#f59e0b" />
                    <circle cx={activeRulerEnd.x} cy={activeRulerEnd.y} r="5" fill="#f59e0b" />
                    <g transform={`translate(${midX}, ${midY})`}>
                      <rect
                        x={-badgeW / 2}
                        y="-13"
                        width={badgeW}
                        height="24"
                        rx="7"
                        fill="#0f172a"
                        fillOpacity="0.95"
                        stroke="#f59e0b"
                        strokeWidth="1.5"
                      />
                      <text
                        x="0"
                        y="3"
                        textAnchor="middle"
                        fill="#fcd34d"
                        fontSize="11"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {labelText}
                      </text>
                    </g>
                  </svg>
                );
              })()}
            </div>

            {localWeatherEnabled && (
              <VttWeatherGpuOverlay
                mode={roomData.weatherType || 'none'}
                intensity={roomData.weatherIntensity ?? 0.65}
                pan={pan}
                zoom={zoom}
              />
            )}

            {/* Оверлей слепоты по правилам D&D 5e: ослеплённый персонаж не видит карту */}
            {isViewerBlinded && (
              <div className="absolute inset-0 z-15 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center pointer-events-none">
                <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center mb-3 shadow-2xl">
                  <EyeOff className="w-8 h-8 text-amber-400" />
                </div>
                <h4 className="text-base sm:text-lg font-extrabold text-slate-100">
                  Ваш персонаж ослеплён (Состояние: Ослеплён)
                </h4>
                <p className="text-xs sm:text-sm text-slate-400 max-w-md mt-1.5 leading-relaxed">
                  По правилам D&amp;D 5e вы ничего не видите и автоматически проваливаете проверки характеристик, связанные со зрением. Броски атаки совершаются с помехой, а атаки по вам — с преимуществом.
                </p>
                <span className="mt-3 px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-amber-300">
                  Карта откроется автоматически, когда эффект «Ослеплён» будет снят
                </span>
              </div>
            )}

            {activeRulerStart && activeRulerEnd && (
              <div className="absolute top-3 left-3 bg-slate-900/95 border border-amber-500/50 px-3 py-1.5 rounded-xl text-xs font-mono text-amber-300 shadow-lg pointer-events-none">
                {liveRuler?.ownerId && liveRuler.ownerId !== user?.uid && (
                  <span className="text-amber-200 font-sans font-semibold mr-2">
                    {liveRuler.ownerName || 'Игрок'}:
                  </span>
                )}
                Дистанция: <strong>{getRulerDistance()?.feet} фт.</strong>
              </div>
            )}

            {/* Плавающая панель инструментов по центру вверху карты */}
            <div
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-24px)] flex flex-wrap items-center justify-center gap-1.5 bg-transparent border-none rounded-2xl shadow-2xl"
            >
              <div className="flex items-center bg-slate-950/90 border border-slate-800 rounded-xl p-1 gap-0.5">
                {[
                  { id: 'move', label: 'Токены', icon: Move },
                  { id: 'ruler', label: 'Линейка', icon: Ruler },
                  { id: 'freehand', label: 'Кисть', icon: Pencil },
                  { id: 'circle', label: 'Сфера', icon: Circle },
                  { id: 'cone', label: 'Конус', icon: Triangle },
                  { id: 'line', label: 'Линия', icon: Minus },
                  { id: 'square', label: 'Куб', icon: Square }
                ].map((item) => {
                  const IconComp = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setTool(item.id)}
                      title={item.label}
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                        tool === item.id
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <IconComp className="w-3.5 h-3.5" />
                      <span className="hidden xl:inline">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {['freehand', 'circle', 'cone', 'line', 'square'].includes(tool) && (
                <div className="flex items-center gap-1 bg-slate-950/90 border border-slate-800 rounded-xl px-2 py-1">
                  {AOE_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setDrawColor(c.hex)}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                      className={`w-4 h-4 rounded-full transition-transform ${
                        drawColor === c.hex ? 'ring-2 ring-white scale-110' : 'opacity-75 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              )}

              {drawingsList.length > 0 && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleUndoLastDrawing}
                    className="px-2.5 py-1 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[11px] font-semibold text-amber-300"
                    title="Убрать последний нарисованный элемент"
                  >
                    Убрать последний
                  </button>
                  <button
                    onClick={handleClearMyDrawings}
                    className="px-2.5 py-1 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300"
                    title="Удалить только ваши рисунки и шаблоны"
                  >
                    Очистить мои
                  </button>
                  {isRoomHost && (
                    <button
                      onClick={handleClearAllDrawings}
                      className="px-2.5 py-1 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-[11px] text-rose-300"
                      title="Очистить все рисунки на поле"
                    >
                      Стереть всё
                    </button>
                  )}
                </div>
              )}

              <button
                onClick={() => setSnapToGrid(!snapToGrid)}
                className={`px-2.5 py-1 rounded-xl border text-xs font-medium hidden 2xl:flex items-center gap-1.5 ${
                  snapToGrid
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                    : 'bg-slate-950/90 border-slate-800 text-slate-400'
                }`}
              >
                <Grid className="w-3.5 h-3.5" /> Сетка: {snapToGrid ? 'Вкл' : 'Выкл'}
              </button>

              {(roomData.weatherType && roomData.weatherType !== 'none') && (
                <>
                  <button
                    type="button"
                    onClick={() => setLocalWeatherEnabled((prev) => !prev)}
                    title={
                      localWeatherEnabled
                        ? 'Скрыть GPU-эффект погоды у себя'
                        : 'Показать GPU-эффект погоды'
                    }
                    className={`px-2.5 py-1 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      localWeatherEnabled
                        ? 'bg-sky-950/70 border-sky-500/40 text-sky-300'
                        : 'bg-slate-950/90 border-slate-800 text-slate-500'
                    }`}
                  >
                    <CloudRain className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">
                      {localWeatherEnabled ? 'Эффекты: Вкл' : 'Эффекты: Выкл'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const next = !weatherSoundEnabled;
                      setWeatherSoundEnabled(next);
                      if (next) {
                        ensureWeatherAudioContext();
                      }
                    }}
                    title={
                      weatherSoundEnabled
                        ? 'Выключить звук погоды'
                        : 'Включить звук погоды'
                    }
                    className={`px-2.5 py-1 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      weatherSoundEnabled
                        ? 'bg-amber-950/70 border-amber-500/40 text-amber-300'
                        : 'bg-slate-950/90 border-slate-800 text-slate-500'
                    }`}
                  >
                    {weatherSoundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden md:inline">
                      {weatherSoundEnabled ? 'Звук: Вкл' : 'Звук: Выкл'}
                    </span>
                  </button>
                </>
              )}
            </div>

            <div
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="absolute top-3 left-3 z-20 flex items-center gap-1 bg-slate-900/95 border border-slate-700/90 p-1 rounded-xl shadow-lg"
            >
              <button
                type="button"
                onClick={() => handleZoomByStep(-0.15)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-amber-400 transition-colors"
                title="Отдалить карту"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 font-mono text-[11px] font-bold text-slate-200 min-w-[44px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => handleZoomByStep(0.15)}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-amber-400 transition-colors"
                title="Приблизить карту"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 40, y: 40 });
                }}
                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white border-l border-slate-800 ml-0.5 pl-2 transition-colors"
                title="Сбросить масштаб 100%"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="absolute bottom-3 left-3 bg-slate-950/85 border border-slate-800 px-3 py-1.5 rounded-xl text-[11px] text-slate-400 pointer-events-none">
              {tool === 'move'
                ? 'Нажмите на рисунок, чтобы переместить или изменить размер • 1 клетка = 5 фт.'
                : tool === 'ruler'
                ? 'Тяните от любого токена или точки на карте, чтобы измерить дистанцию в футах'
                : 'Зажмите и тяните по карте — AoE-шаблон виден всем в реальном времени'}
            </div>
          </div>

          {/* Правая колонка боевого стола поверх карты */}
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            className="lg:absolute lg:top-3 lg:right-3 lg:bottom-3 lg:w-[348px] z-20 px-3 sm:px-6 lg:px-0 mt-4 lg:mt-0 space-y-3 lg:overflow-y-auto lg:pr-1 pointer-events-auto"
          >
            <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3.5 space-y-2 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Users className="w-4 h-4" /> Игроки в лобби ({membersList.length})
                </h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(roomCode);
                      showToast(`Код лобби ${roomCode} скопирован!`);
                    }}
                    className="px-2 py-1 rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-slate-800 font-mono text-[10px] font-bold text-amber-300 flex items-center gap-1 transition-colors"
                    title={`Скопировать код комнаты: ${roomCode}`}
                  >
                    <span>{roomCode}</span>
                    <Copy className="w-3 h-3 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={handleStepOutToMenu}
                    className="p-1.5 rounded-lg bg-slate-950/90 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-amber-300 transition-colors"
                    title="Сменить комнату"
                  >
                    <DoorOpen className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={isRoomHost ? handleCloseRoom : handleLeaveLobbyPermanently}
                    className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 transition-colors"
                    title={isRoomHost ? 'Закрыть лобби для всех' : 'Выйти из комнаты'}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              {membersList.length === 0 ? (
                <p className="text-xs text-slate-500 italic">Игроки ещё не подключились</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {membersList.map((m, idx) => (
                    <span
                      key={m.uid || `${m.name || 'player'}_${idx}`}
                      className="px-2.5 py-1 rounded-lg bg-slate-950/90 border border-slate-800 text-xs flex items-center gap-1.5"
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          m.online ? 'bg-emerald-400' : 'bg-slate-600'
                        }`}
                      />
                      {m.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3.5 space-y-3 shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  Порядок боя • Раунд {roomData.round || 1}
                </h3>
                {isDmModeActive && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {((roomData.round || 1) > 1 || (roomData.activeTurnIndex || 0) > 0) && (
                      <button
                        type="button"
                        onClick={resetCombatRounds}
                        className="p-1.5 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-amber-300 transition-colors"
                        title="Обнулить раунды (вернуть к 1-му раунду)"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {sortedCombatants.length > 0 && (
                      <button
                        type="button"
                        onClick={nextTurn}
                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1"
                      >
                        <span>След. ход</span> <SkipForward className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {sortedCombatants.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center">
                  Нет токенов на поле
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {sortedCombatants.map((c, idx) => {
                    const isTurn = (roomData.activeTurnIndex || 0) === idx;
                    const isEnemy = c.type === 'enemy';
                    const hideStats = !isRoomHost && isEnemy && (c.hideStats ?? true);
                    const canEditToken = isRoomHost || c.ownerId === user?.uid;
                    const condList = Array.isArray(c.conditions) ? c.conditions : [];
                    const isPickerOpen = openConditionMenuTokenId === c.id;

                    // Скрываем невидимого врага из списка инициативы для игроков
                    if (!isRoomHost && isEnemy && condList.includes('invisible')) {
                      return null;
                    }

                    return (
                      <div
                        key={c.id}
                        className={`p-2.5 rounded-xl border transition-all relative ${
                          isTurn
                            ? 'bg-amber-500/20 border-amber-500'
                            : 'bg-slate-950/90 border-slate-800'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <input
                              type="text"
                              inputMode="numeric"
                              disabled={!canEditToken}
                              value={c.initiative ?? 0}
                              onChange={(e) => {
                                const raw = e.target.value.replace(/(?!^)-|[^0-9-]/g, '');
                                updateToken(c.id, { initiative: raw === '' || raw === '-' ? 0 : parseInt(raw, 10) });
                              }}
                              className="w-9 py-0.5 rounded bg-slate-900 border border-slate-700 text-center font-mono text-xs font-bold text-amber-400"
                              title="Инициатива"
                            />
                            <span className="font-bold text-xs text-slate-200 truncate">{c.name}</span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {canEditToken && (
                              <div data-condition-picker className="relative">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    if (isPickerOpen) {
                                      setOpenConditionMenuTokenId(null);
                                      return;
                                    }
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const menuWidth = 248;
                                    const menuHeight = 168;
                                    const left = Math.max(
                                      12,
                                      Math.min(
                                        window.innerWidth - menuWidth - 12,
                                        rect.right - menuWidth
                                      )
                                    );
                                    const top =
                                      rect.bottom + 6 + menuHeight > window.innerHeight - 12
                                        ? Math.max(12, rect.top - menuHeight - 6)
                                        : rect.bottom + 6;
                                    setConditionMenuPos({ top, left });
                                    setOpenConditionMenuTokenId(c.id);
                                  }}
                                  className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1 transition-colors ${
                                    condList.length > 0
                                      ? 'bg-purple-950/70 border-purple-500/50 text-purple-200'
                                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                                  }`}
                                  title="Статусы и эффекты D&D 5e"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  <span>Эффекты{condList.length > 0 ? ` (${condList.length})` : ''}</span>
                                </button>

                                {isPickerOpen &&
                                  typeof document !== 'undefined' &&
                                  createPortal(
                                    <div
                                      data-condition-menu-portal
                                      style={{
                                        top: `${conditionMenuPos.top}px`,
                                        left: `${conditionMenuPos.left}px`,
                                        width: '248px'
                                      }}
                                      onMouseDown={(e) => e.stopPropagation()}
                                      onTouchStart={(e) => e.stopPropagation()}
                                      className="fixed bg-slate-900/95 backdrop-blur-xl border border-amber-500/40 rounded-xl p-2 shadow-2xl z-[9999] space-y-1"
                                    >
                                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1 pb-1 border-b border-slate-800">
                                        Состояния D&amp;D 5e
                                      </div>
                                      <div className="grid grid-cols-2 gap-1 pt-0.5">
                                        {TOKEN_CONDITIONS.map((cond) => {
                                          const active = condList.includes(cond.id);
                                          return (
                                            <button
                                              key={cond.id}
                                              type="button"
                                              title={cond.ruleHint}
                                              onClick={() => toggleTokenCondition(c, cond.id)}
                                              className={`px-2 py-1.5 rounded-lg border text-left text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
                                                active
                                                  ? `${cond.badgeClass} shadow-sm`
                                                  : 'bg-slate-950/90 border-slate-800 text-slate-400 hover:text-slate-200'
                                              }`}
                                            >
                                              <span>{cond.icon}</span>
                                              <span className="truncate">{cond.label}</span>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    </div>,
                                    document.body
                                  )}
                              </div>
                            )}

                            {isDmModeActive && isEnemy && (
                              <button
                                onClick={() => updateToken(c.id, { hideStats: !(c.hideStats ?? true) })}
                                className={`p-1 rounded-lg border transition-colors ${
                                  c.hideStats ?? true
                                    ? 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                                    : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                                }`}
                                title={
                                  c.hideStats ?? true
                                    ? 'КД и ХП скрыты от игроков (нажмите, чтобы показать)'
                                    : 'КД и ХП видны игрокам (нажмите, чтобы скрыть)'
                                }
                              >
                                {c.hideStats ?? true ? (
                                  <EyeOff className="w-3.5 h-3.5" />
                                ) : (
                                  <Eye className="w-3.5 h-3.5" />
                                )}
                              </button>
                            )}

                            {isDmModeActive && (
                              <button
                                onClick={() => deleteToken(c.id)}
                                className="p-1 text-slate-500 hover:text-rose-400"
                                title="Убрать токен с карты"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Активные бейджи состояний под именем в списке боя */}
                        {condList.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap items-center gap-1">
                            {condList.map((cid) => {
                              const meta = TOKEN_CONDITIONS.find((item) => item.id === cid);
                              if (!meta) return null;
                              return (
                                <button
                                  key={cid}
                                  type="button"
                                  disabled={!canEditToken}
                                  onClick={() => canEditToken && toggleTokenCondition(c, cid)}
                                  title={`${meta.ruleHint}${canEditToken ? ' (нажмите, чтобы снять)' : ''}`}
                                  className={`px-1.5 py-0.5 rounded-md border text-[10px] font-semibold flex items-center gap-1 transition-opacity ${
                                    meta.badgeClass
                                  } ${canEditToken ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'}`}
                                >
                                  <span>{meta.icon}</span>
                                  <span>{meta.short}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                          <div className="flex items-center gap-2">
                            <span>
                              КД:{' '}
                              <strong className="text-sky-300 font-mono">
                                {hideStats
                                  ? '???'
                                  : `${c.ac ?? 10}${condList.includes('cover') ? ' (+укр.)' : ''}`}
                              </strong>
                            </span>
                            <span>
                              ХП:{' '}
                              <strong className="text-rose-300 font-mono">
                                {hideStats ? '???' : `${c.hpCurrent ?? 0}/${c.hpMax ?? 0}`}
                              </strong>
                            </span>
                          </div>

                          {canEditToken && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() =>
                                  updateToken(c.id, { hpCurrent: Math.max(0, (c.hpCurrent || 0) - 1) })
                                }
                                className="px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/40 text-rose-300 font-mono"
                              >
                                -1
                              </button>
                              <button
                                onClick={() =>
                                  updateToken(c.id, {
                                    hpCurrent: Math.min(c.hpMax || 999, (c.hpCurrent || 0) + 1)
                                  })
                                }
                                className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-mono"
                              >
                                +1
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {isDmModeActive && (
              <form
                onSubmit={handleAddEnemyToken}
                className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3.5 space-y-3 shadow-2xl"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                  <Skull className="w-4 h-4" /> Добавить Существо / Врага
                </h3>

                <div ref={bestiaryDropdownRef} className="relative">
                  {(() => {
                    const selectedMonster = bestiaryEntries.find((m) => m.id === selectedBestiaryId);
                    const hasEntries = bestiaryEntries.length > 0;
                    return (
                      <>
                        <button
                          type="button"
                          onClick={() => hasEntries && setBestiaryDropdownOpen((prev) => !prev)}
                          disabled={!hasEntries}
                          className={`w-full px-3 py-2 rounded-xl bg-slate-950/90 border text-left flex items-center justify-between gap-2 transition-all ${
                            hasEntries
                              ? 'hover:bg-slate-900 border-slate-800 hover:border-amber-500/50 cursor-pointer'
                              : 'border-slate-800/60 opacity-60 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-700/80 overflow-hidden flex items-center justify-center shrink-0">
                              {selectedMonster?.avatar ? (
                                <img
                                  src={selectedMonster.avatar}
                                  alt=""
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-amber-300 truncate">
                                {selectedMonster
                                  ? selectedMonster.name
                                  : hasEntries
                                  ? 'Выбрать из Бестиария кампании'
                                  : 'Бестиарий кампании пуст'}
                              </div>
                              <div className="text-[10px] text-slate-400 truncate">
                                {selectedMonster
                                  ? `КД ${selectedMonster.ac ?? 12} • ХП ${selectedMonster.hp ?? 10}${
                                      selectedMonster.cr ? ` • ПО ${selectedMonster.cr}` : ''
                                    }`
                                  : hasEntries
                                  ? `Доступно шаблонов: ${bestiaryEntries.length}`
                                  : 'Добавьте существ во вкладке «Бестиарий»'}
                              </div>
                            </div>
                          </div>
                          {hasEntries && (
                            <svg
                              className={`w-4 h-4 text-amber-400 shrink-0 transition-transform duration-200 ${
                                bestiaryDropdownOpen ? 'rotate-180' : ''
                              }`}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="6 9 12 15 18 9" />
                            </svg>
                          )}
                        </button>

                        {bestiaryDropdownOpen && hasEntries && (
                          <div className="absolute left-0 right-0 mt-1.5 max-h-56 overflow-y-auto bg-slate-900/95 backdrop-blur-xl border border-amber-500/40 rounded-2xl p-1.5 shadow-2xl z-30 space-y-1">
                            {selectedBestiaryId && (
                              <button
                                type="button"
                                onClick={() => {
                                  handleSelectFromBestiary('');
                                  setBestiaryDropdownOpen(false);
                                }}
                                className="w-full px-2.5 py-1.5 rounded-xl text-left text-[11px] font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors"
                              >
                                Сбросить выбор шаблона
                              </button>
                            )}
                            {bestiaryEntries.map((m) => {
                              const isSelected = m.id === selectedBestiaryId;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    handleSelectFromBestiary(m.id);
                                    setBestiaryDropdownOpen(false);
                                  }}
                                  className={`w-full px-2.5 py-2 rounded-xl text-left flex items-center justify-between gap-2 transition-all ${
                                    isSelected
                                      ? 'bg-amber-500/20 border border-amber-400/50 text-amber-200 shadow-sm'
                                      : 'hover:bg-slate-800/85 border border-transparent text-slate-200'
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <div className="w-7 h-7 rounded-lg bg-slate-950 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                                      {m.avatar ? (
                                        <img
                                          src={m.avatar}
                                          alt=""
                                          className="w-full h-full object-cover"
                                        />
                                      ) : (
                                        <Skull className="w-3.5 h-3.5 text-rose-400/80" />
                                      )}
                                    </div>
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold truncate">{m.name}</div>
                                      <div className="text-[10px] text-slate-400 truncate">
                                        КД <span className="text-sky-300 font-mono">{m.ac ?? 12}</span> • ХП{' '}
                                        <span className="text-rose-300 font-mono">{m.hp ?? 10}</span>
                                        {m.cr ? ` • ПО ${m.cr}` : ''}
                                      </div>
                                    </div>
                                  </div>
                                  {isSelected && <Check className="w-4 h-4 text-amber-300 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>

                <div className="flex items-center gap-2">
                  <label
                    className="relative group w-9 h-9 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-slate-700 hover:border-amber-500/60 overflow-hidden flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    title="Нажмите, чтобы загрузить свою картинку для токена врага"
                  >
                    {enemyForm.avatar ? (
                      <img src={enemyForm.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Skull className="w-4 h-4 text-rose-400/70 group-hover:text-amber-300 transition-colors" />
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Upload className="w-3.5 h-3.5 text-amber-300" />
                    </div>
                    <input type="file" accept="image/*" onChange={handleEnemyAvatarUpload} className="hidden" />
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Имя врага"
                    value={enemyForm.name}
                    onChange={(e) => setEnemyForm({ ...enemyForm, name: e.target.value })}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800 text-xs"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">ХП</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={enemyForm.hp}
                      onChange={(e) =>
                        setEnemyForm({ ...enemyForm, hp: parseInt(e.target.value.replace(/\D/g, '') || '0', 10) })
                      }
                      className="w-full px-2 py-1 rounded-lg bg-slate-950/90 border border-slate-800 font-mono text-center"
                    />
                  </div>
                  <div>
                    <span className="text-slate-500 block">КД</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={enemyForm.ac}
                      onChange={(e) =>
                        setEnemyForm({ ...enemyForm, ac: parseInt(e.target.value.replace(/\D/g, '') || '0', 10) })
                      }
                      className="w-full px-2 py-1 rounded-lg bg-slate-950/90 border border-slate-800 font-mono text-center"
                    />
                  </div>
                  <div>
                    <span className="text-slate-500 block">Иниц.</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={enemyForm.initiative}
                      onChange={(e) =>
                        setEnemyForm({
                          ...enemyForm,
                          initiative: parseInt(e.target.value.replace(/(?!^)-|[^0-9-]/g, '') || '0', 10)
                        })
                      }
                      className="w-full px-2 py-1 rounded-lg bg-slate-950/90 border border-slate-800 font-mono text-center"
                    />
                  </div>
                  <div>
                    <span className="text-slate-500 block">Клеток</span>
                    <select
                      value={enemyForm.size}
                      onChange={(e) => setEnemyForm({ ...enemyForm, size: Number(e.target.value) })}
                      className="w-full px-1.5 py-1 rounded-lg bg-slate-950/90 border border-slate-800 font-mono"
                    >
                      <option value={1}>1x1</option>
                      <option value={2}>2x2</option>
                      <option value={3}>3x3</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                >
                  + На карту
                </button>
              </form>
            )}

            <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3.5 space-y-2 shadow-2xl">
              <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" /> Лог стола и бросков
              </h3>
              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {roomLogs.length === 0 ? (
                  <p className="text-xs text-slate-500">Броски участников появятся здесь...</p>
                ) : (
                  [...roomLogs].reverse().map((log) => (
                    <div
                      key={log.id}
                      className="p-2 rounded-xl bg-slate-950/90 border border-slate-800/80 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-300 truncate">{log.roller}</span>
                        {log.total !== null && (
                          <span
                            className={`font-mono font-extrabold ${
                              log.isCrit
                                ? 'text-emerald-400'
                                : log.isFumble
                                ? 'text-rose-400'
                                : 'text-amber-400'
                            }`}
                          >
                            {log.total}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">{log.label}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {isDmModeActive && (
          <div className="max-w-7xl mx-auto px-3 sm:px-6">
            <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                  <Settings className="w-4 h-4" /> Настройки Карты и Тактической Сетки (Мастер)
                </h3>
                <button
                  type="button"
                  onClick={() => updateRoomSettings({ gridEnabled: !roomData.gridEnabled })}
                  className={`px-3 py-1 rounded-xl text-xs font-semibold border ${
                    roomData.gridEnabled
                      ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Сетка: {roomData.gridEnabled ? 'Показана' : 'Скрыта'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                <input
                  type="text"
                  placeholder="Название карты (Таверна, Лес...)"
                  value={newMapTitle}
                  onChange={(e) => setNewMapTitle(e.target.value)}
                  className="sm:col-span-3 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
                />
                <input
                  type="text"
                  placeholder="URL изображения карты (https://...)"
                  value={mapUrlInput}
                  onChange={(e) => setMapUrlInput(e.target.value)}
                  className="sm:col-span-5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
                />
                <div className="sm:col-span-4 flex items-center gap-2">
                  <label className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-amber-300 flex items-center justify-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Загрузить файл
                    <input type="file" accept="image/*" onChange={handleMapFileUpload} className="hidden" />
                  </label>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!mapUrlInput.trim()) return;
                      await saveMapToLibrary(mapUrlInput, newMapTitle);
                      setMapUrlInput('');
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shrink-0"
                  >
                    + Добавить карту
                  </button>
                </div>
              </div>

              {(roomData.maps || []).length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" /> Сохранённые карты лобби ({(roomData.maps || []).length})
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Нажмите на карту, чтобы переключить её для всех
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(roomData.maps || []).map((m, idx) => {
                      const isActive =
                        roomData.activeMapId
                          ? roomData.activeMapId === m.id
                          : roomData.mapImage === m.image;
                      return (
                        <div
                          key={m.id || idx}
                          className={`group flex items-center gap-1.5 rounded-xl border px-2 py-1.5 transition-all ${
                            isActive
                              ? 'bg-amber-500/20 border-amber-500 text-amber-200 shadow-sm'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectSavedMap(m)}
                            className="flex items-center gap-2 text-left"
                          >
                            {m.image ? (
                              <img
                                src={m.image}
                                alt={m.title}
                                className="w-8 h-8 rounded-lg object-cover border border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                                <ImageIcon className="w-4 h-4 text-slate-500" />
                              </div>
                            )}
                            <div className="max-w-[140px]">
                              <div className="text-xs font-bold truncate">{m.title}</div>
                              <div className="text-[10px] opacity-75">
                                {isActive ? 'Активна на столе' : 'Нажмите для смены'}
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSavedMap(m.id)}
                            className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-900"
                            title="Удалить карту из набора"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-800">
                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Размер клетки</span>
                    <span className="font-mono font-bold text-amber-400 bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 px-2 py-0.5 rounded-md">
                      {Number(roomData.gridSize) || 50} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={160}
                    step={1}
                    value={Number(roomData.gridSize) || 50}
                    onChange={(e) => updateRoomSettings({ gridSize: parseInt(e.target.value, 10) })}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-600">
                    <span>20px</span>
                    <span>160px</span>
                  </div>
                </div>

                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Сдвиг сетки X</span>
                    <span className="font-mono font-bold text-amber-400 bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 px-2 py-0.5 rounded-md">
                      {Number(roomData.gridOffsetX) || 0} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-150}
                    max={150}
                    step={1}
                    value={Number(roomData.gridOffsetX) || 0}
                    onChange={(e) => updateRoomSettings({ gridOffsetX: parseInt(e.target.value, 10) })}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-600">
                    <span>-150px</span>
                    <button
                      type="button"
                      onClick={() => updateRoomSettings({ gridOffsetX: 0 })}
                      className="text-slate-500 hover:text-amber-400 transition-colors"
                    >
                      0
                    </button>
                    <span>+150px</span>
                  </div>
                </div>

                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Сдвиг сетки Y</span>
                    <span className="font-mono font-bold text-amber-400 bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 px-2 py-0.5 rounded-md">
                      {Number(roomData.gridOffsetY) || 0} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-150}
                    max={150}
                    step={1}
                    value={Number(roomData.gridOffsetY) || 0}
                    onChange={(e) => updateRoomSettings({ gridOffsetY: parseInt(e.target.value, 10) })}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-600">
                    <span>-150px</span>
                    <button
                      type="button"
                      onClick={() => updateRoomSettings({ gridOffsetY: 0 })}
                      className="text-slate-500 hover:text-amber-400 transition-colors"
                    >
                      0
                    </button>
                    <span>+150px</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-800">
                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Цвет сетки</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {[
                      { label: 'Золотой', hex: '#f59e0b' },
                      { label: 'Белый', hex: '#f8fafc' },
                      { label: 'Чёрный', hex: '#020617' },
                      { label: 'Небесный', hex: '#38bdf8' },
                      { label: 'Изумрудный', hex: '#10b981' },
                      { label: 'Алый', hex: '#ef4444' },
                      { label: 'Фиолетовый', hex: '#a855f7' }
                    ].map((presetColor) => {
                      const active = (roomData.gridColor || '#f59e0b').toLowerCase() === presetColor.hex;
                      return (
                        <button
                          key={presetColor.hex}
                          type="button"
                          title={presetColor.label}
                          onClick={() => updateRoomSettings({ gridColor: presetColor.hex })}
                          style={{ backgroundColor: presetColor.hex }}
                          className={`w-6 h-6 rounded-full border transition-transform ${
                            active
                              ? 'border-white scale-115 ring-2 ring-amber-400/70'
                              : 'border-slate-600 hover:scale-110'
                          }`}
                        />
                      );
                    })}
                    <label
                      title="Выбрать произвольный цвет сетки"
                      className="ml-auto px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>RGB</span>
                      <input
                        type="color"
                        value={roomData.gridColor || '#f59e0b'}
                        onChange={(e) => updateRoomSettings({ gridColor: e.target.value })}
                        className="w-6 h-6 rounded-full bg-transparent border-0 p-0 appearance-none [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border [&::-webkit-color-swatch]:border-white/40 [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border [&::-moz-color-swatch]:border-white/40"
                      />
                    </label>
                  </div>
                </div>

                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Прозрачность сетки</span>
                    <span className="font-mono font-bold text-amber-400 bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 px-2 py-0.5 rounded-md">
                      {Math.round((roomData.gridOpacity ?? 0.35) * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    value={Math.round((roomData.gridOpacity ?? 0.35) * 100)}
                    onChange={(e) =>
                      updateRoomSettings({
                        gridOpacity: parseInt(e.target.value, 10) / 100
                      })
                    }
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-600">
                    <span>5% (еле заметна)</span>
                    <button
                      type="button"
                      onClick={() => updateRoomSettings({ gridOpacity: 0.35 })}
                      className="text-slate-500 hover:text-amber-400 transition-colors"
                    >
                      35%
                    </button>
                    <span>100%</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                    <CloudRain className="w-3.5 h-3.5" /> Погода и GPU-эффекты атмосферы (Видно всем игрокам)
                  </span>
                  <span className="text-[10px] text-slate-500">
                    WebGL шейдер в реальном времени
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                  <div className="md:col-span-8 flex flex-wrap gap-1.5">
                    {WEATHER_PRESETS.map((preset) => {
                      const active = (roomData.weatherType || 'none') === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => updateRoomSettings({ weatherType: preset.id })}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                            active
                              ? 'bg-sky-500 border-sky-400 text-slate-950 font-bold shadow-sm'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="md:col-span-4 bg-slate-950/90 border border-slate-800 rounded-xl p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-medium">Интенсивность</span>
                      <span className="font-mono font-bold text-sky-400">
                        {Math.round((roomData.weatherIntensity ?? 0.65) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      step={5}
                      value={Math.round((roomData.weatherIntensity ?? 0.65) * 100)}
                      onChange={(e) =>
                        updateRoomSettings({
                          weatherIntensity: parseInt(e.target.value, 10) / 100
                        })
                      }
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// ВКЛАДКА 4: БЕСТИАРИЙ КАМПАНИИ
// ============================================================================
function BestiaryTab({
  user,
  profile,
  campaignCode,
  bestiaryEntries,
  onRoll,
  showToast
}) {
  const isDM = profile.role === 'dm';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonsterId, setSelectedMonsterId] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newAction, setNewAction] = useState({
    name: '',
    bonus: '+4',
    damage: '1d6+2',
    desc: ''
  });

  const [form, setForm] = useState({
    name: '',
    creatureType: 'Гуманоид',
    size: 'Средний',
    cr: '1/4',
    ac: 12,
    hp: 11,
    hpFormula: '',
    speed: '30 фт.',
    avatar: '',
    stats: { str: 10, dex: 12, con: 10, int: 10, wis: 10, cha: 10 },
    skills: '',
    resistances: '',
    senses: '',
    languages: 'Общий',
    traits: '',
    actions: [{ id: 'act_1', name: 'Атака оружием', bonus: '+4', damage: '1d6+2', desc: '' }]
  });

  const filteredMonsters = bestiaryEntries.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.name?.toLowerCase().includes(q) ||
      (m.creatureType || m.type || '')?.toLowerCase().includes(q) ||
      String(m.cr || '').toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (filteredMonsters.length === 0) {
      setSelectedMonsterId('');
      return;
    }
    if (!selectedMonsterId || !filteredMonsters.some((m) => m.id === selectedMonsterId)) {
      setSelectedMonsterId(filteredMonsters[0].id);
    }
  }, [filteredMonsters, selectedMonsterId]);

  const selectedMonster =
    filteredMonsters.find((m) => m.id === selectedMonsterId) ||
    bestiaryEntries.find((m) => m.id === selectedMonsterId) ||
    null;

  const openCreateForm = () => {
    setEditingId(null);
    setNewAction({ name: '', bonus: '+4', damage: '1d6+2', desc: '' });
    setForm({
      name: '',
      creatureType: 'Гуманоид',
      size: 'Средний',
      cr: '1/4',
      ac: 12,
      hp: 11,
      hpFormula: '',
      speed: '30 фт.',
      avatar: '',
      stats: { str: 10, dex: 12, con: 10, int: 10, wis: 10, cha: 10 },
      skills: '',
      resistances: '',
      senses: '',
      languages: 'Общий',
      traits: '',
      actions: [{ id: 'act_1', name: 'Атака оружием', bonus: '+4', damage: '1d6+2', desc: '' }]
    });
    setIsEditing(true);
  };

  const openEditForm = (m) => {
    setEditingId(m.id);
    setNewAction({ name: '', bonus: '+4', damage: '1d6+2', desc: '' });
    setForm({
      name: m.name || '',
      creatureType: m.creatureType || m.type || 'Гуманоид',
      size: m.size || 'Средний',
      cr: m.cr || '1',
      ac: m.ac ?? 12,
      hp: m.hp ?? 15,
      hpFormula: m.hpFormula || '',
      speed: m.speed || '30 фт.',
      avatar: m.avatar || '',
      stats: m.stats || { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      skills: m.skills || '',
      resistances: m.resistances || '',
      senses: m.senses || '',
      languages: m.languages || '',
      traits: m.traits || '',
      actions: Array.isArray(m.actions) ? m.actions : []
    });
    setIsEditing(true);
  };

  const handleAddActionToForm = () => {
    if (!newAction.name.trim()) return;
    const created = {
      id: 'act_' + Date.now().toString(),
      name: newAction.name.trim(),
      bonus: newAction.bonus.trim() || '+0',
      damage: newAction.damage.trim() || '1d6',
      desc: newAction.desc.trim()
    };
    setForm((prev) => ({
      ...prev,
      actions: [...(prev.actions || []), created]
    }));
    setNewAction({ name: '', bonus: '+4', damage: '1d6+2', desc: '' });
  };

  const handleMonsterAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 360, 0.82);
      setForm((prev) => ({ ...prev, avatar: dataUrl }));
      showToast('Портрет существа загружен!');
    } catch {
      showToast('Не удалось обработать изображение.');
    }
  };

  const handleSaveMonster = async (e) => {
    e.preventDefault();
    if (!user || !form.name.trim()) return;
    const colRef = collection(db, 'artifacts', appId, 'public', 'data', `bestiary_${campaignCode}`);
    const payload = {
      ...form,
      ac: Number(form.ac) || 10,
      hp: Number(form.hp) || 1
    };
    if (editingId) {
      await updateDoc(doc(colRef, editingId), { ...payload, updatedAt: Date.now() });
      setSelectedMonsterId(editingId);
      showToast('Карточка существа обновлена');
    } else {
      const created = await addDoc(colRef, { ...payload, createdAt: Date.now() });
      setSelectedMonsterId(created.id);
      showToast('Существо добавлено в бестиарий!');
    }
    setIsEditing(false);
    setEditingId(null);
  };

  const handleDeleteMonster = async (id) => {
    if (!user) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `bestiary_${campaignCode}`, id));
    if (selectedMonsterId === id) setSelectedMonsterId('');
    showToast('Существо удалено из бестиария');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <Skull className="w-5 h-5 text-rose-400" /> Бестиарий
            </h2>
          </div>

          <button
            onClick={openCreateForm}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all"
          >
            <Plus className="w-4 h-4" /> Добавить
          </button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Поиск..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="space-y-1.5 max-h-[600px] overflow-y-auto pr-1">
          {filteredMonsters.length === 0 ? (
            <div className="text-center py-10 px-3 border border-dashed border-slate-800 rounded-xl space-y-1.5">
              <p className="text-xs font-semibold text-slate-400">Список существ пуст</p>
              <p className="text-[11px] text-slate-500">
                Нажмите кнопку «Добавить» выше, чтобы создать монстра или противника.
              </p>
            </div>
          ) : (
            filteredMonsters.map((m) => {
              const isSelected = !isEditing && m.id === selectedMonsterId;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setIsEditing(false);
                    setSelectedMonsterId(m.id);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-all ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500 text-amber-100 shadow-sm'
                      : 'bg-slate-950/90 border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
                    {m.avatar ? (
                      <img src={m.avatar} alt={m.name} className="w-full h-full object-cover" />
                    ) : (
                      <Skull className="w-5 h-5 text-rose-400/70" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm truncate">{m.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {m.size} {m.creatureType} • ПО {m.cr || '1/4'}
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px] shrink-0">
                    <div className="text-sky-400 font-bold">КД {m.ac}</div>
                    <div className="text-rose-400">HP {m.hp}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="lg:col-span-8">
        {isEditing ? (
          <form
            onSubmit={handleSaveMonster}
            className="bg-slate-900 border border-amber-500/40 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-amber-400">
                {editingId ? 'Редактировать существо' : 'Новое существо в Бестиарии'}
              </h3>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="relative group shrink-0">
                <div className="w-28 h-28 rounded-2xl bg-slate-950 border-2 border-rose-500/50 overflow-hidden flex items-center justify-center">
                  {form.avatar ? (
                    <img src={form.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Skull className="w-10 h-10 text-rose-500/40" />
                  )}
                </div>
                <label className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex flex-col items-center justify-center cursor-pointer text-xs font-bold text-amber-300">
                  <Upload className="w-4 h-4 mb-1" />
                  <span>Загрузить</span>
                  <input type="file" accept="image/*" onChange={handleMonsterAvatarUpload} className="hidden" />
                </label>
              </div>

              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                <div className="sm:col-span-2">
                  <label className="text-[11px] text-slate-400 block mb-1">Название существа</label>
                  <input
                    type="text"
                    required
                    placeholder="Напр. Совомедведь или Древний Красный Дракон"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-amber-300 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Опасность (ПО / CR)</label>
                  <input
                    type="text"
                    placeholder="1/4, 2, 10..."
                    value={form.cr}
                    onChange={(e) => setForm({ ...form, cr: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Размер (влияет на токен)</label>
                  <select
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                  >
                    <option value="Крошечный">Крошечный (1×1)</option>
                    <option value="Маленький">Маленький (1×1)</option>
                    <option value="Средний">Средний (1×1)</option>
                    <option value="Большой">Большой (2×2)</option>
                    <option value="Огромный">Огромный (3×3)</option>
                    <option value="Громадный">Громадный (3×3)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Тип существа</label>
                  <input
                    type="text"
                    placeholder="Зверь, Нежить, Дракон..."
                    value={form.creatureType}
                    onChange={(e) => setForm({ ...form, creatureType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">URL картинки (необяз.)</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={form.avatar?.startsWith('data:') ? '' : form.avatar}
                    onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Класс Доспеха (КД)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.ac}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setForm({ ...form, ac: e.target.value.replace(/\D/g, '') })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-sky-300 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Хиты (HP)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={form.hp}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setForm({ ...form, hp: e.target.value.replace(/\D/g, '') })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-rose-300 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Кости хитов</label>
                <input
                  type="text"
                  placeholder="7d10+21"
                  value={form.hpFormula}
                  onChange={(e) => setForm({ ...form, hpFormula: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Скорость</label>
                <input
                  type="text"
                  placeholder="40 фт., полет 60 фт."
                  value={form.speed}
                  onChange={(e) => setForm({ ...form, speed: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {ABILITIES.map((ab) => {
                const val = form.stats?.[ab.key] ?? 10;
                return (
                  <div key={ab.key} className="bg-slate-950 border border-slate-800 rounded-xl p-2 text-center">
                    <span className="text-[10px] font-bold text-slate-400 block">{ab.short}</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={val}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, '');
                        setForm({
                          ...form,
                          stats: {
                            ...form.stats,
                            [ab.key]: raw === '' ? '' : Math.max(1, Math.min(30, parseInt(raw, 10)))
                          }
                        });
                      }}
                      onBlur={() => {
                        if (form.stats?.[ab.key] === '') {
                          setForm({ ...form, stats: { ...form.stats, [ab.key]: 10 } });
                        }
                      }}
                      className="w-full mt-1 py-1 rounded bg-slate-900 border border-slate-700 text-center font-mono text-sm font-bold text-amber-300 focus:outline-none focus:border-amber-500"
                    />
                    <span className="text-[10px] font-mono text-slate-500 mt-0.5 block">
                      ({formatMod(getModifier(val))})
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Спасброски и Навыки</label>
                <input
                  type="text"
                  placeholder="Лов +5, Скрытность +6, Внимательность +4"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Сопротивления и Иммунитеты</label>
                <input
                  type="text"
                  placeholder="Устойчивость к огню; иммунитет к яду"
                  value={form.resistances}
                  onChange={(e) => setForm({ ...form, resistances: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Чувства</label>
                <input
                  type="text"
                  placeholder="Тёмное зрение 60 фт."
                  value={form.senses}
                  onChange={(e) => setForm({ ...form, senses: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Языки</label>
                <input
                  type="text"
                  placeholder="Общий, Драконий"
                  value={form.languages}
                  onChange={(e) => setForm({ ...form, languages: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Особые умения и пассивные черты</label>
              <textarea
                rows={3}
                placeholder="Опишите пассивные способности, регенерацию, сопротивление магии..."
                value={form.traits}
                onChange={(e) => setForm({ ...form, traits: e.target.value })}
                className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-2.5 bg-slate-950/70 border border-slate-800 rounded-xl p-3.5">
              <span className="text-xs font-bold text-rose-400 block">Действия и Атаки существа</span>

              {(form.actions || []).map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-2 bg-slate-900/5 backdrop-blur-xl border border-amber-200/35 rounded-lg px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-200">{act.name}</span>{' '}
                    <span className="font-mono text-amber-400">({act.bonus})</span> —{' '}
                    <span className="font-mono text-rose-300">{act.damage}</span>
                    {act.desc && <p className="text-[11px] text-slate-400 mt-0.5">{act.desc}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, actions: form.actions.filter((a) => a.id !== act.id) })
                    }
                    className="text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Название (Укус, Когти)"
                  value={newAction.name}
                  onChange={(e) => setNewAction({ ...newAction, name: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs"
                />
                <input
                  type="text"
                  placeholder="Попадание (+5)"
                  value={newAction.bonus}
                  onChange={(e) => setNewAction({ ...newAction, bonus: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-center"
                />
                <input
                  type="text"
                  placeholder="Урон (2d6+3)"
                  value={newAction.damage}
                  onChange={(e) => setNewAction({ ...newAction, damage: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-center"
                />
                <button
                  type="button"
                  onClick={handleAddActionToForm}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs"
                >
                  + Действие
                </button>
              </div>
              <input
                type="text"
                placeholder="Описание эффекта атаки (например: цель должна пройти спасбросок Силы Сл 13...)"
                value={newAction.desc}
                onChange={(e) => setNewAction({ ...newAction, desc: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Сохранить существо
              </button>
            </div>
          </form>
        ) : selectedMonster ? (
          <div className="bg-slate-900 border border-rose-500/30 rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xl">
            <div className="flex flex-col sm:flex-row gap-5 items-start justify-between border-b border-slate-800 pb-5">
              <div className="flex items-start gap-4">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-slate-950 border-2 border-rose-500/50 overflow-hidden flex items-center justify-center shrink-0 shadow-lg">
                  {selectedMonster.avatar ? (
                    <img
                      src={selectedMonster.avatar}
                      alt={selectedMonster.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Skull className="w-12 h-12 text-rose-500/40" />
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-amber-300">
                      {selectedMonster.name}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-300 font-mono text-xs font-bold">
                      ПО {selectedMonster.cr || '1/4'}
                    </span>
                  </div>
                  <p className="text-xs italic text-slate-400 mt-1">
                    {selectedMonster.size} {selectedMonster.creatureType}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 mt-3 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-sky-300 font-mono font-bold">
                      КД: {selectedMonster.ac}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-rose-300 font-mono font-bold">
                      Хиты: {selectedMonster.hp}{' '}
                      {selectedMonster.hpFormula && `(${selectedMonster.hpFormula})`}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300">
                      Скорость: {selectedMonster.speed}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-start">
                <button
                  onClick={() => openEditForm(selectedMonster)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Изменить
                </button>
                <button
                  onClick={() => handleDeleteMonster(selectedMonster.id)}
                  className="p-2 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30"
                  title="Удалить существо"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {ABILITIES.map((ab) => {
                const score = selectedMonster.stats?.[ab.key] ?? 10;
                const mod = getModifier(score);
                return (
                  <button
                    key={ab.key}
                    onClick={() =>
                      onRoll(`${selectedMonster.name} — ${ab.label}`, `1d20${formatMod(mod)}`)
                    }
                    className="bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-amber-500/50 rounded-xl p-2.5 text-center transition-all"
                    title={`Бросить проверку: ${ab.label}`}
                  >
                    <span className="text-[10px] font-bold text-slate-400 block">{ab.short}</span>
                    <span className="text-lg font-extrabold text-amber-400 font-mono block my-0.5">
                      {formatMod(mod)}
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">{score}</span>
                  </button>
                );
              })}
            </div>

            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-1.5 text-xs text-slate-300">
              {selectedMonster.skills && (
                <div>
                  <span className="font-bold text-amber-400">Навыки и спасброски:</span>{' '}
                  {selectedMonster.skills}
                </div>
              )}
              {selectedMonster.resistances && (
                <div>
                  <span className="font-bold text-amber-400">Сопротивления / Иммунитеты:</span>{' '}
                  {selectedMonster.resistances}
                </div>
              )}
              {selectedMonster.senses && (
                <div>
                  <span className="font-bold text-amber-400">Чувства:</span> {selectedMonster.senses}
                </div>
              )}
              {selectedMonster.languages && (
                <div>
                  <span className="font-bold text-amber-400">Языки:</span> {selectedMonster.languages}
                </div>
              )}
            </div>

            {selectedMonster.traits && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 border-b border-slate-800 pb-1">
                  Особенности и Умения
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  {selectedMonster.traits}
                </p>
              </div>
            )}

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 border-b border-slate-800 pb-1">
                Действия
              </h4>
              {(selectedMonster.actions || []).length === 0 ? (
                <p className="text-xs text-slate-500">Действия не указаны.</p>
              ) : (
                <div className="space-y-2">
                  {selectedMonster.actions.map((act) => (
                    <div
                      key={act.id}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <div className="text-sm font-bold text-slate-100">{act.name}</div>
                        {act.desc && <p className="text-xs text-slate-400">{act.desc}</p>}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {act.bonus && (
                          <button
                            onClick={() =>
                              onRoll(`${selectedMonster.name}: ${act.name} (Попадание)`, `1d20${act.bonus}`)
                            }
                            className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold hover:bg-amber-500 hover:text-slate-950 transition-colors"
                          >
                            Попадание {act.bonus}
                          </button>
                        )}
                        {act.damage && (
                          <button
                            onClick={() =>
                              onRoll(`${selectedMonster.name}: ${act.name} (Урон)`, act.damage)
                            }
                            className="px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 font-mono text-xs font-bold hover:bg-rose-500 hover:text-white transition-colors"
                          >
                            Урон {act.damage}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-2xl p-16 text-center space-y-2">
            <Skull className="w-12 h-12 text-slate-700 mx-auto" />
            <p className="text-sm font-semibold text-slate-400">Выберите существо из списка слева</p>
            <p className="text-xs text-slate-500">
              Или нажмите «Добавить», чтобы занести нового монстра, босса или NPC в Бестиарий кампании.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}