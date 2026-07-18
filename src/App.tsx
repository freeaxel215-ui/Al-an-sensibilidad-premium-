/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Target, Scale, Zap, Flame, Shield, Sparkles, Award, Star, 
  Settings, User as UserIcon, Calendar, Info, Volume2, ShieldAlert, Lock, AlertTriangle, ShieldCheck
} from 'lucide-react';

import { User, Sensitivity, Mission, AdminSettings, Toast, SimulatedUser } from './types';
import BackgroundParticles from './components/BackgroundParticles';
import { sounds } from './components/SoundEffects';
import MainHeader from './components/MainHeader';
import GeneratorScreen from './components/GeneratorScreen';
import LabsScreen from './components/LabsScreen';
import EventsScreen from './components/EventsScreen';
import ProfileScreen from './components/ProfileScreen';
import AdminPanel from './components/AdminPanel';
import NotificationToast from './components/NotificationToast';

const NICKNAME_PREFIXES = ['ALIAN', 'KRONOS', 'OMEGA', 'SIGMA', 'VORTEX', 'NEXUS', 'ZERO', 'APEX', 'NEO', 'VIPER', 'GHOST', 'SHADOW', 'HYDRA', 'TITAN'];
const NICKNAME_SUFFIXES = ['HUNTER', 'GAMER', 'PRO', 'KING', 'BOOYAH', 'FF', 'YT', 'SENSE', 'GOD', 'KILLER', 'STRIKER', 'BEAST', 'WOLF', 'RIDER'];

function generateRandomUser(): User {
  const prefix = NICKNAME_PREFIXES[Math.floor(Math.random() * NICKNAME_PREFIXES.length)];
  const suffix = NICKNAME_SUFFIXES[Math.floor(Math.random() * NICKNAME_SUFFIXES.length)];
  const randNum = Math.floor(Math.random() * 8999 + 1000);
  const nickname = `${prefix}_${suffix}_${randNum}`;
  const randomIdNumber = Math.floor(Math.random() * 899999 + 100000);
  const uniqueId = `ASL-${randomIdNumber}-${prefix[0]}${suffix[0]}`;

  return {
    name: nickname,
    uniqueId: uniqueId,
    coins: 500,
    level: 1,
    experience: 0,
    xpToNextLevel: 100,
    sensitivitiesCount: 0,
    avatarUrl: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80',
    isSuspended: false
  };
}

const DEFAULT_USER = generateRandomUser();

const DEFAULT_MISSIONS: Mission[] = [
  { id: 'm1', title: 'Generador Principiante', description: 'Genera 3 configuraciones de sensibilidad.', reward: 80, progress: 0, target: 3, completed: false, claimed: false, type: 'generate' },
  { id: 'm2', title: 'Explorador del Caos', description: 'Activa y prueba el Laboratorio Experimental.', reward: 50, progress: 0, target: 1, completed: false, claimed: false, type: 'lab' },
  { id: 'm3', title: 'Coleccionista Elite', description: 'Guarda al menos 1 configuración en favoritos.', reward: 40, progress: 0, target: 1, completed: false, claimed: false, type: 'share' },
  { id: 'm4', title: 'Rango de Combate I', description: 'Alcanza el Nivel 3 para reclamar tu rango militar.', reward: 100, progress: 0, target: 3, completed: false, claimed: false, type: 'level' },
];

