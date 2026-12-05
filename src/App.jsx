import React, { useState, useEffect, useRef } from 'react';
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
  Sword, Shield, Scroll, Users, Dices,
  Plus, Trash2, Edit3, Eye, EyeOff, Search, Compass,
  Crown, User, Heart, Zap, Sparkles, Navigation,
  Grid, Move, Ruler, SkipForward, Check, X,
  Copy, Upload, Settings, MessageSquare,
  BookOpen, Skull, ZoomIn, ZoomOut, RotateCcw, Backpack, Award,
  Wand2, Flame, Pencil, Circle, Triangle, Square, Minus,
  LogOut, DoorOpen, Moon, Image as ImageIcon, Mail, Lock, KeyRound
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
  { key: 'investigation', label: 'Расследование', ability: 'int' },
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

const AOE_COLORS = [
  { name: 'Огненный оранжевый', hex: '#f97316' },
  { name: 'Ледяной голубой', hex: '#38bdf8' },
  { name: 'Ядовитый зелёный', hex: '#22c55e' },
  { name: 'Некротический фиолетовый', hex: '#a855f7' },
  { name: 'Золотой свет', hex: '#eab308' },
  { name: 'Кроваво-красный', hex: '#ef4444' },
  { name: 'Белый', hex: '#f8fafc' }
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
  attacks: [
    { id: '1', name: 'Длинный меч', bonus: '+5', damage: '1d8+3', type: 'Рубящий' },
    { id: '2', name: 'Длинный лук', bonus: '+4', damage: '1d8+2', type: 'Колющий' }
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
  equipment: 'Кольчуга, щит, длинный меч, длинный лук, 20 стрел, набор путешественника.',
  features: 'Боевой стиль: Оборона (+1 к КД в доспехах).\nВторое дыхание: бонусным действием восстановить 1к10 + уровень хитов.',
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

// Парсер и бросок формулы кубиков (напр. "1d20+5", "2d6+3", "1d8-1")
const rollDiceFormula = (formulaStr) => {
  const clean = String(formulaStr).replace(/\s+/g, '').toLowerCase();
  const match = clean.match(/^(\d+)?d(\d+)([+-]\d+)?$/);
  if (!match) return null;
  const count = Math.min(50, Math.max(1, parseInt(match[1] || '1', 10)));
  const sides = Math.min(1000, Math.max(2, parseInt(match[2], 10)));
  const modifier = parseInt(match[3] || '0', 10);

  const rolls = [];
  let sum = 0;
  for (let i = 0; i < count; i++) {
    const r = Math.floor(Math.random() * sides) + 1;
    rolls.push(r);
    sum += r;
  }
  return {
    formula: `${count}d${sides}${modifier !== 0 ? formatMod(modifier) : ''}`,
    count,
    sides,
    rolls,
    modifier,
    total: sum + modifier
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

  const effectiveUid = virtualAccountId || user?.uid || '';

  const [activeTab, setActiveTab] = useState('character');
  const [characters, setCharacters] = useState([]);
  const [activeChar, setActiveChar] = useState(null);
  const [saveStatus, setSaveStatus] = useState('saved');

  const [campaignCode, setCampaignCode] = useState('DEFAULT');
  const [campaignInput, setCampaignInput] = useState('DEFAULT');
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
  const [customFormula, setCustomFormula] = useState('1d20');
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

  useEffect(() => {
    if (characters.length === 0) {
      setActiveChar(null);
      return;
    }
    const found = characters.find((c) => c.id === profile.activeCharId) || characters[0];
    setActiveChar(found);
  }, [characters, profile.activeCharId]);

  // 3. Подписка на Хронологию и Бестиарий кампании
  useEffect(() => {
    if (!user || !gateAuthenticated || !campaignCode) return;
    const loreCol = collection(db, 'artifacts', appId, 'public', 'data', `lore_${campaignCode}`);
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
  }, [user, gateAuthenticated, campaignCode]);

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
    if (!user || !effectiveUid || characters.length <= 1) {
      showToast('Нельзя удалить единственного персонажа.');
      return;
    }
    await deleteDoc(doc(db, 'artifacts', appId, 'users', effectiveUid, 'characters', charId));
    const remaining = characters.filter((c) => c.id !== charId);
    if (remaining.length > 0) {
      await updateProfile({ activeCharId: remaining[0].id });
    }
    showToast('Персонаж удален.');
  };

  const triggerRoll = async (label, formula, extraMeta = null) => {
    const res = formula ? rollDiceFormula(formula) : null;
    if (formula && !res) {
      showToast('Неверный формат броска (пример: 1d20+5)');
      return;
    }
    const rollerName =
      profile.role === 'dm' ? `${profile.displayName} (Мастер)` : activeChar?.name || profile.displayName;
    const entry = {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 5),
      roller: rollerName,
      label,
      formula: res ? res.formula : '',
      rolls: res ? res.rolls : [],
      modifier: res ? res.modifier : 0,
      total: res ? res.total : null,
      isCrit: res ? res.sides === 20 && res.count === 1 && res.rolls[0] === 20 : false,
      isFumble: res ? res.sides === 20 && res.count === 1 && res.rolls[0] === 1 : false,
      spellMeta: extraMeta || null,
      timestamp: Date.now()
    };

    if (res) {
      setLocalRolls((prev) => [entry, ...prev].slice(0, 25));
      setRollFeedOpen(true);
    } else if (extraMeta) {
      showToast(`✨ Сотворено: ${label}`);
    }

    if (user && roomCode) {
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
      <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-red-700 flex items-center justify-center animate-pulse shadow-lg shadow-amber-500/20 mb-3">
          <Dices className="w-6 h-6 text-slate-950 stroke-[2.5]" />
        </div>
        <p className="text-xs uppercase tracking-widest text-amber-400 font-bold">
          Открываем врата Arcane Table...
        </p>
      </div>
    );
  }

  if (!gateAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-hidden flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.14),_transparent_55%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.12),_transparent_50%)] pointer-events-none" />

        <div className="relative z-10 w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-amber-500/35 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-red-700 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/25">
              <Dices className="w-7 h-7 text-slate-950 stroke-[2.5]" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-wide text-amber-400">
              ARCANE TABLE
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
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
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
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
                className="p-4 rounded-2xl bg-slate-950 border border-sky-500/40 space-y-3"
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
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
                <input
                  type="text"
                  placeholder="Отображаемое имя (необязательно)"
                  value={googleFallbackForm.displayName}
                  onChange={(e) =>
                    setGoogleFallbackForm({ ...googleFallbackForm, displayName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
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
            <span className="bg-slate-900 px-3 text-[11px] uppercase tracking-wider text-slate-500 shrink-0">
              или по почте и паролю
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
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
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
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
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
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Электронная почта (Email)</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="adventurer@realm.com"
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Пароль (минимум 6 символов)</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all mt-1"
              >
                <KeyRound className="w-4 h-4" />
                <span>
                  {authLoading
                    ? 'Подождите...'
                    : authTab === 'register'
                    ? 'Зарегистрироваться и войти'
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
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500/30 selection:text-amber-200 flex flex-col">
      <style>{`
        input[type="number"]::-webkit-inner-spin-button,
        input[type="number"]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type="number"] {
          -moz-appearance: textfield;
          appearance: textfield;
        }
      `}</style>
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-amber-500/20 shadow-lg">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-red-700 flex items-center justify-center shadow-md shadow-amber-500/20">
              <Dices className="w-5 h-5 text-slate-950 stroke-[2.5]" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-base font-bold tracking-wide text-amber-400 leading-none">
                ARCANE TABLE
              </h1>
              <span className="text-[11px] text-slate-400 tracking-widest uppercase">
                D&D 5e VTT & Хроника
              </span>
            </div>
          </div>

          <nav className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('character')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'character'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>Персонаж</span>
            </button>

            <button
              onClick={() => setActiveTab('lore')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'lore'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Scroll className="w-4 h-4" />
              <span>Хронология</span>
            </button>

            <button
              onClick={() => setActiveTab('bestiary')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'bestiary'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Skull className="w-4 h-4" />
              <span>Бестиарий</span>
            </button>

            <button
              onClick={() => setActiveTab('vtt')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all relative ${
                activeTab === 'vtt'
                  ? 'bg-amber-500 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sword className="w-4 h-4" />
              <span>Бой</span>
              {roomCode && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-0.5" title="Активная сессия" />
              )}
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                updateProfile({ role: profile.role === 'dm' ? 'player' : 'dm' })
              }
              title="Нажмите, чтобы переключить режим Игрока и Мастера Подземелий"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                profile.role === 'dm'
                  ? 'bg-purple-950/70 border-purple-500/50 text-purple-300 shadow-sm shadow-purple-500/20'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-amber-500/40'
              }`}
            >
              {profile.role === 'dm' ? (
                <>
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">Мастер (DM)</span>
                </>
              ) : (
                <>
                  <User className="w-3.5 h-3.5 text-sky-400" />
                  <span className="hidden md:inline">Игрок</span>
                </>
              )}
            </button>

            <button
              onClick={() => setIsEditingProfile(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200"
            >
              <span className="max-w-[85px] truncate font-medium">{profile.displayName}</span>
              <Edit3 className="w-3 h-3 text-slate-400" />
            </button>

            <button
              onClick={() => setDiceDrawerOpen(!diceDrawerOpen)}
              className="p-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-400 transition-all"
              title="Бросить кубики"
            >
              <Dices className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 left-5 z-50 bg-slate-900/95 border border-amber-500/50 text-amber-200 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 text-sm">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {rollFeedOpen && localRolls.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 w-72 sm:w-80 bg-slate-900/95 backdrop-blur-md border border-amber-500/50 rounded-xl shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 bg-slate-950/90 border-b border-slate-800">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Dices className="w-3.5 h-3.5" /> Броски ({Math.min(3, localRolls.length)}/3)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setLocalRolls([])}
                className="text-[10px] text-slate-400 hover:text-amber-300 transition-colors"
                title="Очистить историю"
              >
                Очистить
              </button>
              <button
                onClick={() => setRollFeedOpen(false)}
                className="p-0.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title="Закрыть панель бросков"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-2 space-y-1.5 max-h-60 overflow-y-auto">
            {localRolls.slice(0, 3).map((r, index) => (
              <div
                key={r.id}
                className={`px-2.5 py-2 rounded-lg border transition-colors ${
                  r.isCrit
                    ? 'bg-emerald-950/75 border-emerald-500/60 text-emerald-100'
                    : r.isFumble
                    ? 'bg-rose-950/75 border-rose-500/60 text-rose-100'
                    : index === 0
                    ? 'bg-slate-800/90 border-amber-500/50 text-slate-100'
                    : 'bg-slate-950/90 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold truncate">{r.label}</span>
                  <span
                    className={`font-mono text-base font-extrabold shrink-0 ${
                      r.isCrit
                        ? 'text-emerald-400'
                        : r.isFumble
                        ? 'text-rose-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {r.total}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mt-0.5">
                  <span>
                    {r.formula} → [{r.rolls.join(', ')}] {r.modifier !== 0 && formatMod(r.modifier)}
                  </span>
                  {r.isCrit && <span className="text-emerald-400 font-sans font-bold">КРИТ!</span>}
                  {r.isFumble && <span className="text-rose-400 font-sans font-bold">ПРОВАЛ!</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {diceDrawerOpen && (
        <div className="fixed top-16 right-3 sm:right-6 z-40 w-80 bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
              <Dices className="w-4 h-4" /> Башня Кубиков
            </span>
            <button onClick={() => setDiceDrawerOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {['1d4', '1d6', '1d8', '1d10', '1d12', '1d20', '1d100', '2d6'].map((d) => (
              <button
                key={d}
                onClick={() => triggerRoll(`Бросок ${d}`, d)}
                className="py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 font-mono text-xs font-bold transition-colors"
              >
                {d}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerRoll(`Формула ${customFormula}`, customFormula);
            }}
            className="flex gap-1.5"
          >
            <input
              type="text"
              value={customFormula}
              onChange={(e) => setCustomFormula(e.target.value)}
              placeholder="Напр. 2d8+4"
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400"
            >
              Бросить
            </button>
          </form>

          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
            {localRolls.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">История бросков пуста</p>
            ) : (
              localRolls.map((r) => (
                <div
                  key={r.id}
                  className={`p-2 rounded-lg border text-xs ${
                    r.isCrit
                      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-200'
                      : r.isFumble
                      ? 'bg-rose-950/60 border-rose-500/50 text-rose-200'
                      : 'bg-slate-950/80 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex justify-between font-semibold">
                    <span>{r.label}</span>
                    <span className="font-mono text-sm text-amber-400">{r.total}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">
                    {r.formula} → [{r.rolls.join(', ')}] {r.modifier !== 0 && formatMod(r.modifier)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-6">
        {activeTab === 'character' && (
          <CharacterSheetTab
            characters={characters}
            activeChar={activeChar}
            onSelectChar={(id) => updateProfile({ activeCharId: id })}
            onCreateChar={handleCreateCharacter}
            onDeleteChar={handleDeleteCharacter}
            onUpdateChar={handleUpdateCharacter}
            saveStatus={saveStatus}
            onRoll={triggerRoll}
            showToast={showToast}
          />
        )}

        {activeTab === 'lore' && (
          <LoreChronicleTab
            user={effectiveUid ? { ...user, uid: effectiveUid } : user}
            profile={profile}
            campaignCode={campaignCode}
            campaignInput={campaignInput}
            setCampaignInput={setCampaignInput}
            onJoinCampaign={(code) => {
              const clean = code.trim().toUpperCase();
              if (!clean) return;
              setCampaignCode(clean);
              updateProfile({ lastCampaignCode: clean });
              showToast(`Подключено к хронике: ${clean}`);
            }}
            loreEntries={loreEntries}
            showToast={showToast}
          />
        )}

        {activeTab === 'bestiary' && (
          <BestiaryTab
            user={effectiveUid ? { ...user, uid: effectiveUid } : user}
            profile={profile}
            campaignCode={campaignCode}
            bestiaryEntries={bestiaryEntries}
            onRoll={triggerRoll}
            showToast={showToast}
          />
        )}

        {activeTab === 'vtt' && (
          <VttBattleTab
            user={effectiveUid ? { ...user, uid: effectiveUid } : user}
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

      {isEditingProfile && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-amber-500/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-amber-400">Профиль участника</h3>
              <button onClick={() => setIsEditingProfile(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            {profile.email && (
              <div className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{profile.email}</span>
              </div>
            )}
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Ваше имя (никнейм)</label>
                <input
                  type="text"
                  value={profile.displayName}
                  onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Роль по умолчанию</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setProfile({ ...profile, role: 'player' })}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      profile.role === 'player'
                        ? 'bg-sky-950/70 border-sky-500 text-sky-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <User className="w-4 h-4" /> Игрок
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfile({ ...profile, role: 'dm' })}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 ${
                      profile.role === 'dm'
                        ? 'bg-purple-950/70 border-purple-500 text-purple-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Crown className="w-4 h-4" /> Мастер (DM)
                  </button>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={handleSignOutAccount}
                className="px-3.5 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 font-semibold text-xs flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Выйти из аккаунта
              </button>

              <button
                onClick={() => {
                  updateProfile({ displayName: profile.displayName, role: profile.role });
                  setIsEditingProfile(false);
                  showToast('Профиль обновлен');
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400"
              >
                Сохранить
              </button>
            </div>
          </div>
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
  onSelectChar,
  onCreateChar,
  onDeleteChar,
  onUpdateChar,
  saveStatus,
  onRoll,
  showToast
}) {
  const [sheetSubTab, setSheetSubTab] = useState('main');
  const [newAttack, setNewAttack] = useState({ name: '', bonus: '+3', damage: '1d6+1', type: 'Колющий' });
  const [editingAttackId, setEditingAttackId] = useState(null);
  const [editingAttackData, setEditingAttackData] = useState({ name: '', bonus: '', damage: '', type: '' });
  const [showAddSpell, setShowAddSpell] = useState(false);
  const [spellLevelFilter, setSpellLevelFilter] = useState('all');
  const [newSpell, setNewSpell] = useState({
    name: '',
    level: 1,
    school: 'Воплощение',
    castingTime: '1 действие',
    range: '60 фт.',
    components: 'В, С',
    duration: 'Мгновенная',
    prepared: true,
    concentration: false,
    isAttack: false,
    damageDice: '',
    description: ''
  });

  if (!activeChar) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        Загрузка гримуара персонажа...
      </div>
    );
  }

  const profBonus = getProficiencyBonus(activeChar.level);
  const perceptionProfLevel = activeChar.skillProfs?.perception
    ? Number(activeChar.skillProfs.perception)
    : 0;
  const passivePerception =
    10 + getModifier(activeChar.stats?.wis) + perceptionProfLevel * profBonus;

  const handleStatChange = (statKey, val) => {
    if (val === '') {
      onUpdateChar({ stats: { ...activeChar.stats, [statKey]: '' } });
      return;
    }
    const parsed = parseInt(val, 10);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.max(1, Math.min(30, parsed));
    onUpdateChar({ stats: { ...activeChar.stats, [statKey]: clamped } });
  };

  const toggleSaveProf = (statKey) => {
    onUpdateChar({
      saveProfs: { ...activeChar.saveProfs, [statKey]: !activeChar.saveProfs?.[statKey] }
    });
  };

  const cycleSkillProf = (skillKey) => {
    const cur = activeChar.skillProfs?.[skillKey] ? Number(activeChar.skillProfs[skillKey]) : 0;
    const next = (cur + 1) % 3;
    onUpdateChar({
      skillProfs: { ...activeChar.skillProfs, [skillKey]: next }
    });
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 256, 0.78);
      onUpdateChar({ avatar: dataUrl });
    } catch {
      showToast?.('Не удалось загрузить портрет');
    }
  };

  const addAttack = (e) => {
    e.preventDefault();
    if (!newAttack.name.trim()) return;
    const list = [...(activeChar.attacks || []), { ...newAttack, id: Date.now().toString() }];
    onUpdateChar({ attacks: list });
    setNewAttack({ name: '', bonus: '+3', damage: '1d6+1', type: 'Колющий' });
  };

  const removeAttack = (id) => {
    if (editingAttackId === id) setEditingAttackId(null);
    onUpdateChar({ attacks: (activeChar.attacks || []).filter((a) => a.id !== id) });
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
    if (!editingAttackId || !editingAttackData.name.trim()) return;
    const updatedList = (activeChar.attacks || []).map((a) =>
      a.id === editingAttackId ? { ...a, ...editingAttackData } : a
    );
    onUpdateChar({ attacks: updatedList });
    setEditingAttackId(null);
    showToast?.('Атака обновлена');
  };

  const spellAbilityKey = activeChar.spellcastingAbility || 'none';
  const spellMod = spellAbilityKey !== 'none' ? getModifier(activeChar.stats?.[spellAbilityKey]) : 0;
  const spellSaveDC = 8 + profBonus + spellMod;
  const spellAttackBonus = profBonus + spellMod;
  const currentSlots = activeChar.spellSlots || DEFAULT_SPELL_SLOTS;
  const spellsList = activeChar.spells || [];

  const handleLongRest = () => {
    const restoredSlots = {};
    for (let lvl = 1; lvl <= 9; lvl++) {
      const slot = currentSlots[lvl] || { max: 0, used: 0 };
      restoredSlots[lvl] = { max: slot.max || 0, used: 0 };
    }
    onUpdateChar({
      hpCurrent: activeChar.hpMax,
      hpTemp: 0,
      deathSaves: { successes: 0, failures: 0 },
      spellSlots: restoredSlots
    });
    showToast?.('🌙 Долгий отдых завершен: хиты и все ячейки заклинаний восстановлены!');
  };

  const handleSlotMaxChange = (lvl, maxVal) => {
    const prev = currentSlots[lvl] || { max: 0, used: 0 };
    if (maxVal === '') {
      onUpdateChar({
        spellSlots: {
          ...currentSlots,
          [lvl]: { max: '', used: prev.used || 0 }
        }
      });
      return;
    }
    const parsed = parseInt(maxVal, 10);
    if (Number.isNaN(parsed)) return;
    const m = Math.max(0, Math.min(9, parsed));
    onUpdateChar({
      spellSlots: {
        ...currentSlots,
        [lvl]: { max: m, used: Math.min(prev.used || 0, m) }
      }
    });
  };

  const toggleSlotPip = (lvl, pipIndex) => {
    const prev = currentSlots[lvl] || { max: 0, used: 0 };
    const nextUsed = pipIndex < (prev.used || 0) ? pipIndex : pipIndex + 1;
    onUpdateChar({
      spellSlots: {
        ...currentSlots,
        [lvl]: { ...prev, used: nextUsed }
      }
    });
  };

  const handleAddSpell = (e) => {
    e.preventDefault();
    if (!newSpell.name.trim()) return;
    const created = {
      ...newSpell,
      level: Number(newSpell.level) || 0,
      id: 'sp_' + Date.now().toString()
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
      prepared: true,
      concentration: false,
      isAttack: false,
      damageDice: '',
      description: ''
    });
    setShowAddSpell(false);
    showToast?.(`Заклинание «${created.name}» добавлено в книгу!`);
  };

  const toggleSpellPrepared = (spellId) => {
    onUpdateChar({
      spells: spellsList.map((s) => (s.id === spellId ? { ...s, prepared: !s.prepared } : s))
    });
  };

  const removeSpell = (spellId) => {
    onUpdateChar({
      spells: spellsList.filter((s) => s.id !== spellId)
    });
  };

  const handleCastSpell = (sp) => {
    const lvl = Number(sp.level) || 0;
    if (lvl > 0) {
      const slot = currentSlots[lvl] || { max: 0, used: 0 };
      if ((slot.max || 0) === 0 || (slot.used || 0) >= (slot.max || 0)) {
        showToast?.(`⚠️ Нет свободных ячеек ${lvl} круга для «${sp.name}»!`);
        return;
      }
      onUpdateChar({
        spellSlots: {
          ...currentSlots,
          [lvl]: { ...slot, used: (slot.used || 0) + 1 }
        }
      });
    }

    const meta = {
      level: lvl,
      school: sp.school,
      castingTime: sp.castingTime,
      range: sp.range,
      components: sp.components,
      duration: sp.duration,
      concentration: sp.concentration,
      description: sp.description
    };

    if (sp.isAttack && spellAbilityKey !== 'none') {
      onRoll(`Заклинание (Атака): ${sp.name}`, `1d20${formatMod(spellAttackBonus)}`, meta);
      if (sp.damageDice?.trim()) {
        onRoll(`Урон заклинания: ${sp.name}`, sp.damageDice.trim());
      }
    } else if (sp.damageDice?.trim()) {
      onRoll(`Заклинание: ${sp.name}`, sp.damageDice.trim(), meta);
    } else {
      onRoll(`Заклинание: ${sp.name}`, null, meta);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl p-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {characters.map((c) => (
            <button
              key={c.id}
              onClick={() => onSelectChar(c.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all shrink-0 ${
                c.id === activeChar.id
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {c.avatar ? (
                <img src={c.avatar} alt="" className="w-5 h-5 rounded-full object-cover" />
              ) : (
                <User className="w-4 h-4 text-amber-500" />
              )}
              <span>{c.name || 'Безымянный'}</span>
              <span className="text-[10px] opacity-70">Ур. {c.level}</span>
            </button>
          ))}

          <button
            onClick={onCreateChar}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Новый герой
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] text-slate-400">
            {saveStatus === 'saving' ? 'Сохранение...' : saveStatus === 'error' ? 'Ошибка сохранения' : '✓ Сохранено в облаке'}
          </span>
          {characters.length > 1 && (
            <button
              onClick={() => onDeleteChar(activeChar.id)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
              title="Удалить текущего персонажа"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="bg-slate-900 border border-amber-500/25 rounded-2xl p-4 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <div className="relative group shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-slate-950 border-2 border-amber-500/50 flex items-center justify-center overflow-hidden shadow-inner">
              {activeChar.avatar ? (
                <img src={activeChar.avatar} alt={activeChar.name} className="w-full h-full object-cover" />
              ) : (
                <Shield className="w-10 h-10 text-amber-500/40" />
              )}
            </div>
            <label className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex flex-col items-center justify-center cursor-pointer text-[11px] font-semibold text-amber-300">
              <Upload className="w-4 h-4 mb-1" />
              <span>Токен</span>
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
            <div className="sm:col-span-2">
              <label className="text-[11px] uppercase tracking-wider text-slate-400">Имя Персонажа</label>
              <input
                type="text"
                value={activeChar.name || ''}
                onChange={(e) => onUpdateChar({ name: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-base font-bold text-amber-300 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-slate-400">Раса / Народ</label>
              <input
                type="text"
                value={activeChar.race || ''}
                onChange={(e) => onUpdateChar({ race: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-slate-400">Класс</label>
              <input
                type="text"
                value={activeChar.className || ''}
                onChange={(e) => onUpdateChar({ className: e.target.value })}
                className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-slate-400">Уровень</label>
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
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-amber-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-slate-400">Предыстория</label>
              <input
                type="text"
                value={activeChar.background || ''}
                onChange={(e) => onUpdateChar({ background: e.target.value })}
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-slate-400">Мировоззрение</label>
              <input
                type="text"
                value={activeChar.alignment || ''}
                onChange={(e) => onUpdateChar({ alignment: e.target.value })}
                className="w-full mt-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-sm focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl px-3 py-1.5 flex flex-col justify-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">Бонус Мастерства</span>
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
            <Shield className="w-4 h-4" /> Характеристики и Бой
          </button>

          <button
            onClick={() => setSheetSubTab('spells')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              sheetSubTab === 'spells'
                ? 'bg-purple-600 text-white shadow-sm shadow-purple-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Wand2 className="w-4 h-4" /> Заклинания ({spellsList.length})
          </button>

          <button
            onClick={() => setSheetSubTab('story')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition-all ${
              sheetSubTab === 'story'
                ? 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-4 h-4" /> История и Личность
          </button>
        </div>

        <button
          onClick={handleLongRest}
          className="px-3.5 py-2 rounded-xl bg-indigo-950/70 hover:bg-indigo-900/80 border border-indigo-500/40 text-indigo-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
          title="Восстановить все хиты и ячейки заклинаний"
        >
          <Moon className="w-3.5 h-3.5 text-amber-300" /> Долгий отдых
        </button>
      </div>

      {sheetSubTab === 'spells' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-4">
              <label className="text-[11px] uppercase tracking-wider text-slate-400 block mb-1.5">
                Базовая характеристика заклинаний
              </label>
              <select
                value={spellAbilityKey}
                onChange={(e) => onUpdateChar({ spellcastingAbility: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-purple-300 focus:outline-none focus:border-purple-500"
              >
                <option value="none">Нет (не заклинатель)</option>
                <option value="int">Интеллект (Волшебник, Изобретатель)</option>
                <option value="wis">Мудрость (Жрец, Друид, Следопыт)</option>
                <option value="cha">Харизма (Бард, Колдун, Паладин, Чародей)</option>
              </select>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center">
              <span className="text-[11px] uppercase tracking-wider text-slate-400">
                Сложность спасброска (Сл)
              </span>
              <span className="text-3xl font-extrabold text-purple-300 mt-1 font-mono">
                {spellAbilityKey === 'none' ? '—' : spellSaveDC}
              </span>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center">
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

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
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
        <div className="space-y-5">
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
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-sky-400 block mb-1.5">
                  Прочие владения (Доспехи, Оружие, Инструменты)
                </label>
                <textarea
                  rows={3}
                  placeholder="Владение инструментами кузнеца, воровскими инструментами, щитами..."
                  value={activeChar.otherProficiencies || ''}
                  onChange={(e) => onUpdateChar({ otherProficiencies: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 leading-relaxed focus:outline-none focus:border-sky-500"
                />
              </div>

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

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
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

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2.5">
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
                  className="bg-slate-900 border border-slate-800 hover:border-amber-500/35 rounded-2xl p-3.5 flex gap-3.5 transition-all"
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
                      className="w-14 py-0.5 rounded-lg bg-slate-900 border border-slate-800 text-center text-xs font-mono text-slate-300 focus:outline-none focus:border-amber-500"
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

            <div className="bg-slate-900 border border-amber-500/35 rounded-2xl px-4 py-3 flex items-center justify-between shadow-md">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">
                    Пассивная Мудрость (Внимательность)
                  </span>
                  <span className="text-[10px] text-slate-500">
                    10 + мод. МДР ({formatMod(getModifier(activeChar.stats?.wis))})
                    {perceptionProfLevel > 0 ? ` + Внимательность (${formatMod(perceptionProfLevel * profBonus)})` : ''}
                  </span>
                </div>
              </div>
              <span className="px-3 py-1 rounded-xl bg-slate-950 border border-amber-500/40 font-mono text-lg font-extrabold text-amber-400">
                {passivePerception}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center">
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

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center">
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

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center">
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

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 flex flex-col items-center">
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
                        ? 'Активно — можно потратить на преимущество'
                        : 'Нажмите, чтобы отметить получение вдохновения'}
                    </span>
                  </div>
                </button>

                {activeChar.inspiration && (
                  <button
                    type="button"
                    onClick={() => {
                      onRoll('Бросок со Вдохновением (Преимущество)', '2d20');
                      onUpdateChar({ inspiration: false });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] shrink-0 transition-colors"
                    title="Сделать бросок 2d20 и потратить вдохновение"
                  >
                    Бросить 2d20
                  </button>
                )}
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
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
                        className="w-16 px-2 py-0.5 rounded-lg bg-slate-950 border border-rose-500/40 text-lg font-extrabold text-rose-300 font-mono text-center focus:outline-none focus:border-rose-400"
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

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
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
                        <input
                          type="text"
                          placeholder="Тип (Рубящий...)"
                          value={editingAttackData.type}
                          onChange={(e) =>
                            setEditingAttackData({ ...editingAttackData, type: e.target.value })
                          }
                          className="sm:col-span-2 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                        />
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
                <input
                  type="text"
                  placeholder="Тип (Рубящий...)"
                  value={newAttack.type}
                  onChange={(e) => setNewAttack({ ...newAttack, type: e.target.value })}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
                />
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
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <Award className="w-4 h-4" /> Умения, Классовые Особенности и Черты
                </h4>
                <textarea
                  ref={(el) => {
                    if (el) {
                      el.style.height = 'auto';
                      el.style.height = `${Math.max(170, el.scrollHeight)}px`;
                    }
                  }}
                  value={activeChar.features || ''}
                  onChange={(e) => {
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.max(170, e.target.scrollHeight)}px`;
                    onUpdateChar({ features: e.target.value });
                  }}
                  placeholder="Опишите расовые особенности, умения класса, архетипа и выбранные черты..."
                  className="w-full min-h-[170px] p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 leading-relaxed resize-y overflow-hidden focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Backpack className="w-4 h-4" /> Снаряжение, Инвентарь и Кошель
                  </h4>
                  <div className="flex items-center gap-2 text-xs font-mono bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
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
                <textarea
                  ref={(el) => {
                    if (el) {
                      el.style.height = 'auto';
                      el.style.height = `${Math.max(170, el.scrollHeight)}px`;
                    }
                  }}
                  value={activeChar.equipment || ''}
                  onChange={(e) => {
                    e.target.style.height = 'auto';
                    e.target.style.height = `${Math.max(170, e.target.scrollHeight)}px`;
                    onUpdateChar({ equipment: e.target.value });
                  }}
                  placeholder="Перечислите доспехи, оружие, зелья, магические предметы и походное снаряжение..."
                  className="w-full min-h-[170px] p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 leading-relaxed resize-y overflow-hidden focus:outline-none focus:border-amber-500"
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
// ВКЛАДКА 2: ХРОНОЛОГИЯ И МИР (NPC / СОБЫТИЯ / ЛОКАЦИИ)
// ============================================================================
function LoreChronicleTab({
  user,
  profile,
  campaignCode,
  campaignInput,
  setCampaignInput,
  onJoinCampaign,
  loreEntries,
  showToast
}) {
  const isDM = profile.role === 'dm';
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntryId, setSelectedEntryId] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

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
    if (!user || !formState.name.trim()) return;
    const loreCol = collection(db, 'artifacts', appId, 'public', 'data', `lore_${campaignCode}`);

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
    if (!user) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `lore_${campaignCode}`, id));
    if (selectedEntryId === id) setSelectedEntryId('');
    showToast('Запись удалена из хроники');
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-amber-400 flex items-center gap-2">
              <BookOpen className="w-5 h-5" /> Хронология Мира и База Персонажей
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Общий код кампании позволяет всей партии видеть историю встреченных NPC, локаций и событий.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onJoinCampaign(campaignInput);
            }}
            className="flex items-center gap-2"
          >
            <div className="flex items-center bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5">
              <span className="text-[11px] text-slate-500 mr-2">Код мира:</span>
              <input
                type="text"
                value={campaignInput}
                onChange={(e) => setCampaignInput(e.target.value.toUpperCase())}
                className="w-24 bg-transparent font-mono text-xs font-bold text-amber-300 uppercase focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200"
            >
              Перейти
            </button>
            <button
              type="button"
              onClick={() => {
                const code = generateCode();
                setCampaignInput(code);
                onJoinCampaign(code);
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-semibold hover:bg-amber-500/25"
              title="Создать новый уникальный код мира"
            >
              Новый мир
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'Все записи', icon: BookOpen },
              { id: 'npc', label: 'Персонажи (NPC)', icon: Users },
              { id: 'event', label: 'События', icon: Scroll },
              { id: 'location', label: 'Локации', icon: Compass }
            ].map((tab) => {
              const IconComp = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    categoryFilter === tab.id
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-1 sm:flex-initial justify-end">
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Поиск по имени, городу, фракции..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
              />
            </div>

            {categoryFilter === 'npc' && (
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300"
              >
                <option value="all">Все статусы</option>
                <option value="alive">Жив</option>
                <option value="dead">Мертв</option>
                <option value="unknown">Неизвестно</option>
              </select>
            )}

            <button
              onClick={openCreateModal}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20"
            >
              <Plus className="w-4 h-4" /> Добавить запись
            </button>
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
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2 max-h-[680px] overflow-y-auto shadow-xl">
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
                  className="w-full px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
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
    </div>
  );
}

// ============================================================================
// ВКЛАДКА 3: ТАКТИЧЕСКИЙ БОЕВОЙ СТОЛ (VTT) В РЕАЛЬНОМ ВРЕМЕНИ
// ============================================================================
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
  const isRoomDM = Boolean(user?.uid && roomData?.hostId && roomData.hostId === user.uid);
  const isDmModeActive = isRoomDM && profile.role === 'dm';
  const canCreateRoom = profile.role === 'dm';

  const [pan, setPan] = useState({ x: 40, y: 40 });
  const [zoom, setZoom] = useState(1);
  const [tool, setTool] = useState('move');
  const [drawColor, setDrawColor] = useState('#f97316');
  const [snapToGrid, setSnapToGrid] = useState(true);

  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [draggingTokenId, setDraggingTokenId] = useState(null);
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
  const [selectedBestiaryId, setSelectedBestiaryId] = useState('');
  const viewportRef = useRef(null);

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
      gridEnabled: true,
      gridType: 'square',
      gridSize: 50,
      gridOffsetX: 0,
      gridOffsetY: 0,
      gridColor: '#f59e0b',
      gridOpacity: 0.35,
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
    const isHost = targetRoom.hostId === user.uid || profile.role === 'dm';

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
    if (!user || !roomCode || !isRoomDM) return;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'vtt_rooms', roomCode);
    await updateDoc(roomRef, patch);
  };

  const handleMapFileUpload = (e) => {
    if (!isRoomDM) return;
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
        await updateRoomSettings({ mapImage: compressedDataUrl });
        showToast('Карта загружена на стол!');
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleAddEnemyToken = async (e) => {
    e.preventDefault();
    if (!user || !roomCode || !isRoomDM || !enemyForm.name.trim()) return;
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
    if (!isRoomDM) return;
    setSelectedDrawingId(null);
    await saveDrawingsToRoom([]);
    showToast('Все рисунки на карте очищены Мастером.');
  };

  const handleUndoLastDrawing = async () => {
    const current = roomData?.drawings || [];
    if (current.length === 0) return;

    let idxToRemove = -1;
    if (isRoomDM) {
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
    if (!isRoomDM && target.ownerId !== user?.uid) return;
    if (selectedDrawingId === drawingId) setSelectedDrawingId(null);
    await saveDrawingsToRoom(current.filter((d) => d.id !== drawingId));
  };

  const updateToken = async (tokenId, patch) => {
    if (!user || !roomCode) return;
    const target = tokens.find((t) => t.id === tokenId);
    if (!target) return;
    if (!isRoomDM && target.ownerId !== user.uid) return;

    const safePatch = { ...patch };
    if (!isRoomDM) {
      delete safePatch.size;
      delete safePatch.ownerId;
      delete safePatch.type;
    }

    const tokenRef = doc(db, 'artifacts', appId, 'public', 'data', `vtt_tokens_${roomCode}`, tokenId);
    await updateDoc(tokenRef, safePatch);
  };

  const deleteToken = async (tokenId) => {
    if (!user || !roomCode || !isRoomDM) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `vtt_tokens_${roomCode}`, tokenId));
  };

  const handleCloseRoom = async () => {
    if (!user || !roomCode || !isRoomDM) return;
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
    if (!isRoomDM || sortedCombatants.length === 0) return;
    const curIdx = roomData?.activeTurnIndex || 0;
    let nextIdx = curIdx + 1;
    let nextRound = roomData?.round || 1;
    if (nextIdx >= sortedCombatants.length) {
      nextIdx = 0;
      nextRound += 1;
    }
    await updateRoomSettings({ activeTurnIndex: nextIdx, round: nextRound });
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
    if (!isRoomDM && token.ownerId !== user?.uid) {
      showToast('Вы можете перемещать только своего персонажа.');
      return;
    }
    const worldPos = screenToWorld(clientX, clientY);

    setDraggingTokenId(token.id);
    setDragOffset({ x: worldPos.x - curPos.x, y: worldPos.y - curPos.y });
  };

  const handlePointerDownDrawing = (e, drawing, mode = 'move') => {
    e.stopPropagation();
    if (tool !== 'move') return;
    if (!isRoomDM && drawing.ownerId !== user?.uid) {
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
    const canEdit = !isPreview && tool === 'move' && (isRoomDM || d.ownerId === user?.uid);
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
                      className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5"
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
  const drawingsList = roomData.drawings || [];
  const membersList = Object.values(roomData.members || {}).filter(
    (m) => m.uid !== roomData.hostId && m.role !== 'dm'
  );

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-amber-500/40 px-3 py-1.5 rounded-xl">
            <span className="text-[11px] text-slate-400">Лобби:</span>
            <span className="font-mono font-extrabold text-sm text-amber-400 tracking-wider">
              {roomCode}
            </span>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(roomCode);
                showToast('Код лобби скопирован в буфер!');
              }}
              className="text-slate-400 hover:text-white ml-1"
              title="Скопировать код"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>

          <span
            className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border ${
              isRoomDM
                ? 'bg-purple-950/70 border-purple-500/40 text-purple-300'
                : 'bg-sky-950/70 border-sky-500/40 text-sky-300'
            }`}
          >
            {isRoomDM ? 'Ведущий (Мастер)' : 'Участник (Игрок)'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 gap-0.5">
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
            <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2 py-1">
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
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[11px] font-semibold text-amber-300"
                title="Убрать последний нарисованный элемент"
              >
                Убрать последний
              </button>
              <button
                onClick={handleClearMyDrawings}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300"
                title="Удалить только ваши рисунки и шаблоны"
              >
                Очистить мои
              </button>
              {isRoomDM && (
                <button
                  onClick={handleClearAllDrawings}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 border border-rose-500/30 text-[11px] text-rose-300"
                  title="Очистить все рисунки на поле"
                >
                  Стереть всё
                </button>
              )}
            </div>
          )}

          <button
            onClick={() => setSnapToGrid(!snapToGrid)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium hidden 2xl:flex items-center gap-1.5 ${
              snapToGrid
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-950 border-slate-800 text-slate-400'
            }`}
          >
            <Grid className="w-3.5 h-3.5" /> Сетка: {snapToGrid ? 'Вкл' : 'Выкл'}
          </button>
        </div>

        <div className="flex items-center gap-2">
          {isRoomDM ? (
            <>
              <button
                onClick={handleStepOutToMenu}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold"
                title="Свернуть стол (лобби останется активным)"
              >
                В меню лобби
              </button>
              <button
                onClick={handleCloseRoom}
                className="px-3 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 text-xs font-semibold"
                title="Удалить лобби для всех участников"
              >
                Закрыть лобби для всех
              </button>
            </>
          ) : (
            <button
              onClick={handleLeaveLobbyPermanently}
              className="px-3 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-1.5"
              title="Покинуть постоянное лобби и убрать своего персонажа"
            >
              <LogOut className="w-3.5 h-3.5" /> Выйти из комнаты
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 space-y-3">
          <div
            ref={viewportRef}
            onMouseDown={handlePointerDownCanvas}
            onMouseMove={handlePointerMove}
            onMouseUp={handlePointerUp}
            onMouseLeave={handlePointerUp}
            onTouchStart={handlePointerDownCanvas}
            onTouchMove={handlePointerMove}
            onTouchEnd={handlePointerUp}
            className={`relative w-full h-[520px] sm:h-[620px] bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden select-none overscroll-contain touch-none shadow-inner ${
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
                  className="block max-w-none pointer-events-none"
                />
              ) : (
                <div className="w-[1400px] h-[1000px] bg-slate-900/60 border border-dashed border-slate-700 flex items-center justify-center text-slate-600 text-sm">
                  {isRoomDM
                    ? 'Загрузите карту в панели настроек ниже'
                    : 'Ожидание загрузки карты Мастером...'}
                </div>
              )}

              {roomData.gridEnabled && (
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  style={{ opacity: roomData.gridOpacity ?? 0.35 }}
                >
                  <defs>
                    {roomData.gridType === 'hex' ? (
                      <pattern
                        id="vtt-hex-grid"
                        width={gs * 1.732}
                        height={gs * 1.5}
                        patternUnits="userSpaceOnUse"
                        x={gOffX}
                        y={gOffY}
                      >
                        <path
                          d={`M ${gs * 0.866} 0 L ${gs * 1.732} ${gs * 0.5} L ${gs * 1.732} ${gs} L ${gs * 0.866} ${gs * 1.5} L 0 ${gs} L 0 ${gs * 0.5} Z`}
                          fill="none"
                          stroke={roomData.gridColor || '#f59e0b'}
                          strokeWidth="1.5"
                        />
                      </pattern>
                    ) : (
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
                    )}
                  </defs>
                  <rect
                    width="100%"
                    height="100%"
                    fill={roomData.gridType === 'hex' ? 'url(#vtt-hex-grid)' : 'url(#vtt-square-grid)'}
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
                const hpPct = Math.max(0, Math.min(100, ((t.hpCurrent || 0) / (t.hpMax || 1)) * 100));
                const isActiveTurn = sortedCombatants[roomData.activeTurnIndex || 0]?.id === t.id;
                const canDrag = isRoomDM || t.ownerId === user?.uid;
                const isStatsHiddenForPlayer =
                  !isRoomDM && t.type === 'enemy' && (t.hideStats ?? true);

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

                    <div
                      style={{ borderColor: t.color || '#38bdf8' }}
                      className={`w-full h-full rounded-full border-2 bg-slate-900 overflow-hidden shadow-lg flex items-center justify-center relative ${
                        isActiveTurn ? 'ring-2 ring-amber-400' : ''
                      }`}
                    >
                      {t.avatar ? (
                        <img
                          src={t.avatar}
                          alt={t.name}
                          draggable={false}
                          className="w-full h-full object-cover pointer-events-none"
                        />
                      ) : (
                        <span
                          style={{ color: t.color || '#38bdf8' }}
                          className="font-extrabold text-xs uppercase select-none"
                        >
                          {t.name?.slice(0, 2)}
                        </span>
                      )}
                    </div>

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
                  </div>
                );
              })}

              {activeRulerStart && activeRulerEnd && (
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
                </svg>
              )}
            </div>

            {activeRulerStart && activeRulerEnd && (
              <div className="absolute top-3 left-3 bg-slate-900/95 border border-amber-500/50 px-3 py-1.5 rounded-xl text-xs font-mono text-amber-300 shadow-lg pointer-events-none">
                {liveRuler?.ownerId && liveRuler.ownerId !== user?.uid && (
                  <span className="text-amber-200 font-sans font-semibold mr-2">
                    {liveRuler.ownerName || 'Игрок'}:
                  </span>
                )}
                Дистанция: <strong>{getRulerDistance()?.feet} фт.</strong> ({getRulerDistance()?.cells} кл.)
              </div>
            )}

            <div
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-slate-900/95 border border-slate-700/90 p-1 rounded-xl shadow-lg"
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

          {isDmModeActive && (
            <div className="bg-slate-900 border border-purple-500/30 rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                  <Settings className="w-4 h-4" /> Настройки Карты и Тактической Сетки (Мастер)
                </h3>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(roomData.gridEnabled)}
                    onChange={(e) => updateRoomSettings({ gridEnabled: e.target.checked })}
                    className="rounded accent-amber-500"
                  />
                  Показывать сетку
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-dashed border-amber-500/40 text-xs font-semibold text-amber-300 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>Загрузить файл карты с ПК</span>
                  <input type="file" accept="image/*" onChange={handleMapFileUpload} className="hidden" />
                </label>

                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Или вставьте URL изображения карты..."
                    value={mapUrlInput}
                    onChange={(e) => setMapUrlInput(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (mapUrlInput.trim()) {
                        updateRoomSettings({ mapImage: mapUrlInput.trim() });
                        setMapUrlInput('');
                      }
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
                  >
                    OK
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-slate-800">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Тип сетки</label>
                  <select
                    value={roomData.gridType || 'square'}
                    onChange={(e) => updateRoomSettings({ gridType: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs"
                  >
                    <option value="square">Квадраты (5 фт.)</option>
                    <option value="hex">Гексы (Шестигр.)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">
                    Размер клетки ({gs}px)
                  </label>
                  <input
                    type="range"
                    min={20}
                    max={140}
                    value={gs}
                    onChange={(e) => updateRoomSettings({ gridSize: parseInt(e.target.value, 10) })}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Сдвиг X ({gOffX}px)</label>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    value={gOffX}
                    onChange={(e) => updateRoomSettings({ gridOffsetX: parseInt(e.target.value, 10) })}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Сдвиг Y ({gOffY}px)</label>
                  <input
                    type="range"
                    min={-100}
                    max={100}
                    value={gOffY}
                    onChange={(e) => updateRoomSettings({ gridOffsetY: parseInt(e.target.value, 10) })}
                    className="w-full accent-amber-500"
                  />
                </div>

                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="text-[11px] text-slate-400 block mb-1">Цвет</label>
                    <input
                      type="color"
                      value={roomData.gridColor || '#f59e0b'}
                      onChange={(e) => updateRoomSettings({ gridColor: e.target.value })}
                      className="w-full h-7 rounded bg-slate-950 border border-slate-800 cursor-pointer"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-[11px] text-slate-400 block mb-1">Яркость</label>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={roomData.gridOpacity ?? 0.35}
                      onChange={(e) => updateRoomSettings({ gridOpacity: parseFloat(e.target.value) })}
                      className="w-full accent-amber-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-amber-400" /> Игроки в лобби ({membersList.length})
              </h4>
              <span className="text-[10px] text-slate-500">Постоянная сессия</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {membersList.length === 0 ? (
                <span className="text-xs text-slate-500 italic">Игроки ещё не подключились</span>
              ) : (
                membersList.map((m) => {
                  const isOnline = m.online && Date.now() - (m.lastSeen || 0) < 60000;
                  return (
                    <div
                      key={m.uid}
                      className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs flex items-center gap-1.5"
                      title={isOnline ? 'В сети' : 'Офлайн (остаётся в лобби)'}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isOnline ? 'bg-emerald-400' : 'bg-slate-600'
                        }`}
                      />
                      <span className="text-slate-200 font-medium">{m.name}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Порядок Боя • Раунд {roomData.round || 1}
                </h3>
              </div>
              {isRoomDM && (
                <button
                  onClick={nextTurn}
                  className="flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
                >
                  <span>След. ход</span>
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
              {sortedCombatants.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-4">Нет токенов на поле</p>
              ) : (
                sortedCombatants.map((c, idx) => {
                  const isTurn = idx === (roomData.activeTurnIndex || 0);
                  const canEdit = isRoomDM || c.ownerId === user?.uid;
                  const isEnemy = c.type === 'enemy';
                  const isStatsHidden = isEnemy && (c.hideStats ?? true);

                  return (
                    <div
                      key={c.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-all relative ${
                        isTurn
                          ? 'bg-amber-500/15 border-amber-500 text-amber-100'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="text"
                          inputMode="numeric"
                          disabled={!canEdit}
                          value={c.initiative ?? ''}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/[^0-9-]/g, '');
                            updateToken(c.id, {
                              initiative: raw === '' || raw === '-' ? raw : parseInt(raw, 10)
                            });
                          }}
                          onBlur={() => {
                            if (c.initiative === '' || c.initiative === '-') {
                              updateToken(c.id, { initiative: 0 });
                            }
                          }}
                          className="w-10 py-1 rounded bg-slate-900 border border-slate-700 text-center font-mono text-xs font-bold text-amber-400 disabled:opacity-70 focus:outline-none focus:border-amber-500"
                          title="Инициатива"
                        />
                        {c.avatar ? (
                          <img
                            src={c.avatar}
                            alt=""
                            style={{ borderColor: c.color || '#38bdf8' }}
                            className="w-7 h-7 rounded-full object-cover border shrink-0"
                          />
                        ) : (
                          <div
                            style={{ borderColor: c.color || '#38bdf8', color: c.color || '#38bdf8' }}
                            className="w-7 h-7 rounded-full bg-slate-900 border flex items-center justify-center text-[10px] font-bold uppercase shrink-0"
                          >
                            {c.name?.slice(0, 2)}
                          </div>
                        )}
                        <div className="truncate">
                          <div className="text-xs font-bold truncate">{c.name}</div>
                          <div className="text-[10px] text-slate-400">
                            КД: {!isRoomDM && isStatsHidden ? '???' : c.ac || 10}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!isRoomDM && isStatsHidden ? (
                          <div className="flex items-center gap-1 bg-slate-900 px-2 py-0.5 rounded-lg border border-slate-800 text-xs font-mono text-slate-500">
                            <Heart className="w-3 h-3 text-slate-600" />
                            <span>???</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 bg-slate-900 px-1.5 py-0.5 rounded-lg border border-slate-800 text-xs font-mono">
                            <Heart className="w-3 h-3 text-rose-400" />
                            <input
                              type="text"
                              inputMode="numeric"
                              disabled={!canEdit}
                              value={c.hpCurrent ?? ''}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) => {
                                const raw = e.target.value.replace(/\D/g, '');
                                updateToken(c.id, {
                                  hpCurrent: raw === '' ? '' : parseInt(raw, 10)
                                });
                              }}
                              onBlur={() => {
                                if (c.hpCurrent === '') updateToken(c.id, { hpCurrent: 0 });
                              }}
                              className="w-9 bg-transparent text-center font-bold text-rose-300 disabled:opacity-70 focus:outline-none"
                            />
                            <span className="text-slate-600">/{c.hpMax}</span>
                          </div>
                        )}

                        {isRoomDM && isEnemy && (
                          <button
                            type="button"
                            onClick={() => updateToken(c.id, { hideStats: !isStatsHidden })}
                            className={`p-1 rounded-lg border transition-colors ${
                              isStatsHidden
                                ? 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                                : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60'
                            }`}
                            title={
                              isStatsHidden
                                ? 'КД и ХП скрыты от игроков (нажмите, чтобы показать)'
                                : 'КД и ХП видны игрокам (нажмите, чтобы скрыть)'
                            }
                          >
                            {isStatsHidden ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        {isRoomDM && (
                          <button
                            onClick={() => deleteToken(c.id)}
                            className="p-1 text-slate-500 hover:text-rose-400"
                            title="Убрать с карты"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {isDmModeActive && (
            <form
              onSubmit={handleAddEnemyToken}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
            >
              <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <Skull className="w-4 h-4" /> Добавить токен врага / NPC
              </h4>

              <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-2.5 space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                  <BookOpen className="w-3 h-3" /> Взять из Бестиария ({(bestiaryEntries || []).length})
                </label>
                <select
                  value={selectedBestiaryId}
                  onChange={(e) => handleSelectFromBestiary(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="">— Выберите существо или настройте вручную —</option>
                  {(bestiaryEntries || []).map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (КД {m.ac}, HP {m.hp}, ПО {m.cr || '1/4'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 rounded-xl p-2.5">
                <div
                  style={{ borderColor: enemyForm.color }}
                  className="w-12 h-12 rounded-full border-2 bg-slate-900 flex items-center justify-center overflow-hidden shrink-0"
                >
                  {enemyForm.avatar ? (
                    <img src={enemyForm.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span style={{ color: enemyForm.color }} className="font-extrabold text-xs uppercase">
                      {enemyForm.name?.slice(0, 2) || 'ВР'}
                    </span>
                  )}
                </div>

                <div className="flex-1 space-y-1.5 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <label className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-amber-300 flex items-center gap-1 cursor-pointer shrink-0">
                      <ImageIcon className="w-3.5 h-3.5" /> Загрузить фото
                      <input type="file" accept="image/*" onChange={handleEnemyAvatarUpload} className="hidden" />
                    </label>
                    {enemyForm.avatar && (
                      <button
                        type="button"
                        onClick={() => setEnemyForm({ ...enemyForm, avatar: '' })}
                        className="text-[11px] text-slate-500 hover:text-rose-400"
                      >
                        Сбросить
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="Или вставьте URL портрета..."
                    value={enemyForm.avatar?.startsWith('data:') ? '' : enemyForm.avatar}
                    onChange={(e) => setEnemyForm({ ...enemyForm, avatar: e.target.value })}
                    className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-300 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Имя (Орк-вождь)"
                  value={enemyForm.name}
                  onChange={(e) => setEnemyForm({ ...enemyForm, name: e.target.value })}
                  className="col-span-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs focus:outline-none focus:border-amber-500"
                />
                <div>
                  <label className="text-[10px] text-slate-400 block">Хиты (HP)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={enemyForm.hp}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setEnemyForm({ ...enemyForm, hp: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">Класс Доспеха</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={enemyForm.ac}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setEnemyForm({ ...enemyForm, ac: e.target.value.replace(/\D/g, '') })}
                    className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">Инициатива</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={enemyForm.initiative}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) =>
                      setEnemyForm({ ...enemyForm, initiative: e.target.value.replace(/[^0-9-]/g, '') })
                    }
                    className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">Класс Доспеха</label>
                  <input
                    type="number"
                    value={enemyForm.ac}
                    onChange={(e) => setEnemyForm({ ...enemyForm, ac: e.target.value })}
                    className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">Инициатива</label>
                  <input
                    type="number"
                    value={enemyForm.initiative}
                    onChange={(e) => setEnemyForm({ ...enemyForm, initiative: e.target.value })}
                    className="w-full px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block">Размер (клеток)</label>
                  <select
                    value={enemyForm.size}
                    onChange={(e) => setEnemyForm({ ...enemyForm, size: Number(e.target.value) })}
                    className="w-full px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-xs"
                  >
                    <option value={1}>1x1 (Средний)</option>
                    <option value={2}>2x2 (Большой)</option>
                    <option value={3}>3x3 (Огромный)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5">
                  {['#ef4444', '#a855f7', '#10b981', '#f59e0b', '#64748b'].map((clr) => (
                    <button
                      type="button"
                      key={clr}
                      onClick={() => setEnemyForm({ ...enemyForm, color: clr })}
                      style={{ backgroundColor: clr }}
                      className={`w-5 h-5 rounded-full ${
                        enemyForm.color === clr ? 'ring-2 ring-white scale-110' : 'opacity-70'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                >
                  + На карту
                </button>
              </div>
            </form>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4" /> Лог Бросков Комнаты
            </h4>
            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {roomLogs.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  Бросьте кубик или сотворите заклинание из листа персонажа, чтобы увидеть результат здесь.
                </p>
              ) : (
                [...roomLogs].reverse().map((log) => (
                  <div
                    key={log.id}
                    className={`p-2.5 rounded-xl border text-xs ${
                      log.isCrit
                        ? 'bg-emerald-950/50 border-emerald-500/50'
                        : log.isFumble
                        ? 'bg-rose-950/50 border-rose-500/50'
                        : log.spellMeta
                        ? 'bg-purple-950/35 border-purple-500/40'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-amber-300">{log.roller}</span>
                      {log.total !== null && log.total !== undefined && (
                        <span className="font-mono font-extrabold text-sm text-white">{log.total}</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-300 mt-0.5">
                      <span>{log.label}</span>
                      {log.formula && (
                        <span className="font-mono text-slate-400">
                          {log.formula} [{log.rolls?.join('+')}]
                        </span>
                      )}
                    </div>
                    {log.spellMeta && (
                      <div className="mt-1.5 pt-1.5 border-t border-purple-500/20 text-[11px] text-purple-200 space-y-0.5">
                        <div className="text-[10px] text-purple-300">
                          {log.spellMeta.level === 0 ? 'Заговор' : `${log.spellMeta.level} круг`} • {log.spellMeta.school} • {log.spellMeta.range}
                        </div>
                        {log.spellMeta.description && (
                          <p className="text-[11px] text-slate-300 line-clamp-2">{log.spellMeta.description}</p>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// ВКЛАДКА 4: БЕСТИАРИЙ (БАЗА МОНСТРОВ И СУЩЕСТВ КАМПАНИИ)
// ============================================================================
const DEFAULT_MONSTER_FORM = {
  name: '',
  creatureType: 'Гуманоид',
  size: 'Средний',
  cr: '1/4',
  ac: 13,
  hp: 11,
  hpFormula: '2d8+2',
  speed: '30 фт.',
  avatar: '',
  stats: { str: 10, dex: 14, con: 12, int: 10, wis: 10, cha: 8 },
  savingThrows: '',
  skills: '',
  resistances: '',
  senses: 'Тёмное зрение 60 фт., пассивная Внимательность 10',
  languages: 'Общий',
  traits: 'Тактика стаи: существо совершает с преимуществом броски атаки по цели, если в пределах 5 футов от неё находится союзник.',
  actions: [
    { id: 'act_1', name: 'Скимитар', bonus: '+4', damage: '1d6+2', desc: 'Рукопашная атака оружием: досягаемость 5 фт., одна цель.' }
  ],
  lore: ''
};

function BestiaryTab({ user, profile, campaignCode, bestiaryEntries, onRoll, showToast }) {
  const [selectedMonsterId, setSelectedMonsterId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(DEFAULT_MONSTER_FORM);
  const [newAction, setNewAction] = useState({ name: '', bonus: '+4', damage: '1d8+2', desc: '' });

  useEffect(() => {
    if (bestiaryEntries.length === 0) {
      setSelectedMonsterId('');
      return;
    }
    if (!selectedMonsterId || !bestiaryEntries.some((m) => m.id === selectedMonsterId)) {
      setSelectedMonsterId(bestiaryEntries[0].id);
    }
  }, [bestiaryEntries, selectedMonsterId]);

  const filteredMonsters = bestiaryEntries.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.name?.toLowerCase().includes(q) ||
      m.creatureType?.toLowerCase().includes(q) ||
      String(m.cr || '').toLowerCase().includes(q)
    );
  });

  const selectedMonster = bestiaryEntries.find((m) => m.id === selectedMonsterId) || null;

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...DEFAULT_MONSTER_FORM,
      stats: { ...DEFAULT_MONSTER_FORM.stats },
      actions: [{ id: 'act_' + Date.now(), name: 'Удар', bonus: '+3', damage: '1d6+1', desc: '' }]
    });
    setIsEditing(true);
  };

  const openEditForm = (monster) => {
    setEditingId(monster.id);
    setForm({
      name: monster.name || '',
      creatureType: monster.creatureType || 'Монстр',
      size: monster.size || 'Средний',
      cr: monster.cr || '1',
      ac: monster.ac ?? 12,
      hp: monster.hp ?? 15,
      hpFormula: monster.hpFormula || '',
      speed: monster.speed || '30 фт.',
      avatar: monster.avatar || '',
      stats: {
        str: monster.stats?.str ?? 10,
        dex: monster.stats?.dex ?? 10,
        con: monster.stats?.con ?? 10,
        int: monster.stats?.int ?? 10,
        wis: monster.stats?.wis ?? 10,
        cha: monster.stats?.cha ?? 10
      },
      savingThrows: monster.savingThrows || '',
      skills: monster.skills || '',
      resistances: monster.resistances || '',
      senses: monster.senses || '',
      languages: monster.languages || '',
      traits: monster.traits || '',
      actions: Array.isArray(monster.actions) ? monster.actions : [],
      lore: monster.lore || ''
    });
    setIsEditing(true);
  };

  const handleMonsterAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 360, 0.8);
      setForm((prev) => ({ ...prev, avatar: dataUrl }));
      showToast('Изображение существа загружено');
    } catch {
      showToast('Не удалось загрузить картинку');
    }
  };

  const handleAddActionToForm = () => {
    if (!newAction.name.trim()) return;
    setForm((prev) => ({
      ...prev,
      actions: [...(prev.actions || []), { ...newAction, id: 'act_' + Date.now() }]
    }));
    setNewAction({ name: '', bonus: '+4', damage: '1d8+2', desc: '' });
  };

  const handleSaveMonster = async (e) => {
    e.preventDefault();
    if (!user || !form.name.trim()) return;
    const colRef = collection(db, 'artifacts', appId, 'public', 'data', `bestiary_${campaignCode}`);

    const payload = {
      ...form,
      ac: Number(form.ac) || 10,
      hp: Number(form.hp) || 1,
      updatedAt: Date.now()
    };

    if (editingId) {
      await updateDoc(doc(colRef, editingId), payload);
      setSelectedMonsterId(editingId);
      showToast(`Карточка «${form.name}» обновлена`);
    } else {
      const created = await addDoc(colRef, {
        ...payload,
        authorId: user.uid,
        authorName: profile.displayName,
        createdAt: Date.now()
      });
      setSelectedMonsterId(created.id);
      showToast(`Существо «${form.name}» добавлено в Бестиарий!`);
    }
    setIsEditing(false);
  };

  const handleDeleteMonster = async (id) => {
    if (!user) return;
    await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', `bestiary_${campaignCode}`, id));
    if (selectedMonsterId === id) setSelectedMonsterId('');
    showToast('Существо удалено из Бестиария');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-amber-400 flex items-center gap-2">
              <Skull className="w-5 h-5 text-rose-400" /> Бестиарий
            </h2>
            <span className="text-[11px] text-slate-500">Мир: {campaignCode}</span>
          </div>

          <button
            onClick={openCreateForm}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all"
          >
            <Plus className="w-4 h-4" /> Добавить
          </button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Поиск по названию, типу или ПО..."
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
                <label className="text-[11px] text-slate-400 block mb-1">Хиты (HP)</label>
                <input
                  type="number"
                  value={form.hp}
                  onChange={(e) => setForm({ ...form, hp: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono font-bold text-rose-300"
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
                  className="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs"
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