const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  sensitivityCost: 50,
  announcement: '🔥 ANUNCIO OFICIAL: NUEVO LAB EXPERIMENTAL ACTIVADO • DISPAROS A LA CABEZA GARANTIZADOS 🎯',
  multiplier: 1.0,
  stats: {
    registeredUsers: 1420,
    activeUsers: 84,
    sensitivitiesGenerated: 2480,
    coinsIssued: 12500,
    coinsSpent: 8500,
    mostUsedLab: 'Velocidad',
    mostUsedDevice: 'iPad Pro 12.9"'
  },
  suspendedIds: [],
  adminPin: '0215',
  brands: [
    { id: 'b-samsung', name: 'Samsung', models: ['Galaxy S24 Ultra', 'Galaxy S23 Plus', 'Galaxy A55', 'Galaxy S22 FE', 'Galaxy M34'] },
    { id: 'b-tecno', name: 'TECNO', models: ['Camon 30 Pro', 'Pova 6 Pro', 'Spark 20 Pro', 'Phantom V Fold'] },
    { id: 'b-infinix', name: 'Infinix', models: ['GT 20 Pro', 'Note 40 Pro', 'Hot 45 Free Fire', 'Zero 30'] },
    { id: 'b-xiaomi', name: 'Xiaomi', models: ['Xiaomi 14 Ultra', 'Xiaomi 13T Pro', 'Xiaomi 12 Lite', 'Mi 11 Ultra'] },
    { id: 'b-redmi', name: 'Redmi', models: ['Note 13 Pro 5G', 'Note 12S', 'Redmi 13C', 'Redmi A3'] },
    { id: 'b-poco', name: 'POCO', models: ['POCO F6 Pro', 'POCO X6 Pro 5G', 'POCO M6 Pro', 'POCO F5'] },
    { id: 'b-motorola', name: 'Motorola', models: ['Edge 50 Ultra', 'Moto G85', 'Edge 40 Neo', 'Moto G54'] },
    { id: 'b-realme', name: 'Realme', models: ['Realme GT 6', 'Realme 12 Pro+', 'Realme C67', 'Realme 11 Pro'] },
    { id: 'b-oneplus', name: 'OnePlus', models: ['OnePlus 12', 'OnePlus Nord 4', 'OnePlus 11R', 'OnePlus Ace 3'] },
    { id: 'b-huawei', name: 'Huawei', models: ['Pura 70 Ultra', 'Mate 60 Pro', 'Nova 12 SE', 'P50 Pro'] },
    { id: 'b-honor', name: 'Honor', models: ['Honor Magic 6 Pro', 'Honor 200 Lite', 'Honor X9b', 'Honor 90'] },
    { id: 'b-google', name: 'Google Pixel', models: ['Pixel 8 Pro', 'Pixel 8a', 'Pixel 7 Pro', 'Pixel 6a'] },
    { id: 'b-nokia', name: 'Nokia', models: ['Nokia G42', 'Nokia XR21', 'Nokia C32'] },
    { id: 'b-sony', name: 'Sony', models: ['Xperia 1 VI', 'Xperia 5 V', 'Xperia 10 VI'] },
    { id: 'b-asus', name: 'ASUS ROG', models: ['ROG Phone 8 Pro', 'ROG Phone 7 Ultimate', 'ROG Phone 6D'] },
    { id: 'b-blackshark', name: 'Black Shark', models: ['Black Shark 5 Pro', 'Black Shark 4 Pro', 'Black Shark 3'] },
    { id: 'b-lenovo', name: 'Lenovo', models: ['Legion Y90', 'Legion Phone Duel 2', 'K15 Plus'] },
    { id: 'b-iphone', name: 'iPhone', models: ['iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 14 Pro', 'iPhone 13 Pro', 'iPhone 12 Pro', 'iPhone 11 Pro', 'iPhone SE (2022)'] },
    { id: 'b-ipad', name: 'iPad', models: [
      'iPad 2018',
      'iPad 2019',
      'iPad 2020',
      'iPad 2021',
      'iPad 2022',
      'iPad 2023',
      'iPad Air',
      'iPad mini',
      'iPad Pro 11"',
      'iPad Pro 12.9"',
      'Modelos posteriores'
    ] }
  ],
  categories: {
    baja: { id: 'baja', name: 'Baja', minVal: 40, maxVal: 80, probability: 50, cost: 30, active: true },
    media: { id: 'media', name: 'Media', minVal: 81, maxVal: 140, probability: 35, cost: 50, active: true },
    alta: { id: 'alta', name: 'Alta', minVal: 141, maxVal: 200, probability: 15, cost: 80, active: true }
  },
  labs: {
    precision: { id: 'precision', name: 'Precisión', active: true, cost: 50, minDpi: 440, maxDpi: 580 },
    equilibrado: { id: 'equilibrado', name: 'Equilibrado', active: true, cost: 50, minDpi: 500, maxDpi: 720 },
    velocidad: { id: 'velocidad', name: 'Velocidad', active: true, cost: 50, minDpi: 780, maxDpi: 960 },
    experimental: { id: 'experimental', name: 'Experimental', active: true, cost: 50, minDpi: 400, maxDpi: 1000 }
  },
  events: [
    { id: 'ev1', title: 'Torneo de Verano FF', description: 'Duplica las recompensas obtenidas en todas las misiones.', type: 'admin', duration: 'Termina en 3 días', active: true, rewardCoins: 150 },
    { id: 'ev2', title: 'Doble de XP Nocturno', description: 'Duplica el XP al generar sensibilidades de 20:00 a 23:59.', type: 'daily', duration: 'Termina hoy', active: true, rewardCoins: 100 }
  ]
};

type TabType = 'laboratorios' | 'historial' | 'eventos' | 'perfil';

export default function App() {
  // Global States
  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('asl_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && (parsed.name === 'ALIAN_HUNTER' || !parsed.name || !parsed.uniqueId)) {
          const randNewUser = generateRandomUser();
          return {
            ...parsed,
            name: randNewUser.name,
            uniqueId: randNewUser.uniqueId,
          };
        }
        return parsed;
      } catch (e) {
        return DEFAULT_USER;
      }
    }
    return DEFAULT_USER;
  });

  const [sensitivities, setSensitivities] = useState<Sensitivity[]>(() => {
    const saved = localStorage.getItem('asl_sensitivities');
    return saved ? JSON.parse(saved) : [];
  });

  const [missions, setMissions] = useState<Mission[]>(() => {
    const saved = localStorage.getItem('asl_missions');
    return saved ? JSON.parse(saved) : DEFAULT_MISSIONS;
  });

  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => {
    const saved = localStorage.getItem('asl_admin_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_ADMIN_SETTINGS,
          ...parsed,
          adminPin: parsed.adminPin === '1234' ? '0215' : (parsed.adminPin || '0215'),
          categories: parsed.categories ? { ...DEFAULT_ADMIN_SETTINGS.categories, ...parsed.categories } : DEFAULT_ADMIN_SETTINGS.categories,
          labs: parsed.labs ? { ...DEFAULT_ADMIN_SETTINGS.labs, ...parsed.labs } : DEFAULT_ADMIN_SETTINGS.labs,
          brands: parsed.brands || DEFAULT_ADMIN_SETTINGS.brands,
          events: parsed.events || DEFAULT_ADMIN_SETTINGS.events,
        };
      } catch (e) {
        return DEFAULT_ADMIN_SETTINGS;
      }
    }
    return DEFAULT_ADMIN_SETTINGS;
  });

  const [activeLab, setActiveLab] = useState<'precision' | 'equilibrado' | 'velocidad' | 'experimental'>(() => {
    const saved = localStorage.getItem('asl_active_lab');
    return (saved as any) || 'precision';
  });

  const [activeTab, setActiveTab] = useState<TabType>('historial');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [coinsDelta, setCoinsDelta] = useState(0);
  const [activeShareItem, setActiveShareItem] = useState<Sensitivity | null>(null);

  // Persistence hooks
  useEffect(() => {
    localStorage.setItem('asl_user', JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem('asl_sensitivities', JSON.stringify(sensitivities));
  }, [sensitivities]);

  useEffect(() => {
    localStorage.setItem('asl_missions', JSON.stringify(missions));
  }, [missions]);

  useEffect(() => {
    localStorage.setItem('asl_admin_settings', JSON.stringify(adminSettings));
  }, [adminSettings]);

  useEffect(() => {
    localStorage.setItem('asl_active_lab', activeLab);
  }, [activeLab]);

  // Auto-Admin Bot Background Engine
  useEffect(() => {
    const runBotCycle = () => {
      const savedBot = localStorage.getItem('asl_admin_bot_settings');
      const botSettings = savedBot ? JSON.parse(savedBot) : {
        isActive: true,
        autoMaintenance: true,
        autoEvents: true,
        autoSensitivity: true,
        autoGiveaway: true,
        botName: 'Goliath-v4',
        avatarColor: 'from-cyan-500 to-purple-500',
      };

      if (!botSettings.isActive) return;

      const tasks = [];
      if (botSettings.autoMaintenance) tasks.push('maintenance');
      if (botSettings.autoEvents) tasks.push('events');
      if (botSettings.autoSensitivity) tasks.push('sensitivity');
      if (botSettings.autoGiveaway) tasks.push('giveaway');

      if (tasks.length === 0) return;

      // Select random enabled task
      const chosenTask = tasks[Math.floor(Math.random() * tasks.length)];
      const stamp = new Date().toLocaleTimeString();
      let logMsg = '';

      if (chosenTask === 'maintenance') {
        logMsg = `🔧 [${stamp}] ${botSettings.botName} ejecutó mantenimiento de servidor. Logs optimizados y caché de calibraciones liberada.`;
        addNotification(`🔧 ${botSettings.botName}: Mantenimiento de servidor completado con éxito.`, "info");
      } 
      else if (chosenTask === 'events') {
        const eventsPool = [
          { title: 'Asalto Crítico Goliath', description: 'Duplica recompensas en el laboratorio de velocidad.', rewardCoins: 150, duration: 'Termina hoy' },
          { title: 'Lluvia de Diamantes Bot', description: 'Otorga bono de XP en misiones de calibración diaria.', rewardCoins: 200, duration: 'Termina hoy' },
          { title: 'Calibración Express Aleatoria', description: 'Reducción del costo de generación en un 50%.', rewardCoins: 100, duration: 'Termina hoy' },
          { title: 'Sorteo de Oro Goliath', description: 'Otorga regalo sorpresa especial a usuarios activos.', rewardCoins: 250, duration: 'Termina hoy' }
        ];
        const randomEv = eventsPool[Math.floor(Math.random() * eventsPool.length)];
        const newEvent = {
          id: `ev-bot-${Date.now()}`,
          title: randomEv.title,
          description: randomEv.description,
          type: 'daily' as const,
          duration: randomEv.duration,
          active: true,
          rewardCoins: randomEv.rewardCoins,
          startDate: new Date().toLocaleDateString(),
          endDate: new Date().toLocaleDateString()
        };

        setAdminSettings(prev => {
          const updatedEvents = [newEvent, ...prev.events.filter(e => !e.id.startsWith('ev-bot-')).slice(0, 4)];
          return {
            ...prev,
            events: updatedEvents
          };
        });

        logMsg = `📅 [${stamp}] ${botSettings.botName} programó y activó un nuevo evento diario: "${randomEv.title}".`;
        addNotification(`📅 ${botSettings.botName}: Nuevo evento diario activado con éxito.`, "success");
      }
      else if (chosenTask === 'sensitivity') {
        setAdminSettings(prev => {
          const updatedCategories = { ...prev.categories };
          const tweak = () => Math.floor(Math.random() * 21) - 10; // -10 to +10
          
          updatedCategories.baja = {
            ...updatedCategories.baja,
            minVal: Math.max(10, updatedCategories.baja.minVal + tweak()),
            maxVal: Math.min(100, updatedCategories.baja.maxVal + tweak())
          };
          updatedCategories.media = {
            ...updatedCategories.media,
            minVal: Math.max(40, updatedCategories.media.minVal + tweak()),
            maxVal: Math.min(100, updatedCategories.media.maxVal + tweak())
          };
          updatedCategories.alta = {
            ...updatedCategories.alta,
            minVal: Math.max(60, updatedCategories.alta.minVal + tweak()),
            maxVal: Math.min(100, updatedCategories.alta.maxVal + tweak())
          };

          return {
            ...prev,
            categories: updatedCategories
          };
        });

        logMsg = `⚙️ [${stamp}] ${botSettings.botName} actualizó rangos de sensibilidad aleatoriamente (Categorías calibradas).`;
        addNotification(`⚙️ ${botSettings.botName}: Sensibilidades actualizadas aleatoriamente (Cada 30 min).`, "info");
      }
      else if (chosenTask === 'giveaway') {
        const giftAmount = Math.floor(Math.random() * 151) + 100; // 100 to 250 coins
        const storedSims = localStorage.getItem('asl_simulated_users_v2');
        let sims: SimulatedUser[] = storedSims ? JSON.parse(storedSims) : [];
        
        const roll = Math.random();
        if (roll < 0.3 || sims.length === 0) {
          setUser(prev => {
            const updated = { ...prev, coins: prev.coins + giftAmount };
            if (prev.email) {
              const storedAc = localStorage.getItem('asl_registered_accounts');
              const accounts = storedAc ? JSON.parse(storedAc) : [];
              const idx = accounts.findIndex((a: any) => a.email.toLowerCase() === prev.email?.toLowerCase());
              if (idx !== -1) {
                accounts[idx].user.coins = updated.coins;
                localStorage.setItem('asl_registered_accounts', JSON.stringify(accounts));
              }
            }
            return updated;
          });
          logMsg = `🎁 [${stamp}] ${botSettings.botName} regaló ${giftAmount} Coins al usuario principal (${user.name}).`;
          addNotification(`🎁 ${botSettings.botName}: Te ha regalado ${giftAmount} Coins sorpresa.`, "coins");
        } else {
          const randIdx = Math.floor(Math.random() * sims.length);
          const botTarget = sims[randIdx];
          
          sims[randIdx].coins += giftAmount;
          if (!sims[randIdx].activityHistory) sims[randIdx].activityHistory = [];
          sims[randIdx].activityHistory.unshift(`Recibió un regalo de ${giftAmount} Coins de Goliath-v4`);
          localStorage.setItem('asl_simulated_users_v2', JSON.stringify(sims));

          logMsg = `🎁 [${stamp}] ${botSettings.botName} regaló ${giftAmount} Coins al bot "${botTarget.name}".`;
          addNotification(`🎁 ${botSettings.botName}: Regaló ${giftAmount} Coins sorpresa a ${botTarget.name}.`, "coins");
        }
      }

      const savedLogs = localStorage.getItem('asl_admin_bot_logs');
      const botLogs = savedLogs ? JSON.parse(savedLogs) : [];
      const updatedLogs = [logMsg, ...botLogs.slice(0, 49)];
      localStorage.setItem('asl_admin_bot_logs', JSON.stringify(updatedLogs));
    };

    // Run every 45 seconds for active background simulation
    const intervalId = setInterval(runBotCycle, 45000);
    return () => clearInterval(intervalId);
  }, [user.name]);

  // Synchronise mission states on changes
  useEffect(() => {
    // Mission 4: Check if reached level 3
    setMissions((prevMissions) => 
      prevMissions.map((m) => {
        if (m.id === 'm4') {
          const currentProgress = user.level;
          const completed = currentProgress >= m.target;
          return {
            ...m,
            progress: Math.min(m.target, currentProgress),
            completed
          };
        }
        return m;
      })
    );
  }, [user.level]);

  const addNotification = (message: string, type: 'success' | 'info' | 'warning' | 'coins') => {
    const newToast: Toast = {
      id: `toast-${Date.now()}-${Math.random()}`,
      message,
      type
    };
    setToasts((prev) => [...prev, newToast]);
  };

  const removeNotification = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // State handlers
  const handleUpdateUser = (updated: Partial<User>) => {
    setUser((prev) => ({ ...prev, ...updated }));
  };

  const handleUpdateAdminSettings = (updated: Partial<AdminSettings>) => {
    setAdminSettings((prev) => ({ ...prev, ...updated }));
  };

  const handleAddSensitivity = (item: Sensitivity) => {
    setSensitivities((prev) => [item, ...prev]);

    // Update global admin stats
    const updatedStats = { ...adminSettings.stats };
    updatedStats.sensitivitiesGenerated += 1;
    updatedStats.coinsSpent += adminSettings.sensitivityCost;
    
    // update most used lab mock prefer
    const labCounts = sensitivities.reduce((acc, curr) => {
      acc[curr.lab] = (acc[curr.lab] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    labCounts[item.lab] = (labCounts[item.lab] || 0) + 1;
    
    let topLab = 'Velocidad';
    let topCount = 0;
    Object.entries(labCounts).forEach(([l, count]) => {
      const countNum = count as number;
      if (countNum > topCount) {
        topCount = countNum;
        topLab = l.charAt(0).toUpperCase() + l.slice(1);
      }
    });
    updatedStats.mostUsedLab = topLab;

    handleUpdateAdminSettings({ stats: updatedStats });

    // Progress Mission 1: Generate 3 sensitivities
    setMissions((prevMissions) => 
      prevMissions.map((m) => {
        if (m.id === 'm1') {
          const nextProgress = m.progress + 1;
          const completed = nextProgress >= m.target;
          return {
            ...m,
            progress: Math.min(m.target, nextProgress),
            completed
          };
        }
        return m;
      })
    );
  };

  const handleSelectLab = (lab: 'precision' | 'equilibrado' | 'velocidad' | 'experimental') => {
    setActiveLab(lab);

    // Progress Mission 2: Explore Experimental Lab
    if (lab === 'experimental') {
      setMissions((prevMissions) => 
        prevMissions.map((m) => {
          if (m.id === 'm2') {
            return {
              ...m,
              progress: 1,
              completed: true
            };
          }
          return m;
        })
      );
    }
  };

  const handleToggleFavorite = (id: string) => {
    setSensitivities((prev) => 
      prev.map((s) => {
        if (s.id === id) {
          const nextVal = !s.favorite;
          
          // Progress Mission 3: Save 1 favorite
          if (nextVal) {
            setMissions((prevMissions) => 
              prevMissions.map((m) => {
                if (m.id === 'm3') {
                  return {
                    ...m,
                    progress: 1,
                    completed: true
                  };
                }
                return m;
              })
            );
          }
          return { ...s, favorite: nextVal };
        }
        return s;
      })
    );
  };

  const handleDeleteSensitivity = (id: string) => {
    setSensitivities((prev) => prev.filter((s) => s.id !== id));
    addNotification("Configuración eliminada", "info");
  };

  const handleClaimMission = (missionId: string) => {
    const mission = missions.find((m) => m.id === missionId);
    if (!mission) return;

    setUser((prev) => ({ ...prev, coins: prev.coins + mission.reward }));
    setMissions((prev) => 
      prev.map((m) => m.id === missionId ? { ...m, claimed: true } : m)
    );

    // Update admin stats
    const updatedStats = { ...adminSettings.stats };
    updatedStats.coinsIssued += mission.reward;
    handleUpdateAdminSettings({ stats: updatedStats });

    addNotification(`¡Misión Cobrada! +${mission.reward} COINS 💎`, "coins");
  };

  const handleResetApp = () => {
    sounds.playError();
    localStorage.removeItem('asl_user');
    localStorage.removeItem('asl_sensitivities');
    localStorage.removeItem('asl_missions');
    localStorage.removeItem('asl_admin_settings');
    localStorage.removeItem('asl_active_lab');
    window.location.reload();
  };

  const handleReactivedByAdmin = () => {
    sounds.playSuccess();
    handleUpdateUser({ isSuspended: false });
    addNotification("Acceso reestablecido por el administrador", "success");
  };

  // Filtered lists
  const favoriteSensitivities = sensitivities.filter((s) => s.favorite);

  return (
    <div className="min-h-screen w-full bg-[#050505] text-white font-sans flex items-center justify-center p-0 md:p-6 select-none overflow-x-hidden relative">
      {/* 1. Canvas background particles */}
      <BackgroundParticles />

      {/* Static abstract neon glowing orbs in bottom/top of the screen */}
      <div className="absolute w-[450px] h-[450px] bg-cyan-600/10 rounded-full filter blur-[120px] -top-10 -left-10 pointer-events-none -z-20 animate-pulseGlow"></div>
      <div className="absolute w-[450px] h-[450px] bg-purple-600/10 rounded-full filter blur-[120px] -bottom-10 -right-10 pointer-events-none -z-20"></div>

      {/* Main app block / Optimized device simulation wrapper for iPad/Android layout on PC */}
      <div className="w-full max-w-md min-h-screen md:min-h-0 md:h-[94vh] md:max-h-[840px] bg-[#050505]/95 border-0 md:border md:border-white/10 rounded-none md:rounded-[36px] shadow-[0_0_50px_rgba(0,0,0,0.85)] backdrop-blur-3xl overflow-x-hidden overflow-y-auto md:overflow-hidden flex flex-col relative pb-20 md:pb-0">
        {/* Subtle decorative phone bezel camera notch for PC simulation */}
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-4 bg-black rounded-b-xl z-50"></div>

        <AnimatePresence mode="wait">
          {user.isSuspended ? (
            /* Locked Screen / Suspended user state */
            <motion.div
              key="suspended-state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-6 text-center"
            >
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-500 rounded-3xl mb-4 animate-pulse">
                <AlertTriangle size={48} />
              </div>
              <h2 className="text-xl font-sans font-black tracking-widest text-white uppercase">SISTEMA SUSPENDIDO</h2>
              <p className="text-xs text-rose-400 mt-2 font-mono uppercase tracking-wider">ACCESO DENEGADO POR EL ADMINISTRADOR</p>
              
              <p className="text-[11px] text-gray-500 leading-relaxed font-medium font-sans max-w-xs mt-4">
                Tu identificador de lab militar ha sido congelado debido a una infracción de seguridad o mantenimiento del sistema.
              </p>

              {/* Secret administrative entry to resolve suspension easily */}
              <div className="mt-8 pt-6 border-t border-white/5 w-full flex flex-col items-center space-y-3">
                <span className="text-[9px] text-gray-600 font-mono tracking-widest">¿ERES ADMINISTRADOR?</span>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      sounds.playClick();
                      setIsAdminOpen(true);
                    }}
                    className="py-1.5 px-4 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-cyan-400 font-bold hover:bg-white/10"
                  >
                    ABRIR CONSOLA
                  </button>
                  <button
                    onClick={handleReactivedByAdmin}
                    className="py-1.5 px-4 rounded-xl bg-cyan-500 text-black text-xs font-sans font-bold hover:bg-cyan-400 shadow-md shadow-cyan-500/15"
                  >
                    FORZAR RE-ACTIVAR
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Header Display */}
        <MainHeader 
          user={user} 
          adminSettings={adminSettings} 
          onOpenAdmin={() => setIsAdminOpen(true)}
          coinsDelta={coinsDelta}
        />

        {/* Scrollable View Content - Scroll fluidly */}
        <div className="flex-1 md:overflow-y-auto px-4 py-3 scrollbar-none select-none">
          {/* Main Landing Centerpiece: The Generator Button & Lab Status */}
          <div className="py-2 border-b border-white/5 mb-3" id="main-landing-centerpiece">
            {/* Active Lab Quick details */}
            <div className="text-center">
              <span className="text-[8px] font-mono text-gray-500 uppercase tracking-widest">LABORATORIO ACTIVO</span>
              <div className="flex items-center justify-center space-x-1.5 mt-0.5">
                <span className={`w-2 h-2 rounded-full ${
                  activeLab === 'precision' 
                    ? 'bg-cyan-500' 
                    : activeLab === 'equilibrado'
                    ? 'bg-emerald-500'
                    : activeLab === 'velocidad'
                    ? 'bg-purple-500'
                    : 'bg-amber-500'
                } animate-pulse`}></span>
                <span className="text-xs font-sans font-black uppercase text-white tracking-wider">
                  {activeLab === 'precision' 
                    ? 'Precisión' 
                    : activeLab === 'equilibrado'
                    ? 'Equilibrado'
                    : activeLab === 'velocidad'
                    ? 'Velocidad'
                    : 'Experimental'
                  }
                </span>
              </div>
            </div>

            {/* Generator centerpiece screen logic */}
            <GeneratorScreen
              user={user}
              onUpdateUser={handleUpdateUser}
              activeLab={activeLab}
              adminSettings={adminSettings}
              sensitivities={sensitivities}
              onAddSensitivity={handleAddSensitivity}
              onToggleFavorite={handleToggleFavorite}
              onDeleteSensitivity={handleDeleteSensitivity}
              onAddNotification={addNotification}
              activeShareItem={activeShareItem}
              onSetActiveShareItem={setActiveShareItem}
            />
          </div>

          {/* Persistent Dynamic Bottom Sections controlled by Tab switches */}
          <AnimatePresence mode="wait">
            {activeTab === 'laboratorios' && (
              <motion.div
                key="tab-laboratorios"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.2 }}
              >
                <LabsScreen 
                  activeLab={activeLab} 
                  onSelectLab={handleSelectLab} 
                />
              </motion.div>
            )}

            {activeTab === 'historial' && (
              <motion.div
                key="tab-historial"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                {/* We already render the full history directly inside the Generator block on the landing page! 
                    So we can display a cool quick diagnostic dashboard or direct guide in the Historial tab */}
                <div className="p-4 bg-white/[0.01] border border-white/5 rounded-3xl text-center space-y-1">
                  <ShieldCheck size={20} className="text-cyan-400 mx-auto animate-pulse" />
                  <h4 className="text-xs font-sans font-extrabold text-white uppercase tracking-wider">MÓDULO DE HISTORIAL COMPLETO</h4>
                  <p className="text-[10px] text-gray-400 leading-relaxed font-sans max-w-xs mx-auto">
                    Tu historial de sensibilidades generadas se guarda automáticamente arriba y se persiste localmente para tus consultas instantáneas.
                  </p>
                </div>
              </motion.div>
            )}

            {activeTab === 'eventos' && (
              <motion.div
                key="tab-eventos"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.2 }}
              >
                <EventsScreen
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  missions={missions}
                  onClaimMission={handleClaimMission}
                  onAddNotification={addNotification}
                  coinsDelta={coinsDelta}
                  setCoinsDelta={setCoinsDelta}
                  adminSettings={adminSettings}
                />
              </motion.div>
            )}

            {activeTab === 'perfil' && (
              <motion.div
                key="tab-perfil"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.2 }}
              >
                <ProfileScreen
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  onSetUser={setUser}
                  favorites={favoriteSensitivities}
                  onToggleFavorite={handleToggleFavorite}
                  onDeleteSensitivity={handleDeleteSensitivity}
                  onShareSensitivity={setActiveShareItem}
                  onAddNotification={addNotification}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Global Floating Toast Alert Container */}
        <NotificationToast toasts={toasts} onRemove={removeNotification} />

        {/* Primary Navigation Bar (LABS, HISTORIAL, EVENTOS, PROFILE) */}
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto md:absolute p-2.5 border-t border-white/10 bg-[#050505] flex items-center justify-between gap-1 z-30" id="tabs-navigation-container">
          {[
            { id: 'laboratorios', label: 'LABS', icon: Target },
            { id: 'historial', label: 'HISTORIAL', icon: Scale },
            { id: 'eventos', label: 'EVENTOS', icon: Calendar },
            { id: 'perfil', label: 'PERFIL', icon: UserIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { sounds.playClick(); setActiveTab(tab.id as any); }}
                className={`px-2.5 py-1.5 rounded-full font-sans font-extrabold text-[9px] tracking-wider uppercase transition-all duration-300 relative flex items-center justify-center gap-1 cursor-pointer shrink-0 ${
                  isSelected 
                    ? 'bg-cyan-500 text-black shadow-[0_0_12px_rgba(6,182,212,0.45)]' 
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={12} className={isSelected ? 'animate-pulse' : 'opacity-80'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Secret Admin Overlay Dialog */}
        <AnimatePresence>
          {isAdminOpen && (
            <AdminPanel
              user={user}
              onUpdateUser={handleUpdateUser}
              adminSettings={adminSettings}
              onUpdateSettings={handleUpdateAdminSettings}
              onClose={() => setIsAdminOpen(false)}
              onAddNotification={addNotification}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
