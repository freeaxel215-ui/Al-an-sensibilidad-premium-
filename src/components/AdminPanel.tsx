/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, Settings, ShieldAlert, Award, TrendingUp, Users, DollarSign, Zap,
  X, Search, Ban, CheckCircle, RefreshCw, Send, AlertTriangle, Eye, ArrowUpRight, 
  Volume2, Trash2, Plus, Edit2, Calendar, HardDrive, Smartphone, Tablet, Activity,
  Percent, Grid, Play, ToggleLeft, ToggleRight, Check, Coins, Cpu
} from 'lucide-react';
import { Sensitivity, User, SimulatedUser, AdminSettings, AdminStats, DeviceBrand, GenCategory, AdminLabConfig, Event } from '../types';
import { sounds } from './SoundEffects';

interface AdminPanelProps {
  user: User;
  onUpdateUser: (updated: Partial<User>) => void;
  adminSettings: AdminSettings;
  onUpdateSettings: (settings: Partial<AdminSettings>) => void;
  onClose: () => void;
  onAddNotification: (message: string, type: 'success' | 'info' | 'warning' | 'coins') => void;
}

const INITIAL_SIMULATED_USERS: SimulatedUser[] = [
  { id: 'sim-1', name: 'Raptor_FF', device: 'iPad Pro M4', status: 'online', activity: 'Generando Sensibilidad', avatarColor: 'from-pink-500 to-rose-500', coins: 450, level: 42, experience: 80, isSuspended: false, activityHistory: ['Generó configuración Raptor V1', 'Cambió a Lab Precisión', 'Se conectó al servidor'] },
  { id: 'sim-2', name: 'SlayerSense', device: 'Galaxy S24 Ultra', status: 'online', activity: 'En Laboratorio Velocidad', avatarColor: 'from-blue-500 to-cyan-500', coins: 1200, level: 38, experience: 10, isSuspended: false, activityHistory: ['Se unió a Lab Velocidad', 'Generó config Slayer_X', 'Reclamó recompensa de evento'] },
  { id: 'sim-3', name: 'Mirla_YT', device: 'Xiaomi 14 Ultra', status: 'online', activity: 'Reclamando Evento Diario', avatarColor: 'from-purple-500 to-indigo-500', coins: 850, level: 25, experience: 45, isSuspended: false, activityHistory: ['Reclamó Evento Diario', 'Se conectó al servidor'] },
  { id: 'sim-4', name: 'Nexus_God', device: 'POCO F6 Pro', status: 'online', activity: 'Analizando Precisión', avatarColor: 'from-amber-500 to-yellow-500', coins: 300, level: 12, experience: 90, isSuspended: false, activityHistory: ['Analizó Lab Precisión', 'Generó config NEXUS_PRO'] },
  { id: 'sim-5', name: 'Valkyria', device: 'iPad Air 6', status: 'online', activity: 'Configurando Experimental', avatarColor: 'from-teal-500 to-emerald-500', coins: 640, level: 31, experience: 30, isSuspended: false, activityHistory: ['Entró a Lab Experimental', 'Generó config VALK_WILD'] },
  { id: 'sim-6', name: 'Zero_Miras', device: 'OnePlus 12', status: 'online', activity: 'Guardando Favoritas', avatarColor: 'from-red-500 to-orange-500', coins: 210, level: 9, experience: 15, isSuspended: false, activityHistory: ['Agregó favorito', 'Generó config ZERO_HEAD'] },
  { id: 'sim-7', name: 'AlianGamer', device: 'iPhone 15 Pro', status: 'online', activity: 'Examinando Historial', avatarColor: 'from-purple-600 to-pink-500', coins: 990, level: 21, experience: 75, isSuspended: false, activityHistory: ['Abrió el historial', 'Reclamó misión'] },
  { id: 'sim-8', name: 'Kev_Headshot', device: 'Galaxy Tab S9', status: 'offline', activity: 'Inactivo', avatarColor: 'from-blue-600 to-violet-500', coins: 1500, level: 45, experience: 60, isSuspended: false, activityHistory: ['Se desconectó del servidor'] },
];

interface MovementLog {
  id: string;
  timestamp: string;
  userTarget: string;
  type: 'add' | 'remove' | 'exact' | 'mass';
  amount: number;
  description: string;
}

export default function AdminPanel({
  user,
  onUpdateUser,
  adminSettings,
  onUpdateSettings,
  onClose,
  onAddNotification,
}: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'coins' | 'generator' | 'devices' | 'events' | 'labs' | 'config' | 'bot'>('stats');
  
  // Simulated users state
  const [simulatedUsers, setSimulatedUsers] = useState<SimulatedUser[]>(() => {
    const saved = localStorage.getItem('asl_simulated_users_v2');
    return saved ? JSON.parse(saved) : INITIAL_SIMULATED_USERS;
  });

  // Selected User state for management
  const [selectedUser, setSelectedUser] = useState<User | SimulatedUser | null>(null);
  const [isEditingUser, setIsEditingUser] = useState(false);
  const [editUserName, setEditUserName] = useState('');
  const [editUserCoins, setEditUserCoins] = useState(0);
  const [editUserLevel, setEditUserLevel] = useState(1);

  // Coins management state
  const [coinAmount, setCoinAmount] = useState<number>(100);
  const [exactCoinAmount, setExactCoinAmount] = useState<number>(500);
  const [targetCoinsUser, setTargetCoinsUser] = useState<string>('all'); // 'all' or specific ID
  const [movementLogs, setMovementLogs] = useState<MovementLog[]>(() => {
    const saved = localStorage.getItem('asl_movement_logs');
    return saved ? JSON.parse(saved) : [
      { id: 'm-1', timestamp: new Date().toLocaleTimeString(), userTarget: 'ALIAN_HUNTER', type: 'add', amount: 500, description: 'Saldo inicial de bienvenida otorgado automáticamente.' }
    ];
  });

  // Generator control inputs
  const [categories, setCategories] = useState(adminSettings.categories);

  // Devices control inputs
  const [brands, setBrands] = useState<DeviceBrand[]>(adminSettings.brands);
  const [selectedBrandId, setSelectedBrandId] = useState<string>(adminSettings.brands[0]?.id || '');
  const [newBrandName, setNewBrandName] = useState('');
  const [newModelName, setNewModelName] = useState('');
  const [editingBrandId, setEditingBrandId] = useState<string | null>(null);
  const [editingBrandName, setEditingBrandName] = useState('');
  const [editingModelIndex, setEditingModelIndex] = useState<number | null>(null);
  const [editingModelName, setEditingModelName] = useState('');

  // Events state
  const [adminEvents, setAdminEvents] = useState<Event[]>(adminSettings.events);
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDesc, setNewEventDesc] = useState('');
  const [newEventReward, setNewEventReward] = useState<number>(100);
  const [newEventDuration, setNewEventDuration] = useState('Termina en 24 horas');

  // Labs Config
  const [labsConfig, setLabsConfig] = useState(adminSettings.labs);

  // General settings state
  const [adminPin, setAdminPin] = useState(adminSettings.adminPin || '0215');
  const [announcement, setAnnouncement] = useState(adminSettings.announcement);
  const [multiplier, setMultiplier] = useState(adminSettings.multiplier);

  const [searchQuery, setSearchQuery] = useState('');
  const [liveLogs, setLiveLogs] = useState<string[]>([]);

  // Auto-Admin Bot states
  const [botSettings, setBotSettings] = useState(() => {
    const saved = localStorage.getItem('asl_admin_bot_settings');
    return saved ? JSON.parse(saved) : {
      isActive: true,
      autoMaintenance: true,
      autoEvents: true,
      autoSensitivity: true,
      autoGiveaway: true,
      botName: 'Goliath-v4',
      avatarColor: 'from-cyan-500 to-purple-500',
    };
  });

  const [botLogs, setBotLogs] = useState<string[]>(() => {
    const saved = localStorage.getItem('asl_admin_bot_logs');
    return saved ? JSON.parse(saved) : [];
  });

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem('asl_admin_bot_settings', JSON.stringify(botSettings));
  }, [botSettings]);

  // Periodic listener to sync logs in UI
  useEffect(() => {
    if (activeTab !== 'bot') return;
    const interval = setInterval(() => {
      const saved = localStorage.getItem('asl_admin_bot_logs');
      if (saved) {
        setBotLogs(JSON.parse(saved));
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [activeTab]);

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem('asl_simulated_users_v2', JSON.stringify(simulatedUsers));
  }, [simulatedUsers]);

  // Automatically generate and add a simulated user if a specific ID or name is searched but not found
  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length >= 3) {
      const handler = setTimeout(() => {
        const normalizedQuery = query.toLowerCase();
        
        let hasSimulatedMatch = false;
        setSimulatedUsers(prev => {
          hasSimulatedMatch = prev.some(u => 
            u.name.toLowerCase().includes(normalizedQuery) ||
            u.id.toLowerCase().includes(normalizedQuery) ||
            normalizedQuery.includes(u.name.toLowerCase()) ||
            normalizedQuery.includes(u.id.toLowerCase())
          );
          return prev;
        });
        
        const hasMainMatch = user.name.toLowerCase().includes(normalizedQuery) || 
                             user.uniqueId.toLowerCase().includes(normalizedQuery) ||
                             normalizedQuery.includes(user.name.toLowerCase()) ||
                             normalizedQuery.includes(user.uniqueId.toLowerCase());

        if (!hasSimulatedMatch && !hasMainMatch) {
          const isIdQuery = normalizedQuery.startsWith('sim-') || (normalizedQuery.startsWith('asl-') && normalizedQuery.split('-').length >= 2);
          
          const newUserId = isIdQuery ? query : `sim-${Math.floor(Math.random() * 9000 + 1000)}`;
          const newUserName = isIdQuery ? `Jugador_${Math.floor(Math.random() * 900 + 100)}` : query;
          
          const devices = ['iPad Pro M4', 'iPhone 15 Pro', 'Galaxy S24 Ultra', 'POCO F6 Pro', 'Xiaomi 14 Ultra', 'OnePlus 12', 'ROG Phone 8'];
          const colors = [
            'from-pink-500 to-rose-500', 
            'from-blue-500 to-cyan-500', 
            'from-purple-500 to-indigo-500', 
            'from-amber-500 to-yellow-500', 
            'from-teal-500 to-emerald-500', 
            'from-red-500 to-orange-500'
          ];

          const newUser: SimulatedUser = {
            id: newUserId,
            name: newUserName,
            device: devices[Math.floor(Math.random() * devices.length)],
            status: 'online',
            activity: 'Generando Sensibilidad',
            avatarColor: colors[Math.floor(Math.random() * colors.length)],
            coins: 500,
            level: Math.floor(Math.random() * 40) + 1,
            experience: Math.floor(Math.random() * 100),
            isSuspended: false,
            activityHistory: ['Se unió al sistema', 'Registrado automáticamente por búsqueda del Admin']
          };

          setSimulatedUsers(prev => {
            if (prev.some(u => u.name.toLowerCase() === newUserName.toLowerCase() || u.id.toLowerCase() === newUserId.toLowerCase())) {
              return prev;
            }
            return [...prev, newUser];
          });
          onAddNotification(`Personaje "${newUserName}" creado automáticamente`, "success");
        }
      }, 600); // 600ms debounce to wait for user to finish typing

      return () => clearTimeout(handler);
    }
  }, [searchQuery, user.name, user.uniqueId, onAddNotification]);

  useEffect(() => {
    localStorage.setItem('asl_movement_logs', JSON.stringify(movementLogs));
  }, [movementLogs]);

  // Live activity feed simulations
  useEffect(() => {
    if (!isAuthenticated) return;

    const templates = [
      " {user} generó sensibilidad en Lab {lab} y calibró su {device}.",
      " {user} probó una ráfaga con la categoría {category} (+15 XP)",
      " {user} reclamó la recompensa diaria (+{multiplierCoins} Coins)",
      " {user} marcó como favorito un patrón de DPI {dpi}",
      " {user} actualizó su dispositivo a {device}"
    ];

    const interval = setInterval(() => {
      const activeSims = simulatedUsers.filter(u => u.status === 'online');
      if (activeSims.length === 0) return;
      const randomSim = activeSims[Math.floor(Math.random() * activeSims.length)];
      
      const labs = ['precision', 'equilibrado', 'velocidad', 'experimental'];
      const randomLab = labs[Math.floor(Math.random() * labs.length)];
      const categoriesList = ['baja', 'media', 'alta'];
      const randomCategory = categoriesList[Math.floor(Math.random() * categoriesList.length)];
      
      let logText = templates[Math.floor(Math.random() * templates.length)];
      logText = logText
        .replace('{user}', randomSim.name)
        .replace('{lab}', randomLab.toUpperCase())
        .replace('{device}', randomSim.device)
        .replace('{category}', randomCategory.toUpperCase())
        .replace('{multiplierCoins}', (100 * multiplier).toString())
        .replace('{dpi}', Math.floor(Math.random() * 400 + 400).toString());

      const stamp = new Date().toLocaleTimeString();
      setLiveLogs(prev => [`[${stamp}] ${logText}`, ...prev.slice(0, 30)]);

      // Update bot history
      setSimulatedUsers(prev => 
        prev.map(u => u.id === randomSim.id ? {
          ...u,
          activity: `Analizando ${randomLab.toUpperCase()}`,
          activityHistory: [logText.trim(), ...(u.activityHistory || []).slice(0, 10)]
        } : u)
      );
    }, 6000);

    return () => clearInterval(interval);
  }, [isAuthenticated, simulatedUsers, multiplier]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === adminSettings.adminPin) {
      sounds.playSuccess();
      setIsAuthenticated(true);
      setErrorMsg('');
      onAddNotification("Acceso Administrador Autorizado", "success");
    } else {
      sounds.playError();
      setErrorMsg('PIN INVORRECTO. ACCESO DENEGADO.');
      setPin('');
    }
  };

  const handleKeyPress = (num: string) => {
    sounds.playClick();
    if (pin.length < 4) {
      setPin(prev => prev + num);
    }
  };

  const handleDeletePin = () => {
    sounds.playClick();
    setPin(prev => prev.slice(0, -1));
  };

  // Stats calculation
  const totalRegistered = simulatedUsers.length + 1; // bots + active user
  const totalOnline = simulatedUsers.filter(u => u.status === 'online').length + (user.isSuspended ? 0 : 1);
  const activeEventsCount = adminEvents.filter(e => e.active).length;

  // USER MANAGEMENT ACTIONS
  const handleSelectUserDetail = (u: User | SimulatedUser) => {
    sounds.playClick();
    setSelectedUser(u);
    setEditUserName(u.name);
    setEditUserCoins(u.coins);
    setEditUserLevel(u.level);
    setIsEditingUser(false);
  };

  const handleSaveUserEdit = () => {
    if (!selectedUser) return;
    sounds.playSuccess();

    const isSimulated = selectedUser.id !== undefined; // Simulated bots have id, main user doesn't or is uniqueId
    if (!isSimulated) {
      // Main user
      onUpdateUser({
        name: editUserName,
        coins: Number(editUserCoins),
        level: Number(editUserLevel)
      });
      // Update selected reference too
      setSelectedUser(prev => prev ? { ...prev, name: editUserName, coins: Number(editUserCoins), level: Number(editUserLevel) } : null);
      onAddNotification("Perfil de usuario principal actualizado", "success");
    } else {
      // Bot
      setSimulatedUsers(prev => 
        prev.map(u => u.id === selectedUser.id ? {
          ...u,
          name: editUserName,
          coins: Number(editUserCoins),
          level: Number(editUserLevel)
        } : u)
      );
      setSelectedUser(prev => prev ? { ...prev, name: editUserName, coins: Number(editUserCoins), level: Number(editUserLevel) } : null);
      onAddNotification(`Perfil de ${editUserName} actualizado`, "success");
    }
    setIsEditingUser(false);
  };

  const handleToggleSuspendUser = (targetU: User | SimulatedUser) => {
    sounds.playError();
    const isSimulated = 'id' in targetU;
    
    if (!isSimulated) {
      const nextSusp = !user.isSuspended;
      onUpdateUser({ isSuspended: nextSusp });
      setSelectedUser(prev => prev ? { ...prev, isSuspended: nextSusp } : null);
      onAddNotification(nextSusp ? "Usuario principal SUSPENDIDO" : "Usuario principal REHABILITADO", "warning");
    } else {
      setSimulatedUsers(prev => 
        prev.map(u => {
          if (u.id === targetU.id) {
            const nextSusp = !u.isSuspended;
            return {
              ...u,
              isSuspended: nextSusp,
              activity: nextSusp ? 'SUSPENDIDO' : 'ACTIVO',
              status: nextSusp ? 'offline' : 'online',
              activityHistory: [`El administrador ${nextSusp ? 'suspendió' : 'reactivó'} la cuenta`, ...(u.activityHistory || [])]
            };
          }
          return u;
        })
      );
      // update detail view
      setSelectedUser(prev => {
        if (!prev) return null;
        const nextSusp = !('isSuspended' in prev ? prev.isSuspended : false);
        return { ...prev, isSuspended: nextSusp, status: nextSusp ? 'offline' : 'online' } as any;
      });
      onAddNotification(`Estado de bot ${targetU.name} modificado`, "info");
    }
  };

  const handleDeleteUser = (targetU: User | SimulatedUser) => {
    sounds.playError();
    const isSimulated = 'id' in targetU;
    if (!isSimulated) {
      onAddNotification("No puedes eliminar la cuenta raíz de administrador simulada.", "warning");
    } else {
      setSimulatedUsers(prev => prev.filter(u => u.id !== targetU.id));
      setSelectedUser(null);
      onAddNotification(`Usuario bot ${targetU.name} eliminado del sistema`, "warning");
    }
  };

  // COINS MANAGEMENT ACTIONS
  const handleAdjustCoins = (type: 'add' | 'remove' | 'exact') => {
    sounds.playCoin();
    const isMass = targetCoinsUser === 'all';
    const amount = type === 'add' ? coinAmount : type === 'remove' ? -coinAmount : exactCoinAmount;
    
    const timestamp = new Date().toLocaleTimeString();
    
    if (isMass) {
      // Mass action to all
      // Update main user
      let finalUserCoins = user.coins;
      if (type === 'exact') finalUserCoins = exactCoinAmount;
      else finalUserCoins = Math.max(0, user.coins + amount);
      onUpdateUser({ coins: finalUserCoins });

      // Update bots
      setSimulatedUsers(prev => 
        prev.map(u => {
          let nextC = u.coins;
          if (type === 'exact') nextC = exactCoinAmount;
          else nextC = Math.max(0, u.coins + amount);
          return {
            ...u,
            coins: nextC,
            activityHistory: [`Recibió ajuste de coins masivo del Admin (${type === 'exact' ? '=' : type === 'add' ? '+' : ''}${amount})`, ...(u.activityHistory || [])]
          };
        })
      );

      // Create log
      const newLog: MovementLog = {
        id: `ml-${Date.now()}`,
        timestamp,
        userTarget: 'TODOS LOS USUARIOS',
        type: 'mass',
        amount: type === 'exact' ? exactCoinAmount : amount,
        description: `Ajuste masivo (${type.toUpperCase()}): ${type === 'exact' ? 'Saldo exacto establecido en' : 'Cantidad'} ${type === 'exact' ? exactCoinAmount : amount} Coins para todos.`
      };
      setMovementLogs(prev => [newLog, ...prev]);
      
      // Update admin stats
      const updatedStats = { ...adminSettings.stats };
      if (type === 'add') {
        updatedStats.coinsIssued += (amount * totalRegistered);
      } else if (type === 'remove') {
        updatedStats.coinsSpent += (Math.abs(amount) * totalRegistered);
      }
      onUpdateSettings({ stats: updatedStats });

      onAddNotification("Coins actualizados para todos los usuarios", "coins");
    } else {
      // Specific target user
      const isSimulated = targetCoinsUser.startsWith('sim-');
      let targetName = '';
      if (!isSimulated) {
        // Active User
        let finalUserCoins = user.coins;
        if (type === 'exact') finalUserCoins = exactCoinAmount;
        else finalUserCoins = Math.max(0, user.coins + amount);
        onUpdateUser({ coins: finalUserCoins });
        targetName = user.name;
        
        if (selectedUser && !('id' in selectedUser)) {
          setSelectedUser(prev => prev ? { ...prev, coins: finalUserCoins } : null);
        }
      } else {
        // Bot
        setSimulatedUsers(prev => 
          prev.map(u => {
            if (u.id === targetCoinsUser) {
              targetName = u.name;
              let nextC = u.coins;
              if (type === 'exact') nextC = exactCoinAmount;
              else nextC = Math.max(0, u.coins + amount);
              return {
                ...u,
                coins: nextC,
                activityHistory: [`Ajuste de coins por el administrador (${type === 'exact' ? '=' : type === 'add' ? '+' : ''}${amount})`, ...(u.activityHistory || [])]
              };
            }
            return u;
          })
        );
        if (selectedUser && 'id' in selectedUser && selectedUser.id === targetCoinsUser) {
          setSelectedUser(prev => prev ? { ...prev, coins: type === 'exact' ? exactCoinAmount : Math.max(0, prev.coins + amount) } : null);
        }
      }

      // Create log
      const newLog: MovementLog = {
        id: `ml-${Date.now()}`,
        timestamp,
        userTarget: targetName || targetCoinsUser,
        type: type === 'exact' ? 'exact' : type === 'add' ? 'add' : 'remove',
        amount: type === 'exact' ? exactCoinAmount : amount,
        description: `Se modificó saldo de ${targetName}. Ajuste: ${type === 'exact' ? '=' : type === 'add' ? '+' : ''}${type === 'exact' ? exactCoinAmount : amount} Coins.`
      };
      setMovementLogs(prev => [newLog, ...prev]);

      // Update admin stats
      const updatedStats = { ...adminSettings.stats };
      if (amount > 0 && type !== 'exact') updatedStats.coinsIssued += amount;
      else if (amount < 0 && type !== 'exact') updatedStats.coinsSpent += Math.abs(amount);
      onUpdateSettings({ stats: updatedStats });

      onAddNotification(`Saldo de ${targetName} modificado con éxito`, "coins");
    }
  };

  // GENERATOR CONTROL ACTIONS
  const handleUpdateCategoryRange = (catId: 'baja' | 'media' | 'alta', field: keyof GenCategory, val: any) => {
    sounds.playClick();
    
    // Validate value max 200
    let parsedVal = val;
    if (field === 'minVal' || field === 'maxVal') {
      parsedVal = Math.min(200, Math.max(0, Number(val)));
    } else if (field === 'cost' || field === 'probability') {
      parsedVal = Math.max(0, Number(val));
    }

    const updated = {
      ...categories,
      [catId]: {
        ...categories[catId],
        [field]: parsedVal
      }
    };
    
    setCategories(updated);
    // Save directly to settings callback
    onUpdateSettings({ categories: updated });
  };

  // LABS CONFIG ACTIONS
  const handleUpdateLabConfig = (labId: 'precision' | 'equilibrado' | 'velocidad' | 'experimental', field: keyof AdminLabConfig, val: any) => {
    sounds.playClick();
    const updated = {
      ...labsConfig,
      [labId]: {
        ...labsConfig[labId],
        [field]: val
      }
    };
    setLabsConfig(updated);
    onUpdateSettings({ labs: updated });
  };

  // DEVICES BRAND/MODEL ACTIONS
  const handleAddBrand = () => {
    if (!newBrandName.trim()) return;
    sounds.playSuccess();
    const newBrandId = `b-${newBrandName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
    const updatedBrands = [
      ...brands,
      { id: newBrandId, name: newBrandName.trim(), models: [] }
    ];
    setBrands(updatedBrands);
    onUpdateSettings({ brands: updatedBrands });
    setSelectedBrandId(newBrandId);
    setNewBrandName('');
    onAddNotification(`Marca "${newBrandName}" añadida con éxito`, "success");
  };

  const handleAddModel = () => {
    if (!newModelName.trim() || !selectedBrandId) return;
    sounds.playSuccess();
    const updatedBrands = brands.map(b => {
      if (b.id === selectedBrandId) {
        return {
          ...b,
          models: [...b.models, newModelName.trim()]
        };
      }
      return b;
    });
    setBrands(updatedBrands);
    onUpdateSettings({ brands: updatedBrands });
    setNewModelName('');
    onAddNotification(`Modelo "${newModelName}" añadido`, "success");
  };

  const handleDeleteBrand = (id: string) => {
    sounds.playError();
    const updatedBrands = brands.filter(b => b.id !== id);
    setBrands(updatedBrands);
    onUpdateSettings({ brands: updatedBrands });
    if (selectedBrandId === id && updatedBrands.length > 0) {
      setSelectedBrandId(updatedBrands[0].id);
    }
    onAddNotification("Marca de dispositivo eliminada", "warning");
  };

  const handleDeleteModel = (brandId: string, modelIndex: number) => {
    sounds.playError();
    const updatedBrands = brands.map(b => {
      if (b.id === brandId) {
        return {
          ...b,
          models: b.models.filter((_, idx) => idx !== modelIndex)
        };
      }
      return b;
    });
    setBrands(updatedBrands);
    onUpdateSettings({ brands: updatedBrands });
    onAddNotification("Modelo de dispositivo eliminado", "warning");
  };

  const handleSaveEditBrand = () => {
    if (!editingBrandId || !editingBrandName.trim()) return;
    sounds.playSuccess();
    const updatedBrands = brands.map(b => b.id === editingBrandId ? { ...b, name: editingBrandName.trim() } : b);
    setBrands(updatedBrands);
    onUpdateSettings({ brands: updatedBrands });
    setEditingBrandId(null);
    onAddNotification("Nombre de marca editado", "success");
  };

  const handleSaveEditModel = (brandId: string, index: number) => {
    if (!editingModelName.trim()) return;
    sounds.playSuccess();
    const updatedBrands = brands.map(b => {
      if (b.id === brandId) {
        const nextModels = [...b.models];
        nextModels[index] = editingModelName.trim();
        return { ...b, models: nextModels };
      }
      return b;
    });
    setBrands(updatedBrands);
    onUpdateSettings({ brands: updatedBrands });
    setEditingModelIndex(null);
    onAddNotification("Modelo editado con éxito", "success");
  };

  // EVENTS ACTIONS
  const handleCreateEvent = () => {
    if (!newEventTitle.trim() || !newEventDesc.trim()) return;
    sounds.playSuccess();
    const newEv: Event = {
      id: `ev-${Date.now()}`,
      title: newEventTitle.trim(),
      description: newEventDesc.trim(),
      type: 'admin',
      duration: newEventDuration,
      active: true,
      rewardCoins: Number(newEventReward)
    };
    const updatedEvents = [newEv, ...adminEvents];
    setAdminEvents(updatedEvents);
    onUpdateSettings({ events: updatedEvents });
    
    setNewEventTitle('');
    setNewEventDesc('');
    setNewEventReward(100);
    onAddNotification(`Evento "${newEv.title}" programado y activo`, "success");
  };

  const handleToggleEvent = (evId: string) => {
    sounds.playClick();
    const updatedEvents = adminEvents.map(e => e.id === evId ? { ...e, active: !e.active } : e);
    setAdminEvents(updatedEvents);
    onUpdateSettings({ events: updatedEvents });
    onAddNotification("Estado de evento modificado", "info");
  };

  const handleDeleteEvent = (evId: string) => {
    sounds.playError();
    const updatedEvents = adminEvents.filter(e => e.id !== evId);
    setAdminEvents(updatedEvents);
    onUpdateSettings({ events: updatedEvents });
    onAddNotification("Evento eliminado", "warning");
  };

  // GENERAL CONFIG SAVE
  const handleSaveGeneralConfig = () => {
    sounds.playSuccess();
    onUpdateSettings({
      adminPin,
      announcement,
      multiplier: Number(multiplier)
    });
    onAddNotification("Variables globales de sistema actualizadas", "success");
  };

  // Filter list of users
  const filteredSimulated = simulatedUsers.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.device.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentUserMatchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                    user.uniqueId.toLowerCase().includes(searchQuery.toLowerCase());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#020202]/95 backdrop-blur-md overflow-hidden" id="admin-panel-overlay">
      {/* Upper glowing edge reflection */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-500 via-transparent to-purple-500 opacity-60"></div>

      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          /* Sleek PIN Authentication Gateway screen */
          <motion.div
            key="admin-auth"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-sm p-6 bg-[#0a0a0a]/98 border border-cyan-500/30 rounded-3xl shadow-[0_0_40px_rgba(6,182,212,0.15)] relative"
          >
            <button 
              onClick={() => { sounds.playClick(); onClose(); }}
              className="absolute top-4 right-4 p-2 text-gray-500 hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center mb-6">
              <div className="p-3 bg-cyan-500/10 rounded-2xl border border-cyan-500/20 text-cyan-400 mb-3 animate-pulseGlow">
                <Lock size={26} />
              </div>
              <h2 className="text-lg font-black text-white tracking-wider uppercase italic">ALIAN SECURE PORTAL</h2>
              <p className="text-[9px] text-cyan-400/80 font-mono tracking-widest uppercase">CONSOLA SENSE LAB</p>
            </div>

            <form onSubmit={handlePinSubmit} className="space-y-5">
              <div className="flex justify-center space-x-3 my-2">
                {[0, 1, 2, 3].map((idx) => (
                  <div 
                    key={idx} 
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg font-mono font-bold transition-all duration-300 ${
                      pin[idx] 
                        ? 'border-cyan-500 text-cyan-400 bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.3)]' 
                        : 'border-white/15 text-white/20 bg-white/5'
                    }`}
                  >
                    {pin[idx] ? '●' : ''}
                  </div>
                ))}
              </div>

              {errorMsg && (
                <div className="text-xs text-rose-500 text-center font-mono font-bold animate-bounce">
                  ⚠️ {errorMsg}
                </div>
              )}

              {/* Secure Pad Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleKeyPress(num)}
                    className="h-11 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/40 text-white font-mono text-base font-bold active:scale-95 transition-all duration-100 cursor-pointer"
                  >
                    {num}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleDeletePin}
                  className="h-11 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 font-mono text-xs font-bold active:scale-95 transition-all duration-100 cursor-pointer"
                >
                  DEL
                </button>
                <button
                  type="button"
                  onClick={() => handleKeyPress('0')}
                  className="h-11 rounded-xl bg-white/5 border border-white/5 hover:border-cyan-500/40 text-white font-mono text-base font-bold active:scale-95 transition-all duration-100 cursor-pointer"
                >
                  0
                </button>
                <button
                  type="submit"
                  className="h-11 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-black text-xs uppercase active:scale-95 transition-all duration-100 shadow-lg shadow-cyan-500/25 cursor-pointer"
                >
                  ENTRAR
                </button>
              </div>

              <div className="text-center pt-2">
                <span className="text-[8px] text-gray-500 font-mono uppercase tracking-widest">PIN de proyecto por defecto: {adminSettings.adminPin}</span>
              </div>
            </form>
          </motion.div>
        ) : (
          /* Multi-tab Centralized Administration Command Center */
          <motion.div
            key="admin-dashboard"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="w-full max-w-2xl h-[92vh] flex flex-col bg-[#050505] border border-white/10 rounded-[28px] overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.9)]"
          >
            {/* Command Header */}
            <div className="p-4 bg-gradient-to-b from-cyan-950/20 via-transparent to-transparent border-b border-white/10 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-cyan-500/15 rounded-xl text-cyan-400 border border-cyan-500/20">
                  <Settings size={18} className="animate-spin-slow" />
                </div>
                <div>
                  <h2 className="text-xs font-black text-white tracking-wide uppercase italic">CONTROL PANEL SECURE</h2>
                  <p className="text-[8px] text-cyan-400 font-mono uppercase tracking-widest">MASTER COMMAND • v4.5</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <div className="hidden xs:flex items-center space-x-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-mono animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span>CENTRAL LIVE</span>
                </div>
                <button 
                  onClick={() => { sounds.playClick(); onClose(); }}
                  className="p-1.5 bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Menu Horizontal scrollable slider tabs */}
            <div className="flex border-b border-white/10 bg-[#0a0a0a] overflow-x-auto scrollbar-none p-1.5 gap-1 shrink-0">
              {[
                { id: 'stats', label: 'Dashboard', icon: Grid },
                { id: 'users', label: 'Usuarios', icon: Users },
                { id: 'coins', label: 'Monedas', icon: Coins },
                { id: 'generator', label: 'Generador', icon: Percent },
                { id: 'devices', label: 'Dispositivos', icon: Smartphone },
                { id: 'events', label: 'Eventos', icon: Calendar },
                { id: 'labs', label: 'Laboratorios', icon: Activity },
                { id: 'config', label: 'Sistema', icon: Settings },
                { id: 'bot', label: 'Bot Auto-Admin', icon: Cpu },
              ].map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => { sounds.playClick(); setActiveTab(tab.id as any); }}
                    className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider transition-all duration-300 shrink-0 border cursor-pointer ${
                      isSelected 
                        ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]' 
                        : 'bg-white/5 border-transparent text-white/50 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon size={12} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Main Interactive Screen Section */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence mode="wait">
                
                {/* 1. DASHBOARD TAB */}
                {activeTab === 'stats' && (
                  <motion.div
                    key="tab-stats"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {/* Grid of Key Admin metrics */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {[
                        { title: 'Usuarios Reg.', val: adminSettings.stats.registeredUsers, sub: 'Simulados + Raíz', icon: Users, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
                        { title: 'Usuarios Act.', val: adminSettings.stats.activeUsers, sub: 'Visitas diarias', icon: Activity, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
                        { title: 'Online/Bot', val: `${totalOnline} / ${totalRegistered}`, sub: 'Sesiones activas', icon: SignalOnline, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
                        { title: 'Sensis Hoy', val: adminSettings.stats.sensitivitiesGenerated, sub: 'Ajustadas hoy', icon: Zap, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
                        { title: 'Coins Emitidos', val: adminSettings.stats.coinsIssued.toLocaleString(), sub: 'Entregados total', icon: DollarSign, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
                        { title: 'Coins Gastados', val: adminSettings.stats.coinsSpent.toLocaleString(), sub: 'En generador/labs', icon: TrendingUp, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20' },
                      ].map((item, idx) => {
                        const IconComponent = item.icon === SignalOnline ? Play : item.icon;
                        return (
                          <div key={idx} className="p-3 bg-white/[0.02] border border-white/5 rounded-2xl flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                              <span className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">{item.title}</span>
                              <div className={`p-1 rounded-lg ${item.color} border`}>
                                <IconComponent size={11} />
                              </div>
                            </div>
                            <div className="mt-2">
                              <span className="text-base font-mono font-black text-white">{item.val}</span>
                              <span className="text-[7.5px] text-gray-500 block font-sans mt-0.5">{item.sub}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Labs and device analysis */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="text-[10px] font-black text-white uppercase tracking-wider">Lab Más Utilizado</h4>
                          <span className="text-[9px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
                            {adminSettings.stats.mostUsedLab.toUpperCase()}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {[
                            { name: 'Velocidad', perc: 45, color: 'bg-purple-500' },
                            { name: 'Precisión', perc: 30, color: 'bg-cyan-500' },
                            { name: 'Equilibrado', perc: 18, color: 'bg-emerald-500' },
                            { name: 'Experimental', perc: 7, color: 'bg-amber-500' },
                          ].map(lab => (
                            <div key={lab.name} className="space-y-1">
                              <div className="flex justify-between text-[9px] font-mono text-gray-400">
                                <span>{lab.name}</span>
                                <span className="text-white font-bold">{lab.perc}%</span>
                              </div>
                              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                <div className={`h-full ${lab.color} rounded-full`} style={{ width: `${lab.perc}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="text-[10px] font-black text-white uppercase tracking-wider">Dispositivo Más Utilizado</h4>
                          <span className="text-[9px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                            {adminSettings.stats.mostUsedDevice}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {[
                            { name: 'iPad / Tablet', perc: 52, color: 'bg-amber-500' },
                            { name: 'Samsung Galaxy', perc: 22, color: 'bg-blue-500' },
                            { name: 'iPhone', perc: 14, color: 'bg-slate-400' },
                            { name: 'Xiaomi / POCO', perc: 12, color: 'bg-orange-500' },
                          ].map(dev => (
                            <div key={dev.name} className="space-y-1">
                              <div className="flex justify-between text-[9px] font-mono text-gray-400">
                                <span>{dev.name}</span>
                                <span className="text-white font-bold">{dev.perc}%</span>
                              </div>
                              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                <div className={`h-full ${dev.color} rounded-full`} style={{ width: `${dev.perc}%` }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Active events and global status log header */}
                    <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <Calendar size={14} className="text-cyan-400" />
                        <div>
                          <p className="text-[9px] font-bold text-white uppercase">Eventos Programados Activos</p>
                          <p className="text-[8px] text-gray-400">{activeEventsCount} Eventos en curso</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {adminEvents.filter(e => e.active).map(e => (
                          <span key={e.id} className="text-[7.5px] font-bold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full uppercase">
                            {e.title.slice(0, 10)}...
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. GESTIÓN DE USUARIOS TAB */}
                {activeTab === 'users' && (
                  <motion.div
                    key="tab-users"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-3"
                  >
                    {/* Search field */}
                    <div className="relative">
                      <Search className="absolute left-3.5 top-2.5 text-gray-500" size={14} />
                      <input
                        type="text"
                        placeholder="Buscar por ID, nombre, o dispositivo..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 font-sans"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Users listings */}
                      <div className="space-y-2 max-h-[44vh] overflow-y-auto pr-1">
                        <h4 className="text-[8px] font-black text-gray-400 tracking-wider uppercase mb-1">Cuentas Registradas ({totalRegistered})</h4>
                        
                        {/* Current Active user */}
                        {currentUserMatchesSearch && (
                          <button
                            onClick={() => handleSelectUserDetail(user)}
                            className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                              selectedUser && !('id' in selectedUser)
                                ? 'bg-cyan-500/10 border-cyan-500/40 shadow-inner'
                                : 'bg-white/[0.01] border-white/5 hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center space-x-2 min-w-0">
                              <div className="w-7 h-7 rounded-full overflow-hidden border border-cyan-500/40 shrink-0">
                                <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-white truncate">{user.name} <span className="text-[8px] text-cyan-400 font-normal">(Mí)</span></p>
                                <p className="text-[8px] text-gray-500 font-mono truncate">{user.uniqueId}</p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-[10px] font-mono font-bold text-amber-400">{user.coins} 💎</p>
                              <p className="text-[8px] text-gray-500 font-mono">Nivel {user.level}</p>
                            </div>
                          </button>
                        )}

                        {/* Bots simulated list */}
                        {filteredSimulated.map((u) => (
                          <button
                            key={u.id}
                            onClick={() => handleSelectUserDetail(u)}
                            className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                              selectedUser && 'id' in selectedUser && selectedUser.id === u.id
                                ? 'bg-cyan-500/10 border-cyan-500/40 shadow-inner'
                                : 'bg-white/[0.01] border-white/5 hover:bg-white/5'
                            }`}
                          >
                            <div className="flex items-center space-x-2 min-w-0">
                              <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${u.avatarColor} text-white flex items-center justify-center font-black text-xs shrink-0`}>
                                {u.name[0]}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-gray-200 truncate">
                                  {u.name}
                                  {u.isSuspended && <span className="ml-1 text-[7px] bg-rose-500/10 text-rose-400 px-1 rounded border border-rose-500/20 uppercase font-mono">SUSP</span>}
                                </p>
                                <p className="text-[8px] text-gray-500 font-mono truncate">{u.device}</p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-[10px] font-mono font-bold text-amber-400">{u.coins} 💎</p>
                              <p className="text-[8px] text-gray-500 font-mono">Nivel {u.level}</p>
                            </div>
                          </button>
                        ))}
                      </div>

                      {/* Detailed inspection Panel */}
                      <div className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl h-fit min-h-[300px]">
                        {selectedUser ? (
                          <div className="space-y-3.5">
                            <div className="flex justify-between items-start">
                              <h3 className="text-[10px] font-black text-white uppercase tracking-wider">Detalles de Cuenta</h3>
                              <span className="text-[8px] font-mono text-cyan-400">
                                {'id' in selectedUser ? 'USUARIO BOT' : 'ADMIN ACCESO'}
                              </span>
                            </div>

                            <div className="flex items-center space-x-3 pb-3 border-b border-white/5">
                              {'id' in selectedUser ? (
                                <div className={`w-10 h-10 rounded-full bg-gradient-to-tr ${selectedUser.avatarColor} text-white flex items-center justify-center font-black text-base shadow-lg`}>
                                  {selectedUser.name[0]}
                                </div>
                              ) : (
                                <div className="w-10 h-10 rounded-full border-2 border-cyan-500 overflow-hidden shrink-0">
                                  <img src={selectedUser.avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                </div>
                              )}
                              
                              <div className="min-w-0 flex-1">
                                <h4 className="text-sm font-sans font-black text-white truncate">{selectedUser.name}</h4>
                                <p className="text-[8px] text-gray-400 font-mono truncate">
                                  {'id' in selectedUser ? `BOT ID: ${selectedUser.id}` : `ID: ${selectedUser.uniqueId}`}
                                </p>
                              </div>
                            </div>

                            {/* User details editing form */}
                            {isEditingUser ? (
                              <div className="space-y-2.5 bg-white/5 p-3 rounded-xl border border-white/10">
                                <div className="space-y-1">
                                  <label className="text-[8px] font-bold text-gray-400 uppercase">Nombre</label>
                                  <input 
                                    type="text" 
                                    value={editUserName} 
                                    onChange={e => setEditUserName(e.target.value)}
                                    className="w-full px-2 py-1 bg-black/60 border border-white/15 rounded-lg text-xs text-white"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="space-y-1">
                                    <label className="text-[8px] font-bold text-gray-400 uppercase">Monedas 💎</label>
                                    <input 
                                      type="number" 
                                      value={editUserCoins} 
                                      onChange={e => setEditUserCoins(Number(e.target.value))}
                                      className="w-full px-2 py-1 bg-black/60 border border-white/15 rounded-lg text-xs text-white font-mono"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[8px] font-bold text-gray-400 uppercase">Nivel</label>
                                    <input 
                                      type="number" 
                                      value={editUserLevel} 
                                      onChange={e => setEditUserLevel(Number(e.target.value))}
                                      className="w-full px-2 py-1 bg-black/60 border border-white/15 rounded-lg text-xs text-white font-mono"
                                    />
                                  </div>
                                </div>
                                <div className="flex gap-2 pt-1.5">
                                  <button
                                    onClick={() => setIsEditingUser(false)}
                                    className="flex-1 py-1 rounded-lg bg-white/5 border border-white/10 text-[9px] font-bold text-gray-400 cursor-pointer"
                                  >
                                    CANCELAR
                                  </button>
                                  <button
                                    onClick={handleSaveUserEdit}
                                    className="flex-1 py-1 rounded-lg bg-cyan-500 text-black text-[9px] font-black cursor-pointer"
                                  >
                                    GUARDAR
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                <div className="grid grid-cols-2 gap-2 text-[9px] font-mono">
                                  <div className="bg-white/5 p-2 rounded-xl">
                                    <span className="text-gray-500 block leading-none mb-1 text-[7px] uppercase">Balance Coins</span>
                                    <span className="text-amber-400 font-bold">{selectedUser.coins} COINS</span>
                                  </div>
                                  <div className="bg-white/5 p-2 rounded-xl">
                                    <span className="text-gray-500 block leading-none mb-1 text-[7px] uppercase">Rango Militar</span>
                                    <span className="text-white font-bold">LVL {selectedUser.level} ({selectedUser.level >= 10 ? 'Elite' : 'Master'})</span>
                                  </div>
                                </div>

                                <div className="bg-white/5 p-2 rounded-xl">
                                  <span className="text-gray-500 block leading-none mb-1 text-[7.5px] uppercase font-mono">Dispositivo Actual</span>
                                  <span className="text-cyan-400 font-bold text-[10px]">
                                    {'id' in selectedUser ? selectedUser.device : selectedUser.deviceSelected || 'Ninguno seleccionado'}
                                  </span>
                                </div>

                                {/* Activity history of selected user */}
                                <div className="space-y-1 mt-2">
                                  <span className="text-[7.5px] font-bold text-gray-400 uppercase tracking-widest block">Historial de Actividad</span>
                                  <div className="bg-black/40 p-2 rounded-xl border border-white/5 max-h-[80px] overflow-y-auto text-[8px] font-mono text-cyan-400/80 space-y-1">
                                    {'id' in selectedUser && selectedUser.activityHistory && selectedUser.activityHistory.length > 0 ? (
                                      selectedUser.activityHistory.map((act, i) => (
                                        <div key={i} className="truncate border-l border-cyan-500/20 pl-1">{act}</div>
                                      ))
                                    ) : (
                                      <div className="text-gray-500 italic">No hay registros recientes para esta cuenta.</div>
                                    )}
                                  </div>
                                </div>

                                {/* Action controls */}
                                <div className="flex flex-wrap gap-1.5 pt-2">
                                  <button
                                    onClick={() => { sounds.playClick(); setIsEditingUser(true); }}
                                    className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[9px] font-bold text-gray-300 flex items-center justify-center gap-1 transition-all cursor-pointer"
                                  >
                                    <Edit2 size={10} /> EDITAR
                                  </button>
                                  <button
                                    onClick={() => handleToggleSuspendUser(selectedUser)}
                                    className={`flex-1 py-1.5 border rounded-xl text-[9px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                                      ('isSuspended' in selectedUser && selectedUser.isSuspended) || (selectedUser.id === undefined && user.isSuspended)
                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                        : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                                    }`}
                                  >
                                    <Ban size={10} /> 
                                    {(selectedUser as any).isSuspended ? 'ACTIVAR' : 'SUSPENDER'}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteUser(selectedUser)}
                                    className="py-1.5 px-2 bg-rose-600/10 hover:bg-rose-600/25 border border-rose-500/20 rounded-xl text-rose-400 cursor-pointer"
                                    title="Eliminar Cuenta"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-12">
                            <Users size={24} className="text-gray-600 mb-2 animate-pulse" />
                            <p className="text-[10px] font-sans">Selecciona un usuario de la lista para ver su perfil completo y editar sus permisos de plataforma.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. GESTIÓN DE COINS TAB */}
                {activeTab === 'coins' && (
                  <motion.div
                    key="tab-coins"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Control Panel */}
                      <div className="bg-white/[0.01] border border-white/5 p-4 rounded-2xl space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-[10px] font-black text-white uppercase tracking-wider">Ajuste de Balance</h4>
                          <span className="text-[8px] font-mono text-amber-400 font-bold uppercase">Consola de transacciones</span>
                        </div>

                        {/* Select recipient */}
                        <div className="space-y-1">
                          <label className="text-[8px] font-bold text-gray-400 uppercase font-mono">Seleccionar Destinatario</label>
                          <select
                            value={targetCoinsUser}
                            onChange={(e) => { sounds.playClick(); setTargetCoinsUser(e.target.value); }}
                            className="w-full p-2 bg-white/5 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500/50"
                          >
                            <option value="all" className="bg-[#0f0f0f]">TODOS LOS USUARIOS (Acción Masiva)</option>
                            <option value="main" className="bg-[#0f0f0f]">{user.name} (Cuenta principal)</option>
                            {simulatedUsers.map(u => (
                              <option key={u.id} value={u.id} className="bg-[#0f0f0f]">{u.name} (Bot)</option>
                            ))}
                          </select>
                        </div>

                        {/* Adjust Slider or buttons */}
                        <div className="space-y-3">
                          <label className="text-[8px] font-bold text-gray-400 uppercase font-mono block">Cantidad Incremental</label>
                          <div className="grid grid-cols-4 gap-2">
                            {[50, 100, 500, 1000].map((amt) => (
                              <button
                                key={amt}
                                onClick={() => { sounds.playClick(); setCoinAmount(amt); }}
                                className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border cursor-pointer ${
                                  coinAmount === amt 
                                    ? 'bg-amber-500 text-black border-amber-400 shadow-inner' 
                                    : 'bg-white/5 border-white/5 text-gray-300 hover:border-white/10'
                                }`}
                              >
                                {amt}
                              </button>
                            ))}
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAdjustCoins('add')}
                              className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-sans font-black text-[10px] uppercase rounded-xl flex items-center justify-center gap-1 shadow-lg shadow-emerald-500/10 cursor-pointer"
                            >
                              <Plus size={12} /> Añadir {coinAmount} 💎
                            </button>
                            <button
                              onClick={() => handleAdjustCoins('remove')}
                              className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-400 text-black font-sans font-black text-[10px] uppercase rounded-xl flex items-center justify-center gap-1 shadow-lg shadow-rose-500/10 cursor-pointer"
                            >
                              Quitar {coinAmount} 💎
                            </button>
                          </div>
                        </div>

                        {/* Set Exact coins */}
                        <div className="pt-3 border-t border-white/5 space-y-2">
                          <label className="text-[8px] font-bold text-gray-400 uppercase font-mono block">Establecer Saldo Exacto</label>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              value={exactCoinAmount}
                              onChange={(e) => setExactCoinAmount(Math.max(0, Number(e.target.value)))}
                              className="flex-1 px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-mono"
                              placeholder="Ej. 1000"
                            />
                            <button
                              onClick={() => handleAdjustCoins('exact')}
                              className="py-1.5 px-4 bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-black text-[10px] uppercase rounded-xl flex items-center gap-1 cursor-pointer"
                            >
                              Establecer
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Movement History Log */}
                      <div className="bg-white/[0.01] border border-white/5 p-4 rounded-2xl flex flex-col h-[340px]">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-wider mb-2.5">Historial de Movimientos</h4>
                        <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono text-[8px]">
                          {movementLogs.map((log) => (
                            <div key={log.id} className="p-2 bg-black/40 border border-white/5 rounded-xl space-y-1">
                              <div className="flex justify-between text-gray-500 text-[7px]">
                                <span>{log.timestamp}</span>
                                <span className="text-cyan-400 font-bold uppercase">{log.type}</span>
                              </div>
                              <p className="text-white font-sans font-bold leading-tight">{log.description}</p>
                              <div className="text-gray-400 leading-none">
                                Destino: <span className="text-amber-400 font-bold">{log.userTarget}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 4. CONTROL DEL GENERADOR TAB */}
                {activeTab === 'generator' && (
                  <motion.div
                    key="tab-generator"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="p-3 bg-cyan-500/5 border border-cyan-500/20 rounded-2xl">
                      <div className="flex gap-2">
                        <AlertTriangle size={16} className="text-cyan-400 shrink-0" />
                        <div className="space-y-0.5">
                          <h4 className="text-[10px] font-black text-white uppercase">Regulación del Motor Calibración</h4>
                          <p className="text-[8px] text-gray-400">Los rangos mínimos y máximos controlan los coeficientes matemáticos devueltos. El valor máximo no puede superar 200.</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {(['baja', 'media', 'alta'] as const).map((catId) => {
                        const cat = categories[catId];
                        return (
                          <div key={catId} className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl space-y-3 relative overflow-hidden">
                            {/* Color Tag Header */}
                            <div className="flex justify-between items-center">
                              <div className="flex items-center space-x-1.5">
                                <span className={`w-2 h-2 rounded-full ${catId === 'baja' ? 'bg-emerald-400' : catId === 'media' ? 'bg-amber-400' : 'bg-rose-400'}`} />
                                <h4 className="text-xs font-sans font-black text-white">{cat.name}</h4>
                              </div>
                              <button
                                onClick={() => handleUpdateCategoryRange(catId, 'active', !cat.active)}
                                className={`text-[9px] font-bold ${cat.active ? 'text-emerald-400' : 'text-gray-500'} uppercase hover:underline`}
                              >
                                {cat.active ? 'Activo' : 'Pausado'}
                              </button>
                            </div>

                            <div className="space-y-2.5 pt-1 text-[9px] font-mono">
                              {/* Rango Min */}
                              <div className="space-y-1">
                                <div className="flex justify-between text-gray-400 text-[8px]">
                                  <span>RANGO MINIMO</span>
                                  <span className="text-white font-bold">{cat.minVal}</span>
                                </div>
                                <input
                                  type="number"
                                  min="0"
                                  max="200"
                                  value={cat.minVal}
                                  onChange={(e) => handleUpdateCategoryRange(catId, 'minVal', e.target.value)}
                                  className="w-full px-2 py-1 bg-black/60 border border-white/10 rounded-lg text-white"
                                />
                              </div>

                              {/* Rango Max */}
                              <div className="space-y-1">
                                <div className="flex justify-between text-gray-400 text-[8px]">
                                  <span>RANGO MAXIMO</span>
                                  <span className="text-white font-bold">{cat.maxVal}</span>
                                </div>
                                <input
                                  type="number"
                                  min="0"
                                  max="200"
                                  value={cat.maxVal}
                                  onChange={(e) => handleUpdateCategoryRange(catId, 'maxVal', e.target.value)}
                                  className="w-full px-2 py-1 bg-black/60 border border-white/10 rounded-lg text-white"
                                />
                              </div>

                              {/* Probabilidad */}
                              <div className="space-y-1">
                                <div className="flex justify-between text-gray-400 text-[8px]">
                                  <span>PROBABILIDAD (%)</span>
                                  <span className="text-white font-bold">{cat.probability}%</span>
                                </div>
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={cat.probability}
                                  onChange={(e) => handleUpdateCategoryRange(catId, 'probability', e.target.value)}
                                  className="w-full px-2 py-1 bg-black/60 border border-white/10 rounded-lg text-white"
                                />
                              </div>

                              {/* Costo en Coins */}
                              <div className="space-y-1">
                                <div className="flex justify-between text-gray-400 text-[8px]">
                                  <span>COSTO EN COINS</span>
                                  <span className="text-amber-400 font-bold">{cat.cost} 💎</span>
                                </div>
                                <input
                                  type="number"
                                  min="0"
                                  value={cat.cost}
                                  onChange={(e) => handleUpdateCategoryRange(catId, 'cost', e.target.value)}
                                  className="w-full px-2 py-1 bg-black/60 border border-white/10 rounded-lg text-white"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* 5. SELECTOR DE DISPOSITIVOS TAB */}
                {activeTab === 'devices' && (
                  <motion.div
                    key="tab-devices"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Left list: Brands */}
                      <div className="bg-white/[0.01] border border-white/5 p-4 rounded-2xl space-y-3 flex flex-col h-[340px]">
                        <div className="flex justify-between items-center">
                          <h4 className="text-[10px] font-black text-white uppercase tracking-wider">Marcas de Dispositivo ({brands.length})</h4>
                        </div>

                        {/* Add brand bar */}
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            placeholder="Nueva marca..."
                            value={newBrandName}
                            onChange={e => setNewBrandName(e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                          />
                          <button
                            onClick={handleAddBrand}
                            className="bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-black text-[10px] px-3 rounded-xl uppercase flex items-center justify-center cursor-pointer"
                          >
                            <Plus size={14} />
                          </button>
                        </div>

                        {/* Brands list */}
                        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                          {brands.map(b => (
                            <div 
                              key={b.id}
                              className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
                                selectedBrandId === b.id 
                                  ? 'bg-cyan-500/10 border-cyan-500/30' 
                                  : 'bg-black/20 border-white/5 hover:border-white/10'
                              }`}
                            >
                              {editingBrandId === b.id ? (
                                <div className="flex items-center gap-1.5 flex-1 mr-2">
                                  <input 
                                    type="text" 
                                    value={editingBrandName} 
                                    onChange={e => setEditingBrandName(e.target.value)}
                                    className="px-2 py-0.5 bg-black border border-white/15 rounded text-xs text-white w-full"
                                  />
                                  <button onClick={handleSaveEditBrand} className="text-cyan-400"><Check size={14} /></button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => { sounds.playClick(); setSelectedBrandId(b.id); }}
                                  className="flex-1 text-left text-xs font-bold text-gray-200 select-none cursor-pointer"
                                >
                                  {b.name} <span className="text-[8px] text-gray-500 font-normal">({b.models.length} mod.)</span>
                                </button>
                              )}

                              <div className="flex space-x-1.5 shrink-0">
                                <button
                                  onClick={() => { sounds.playClick(); setEditingBrandId(b.id); setEditingBrandName(b.name); }}
                                  className="text-gray-500 hover:text-white transition-colors"
                                >
                                  <Edit2 size={11} />
                                </button>
                                <button
                                  onClick={() => handleDeleteBrand(b.id)}
                                  className="text-gray-500 hover:text-rose-400 transition-colors"
                                >
                                  <Trash2 size={11} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Right list: Models for Selected Brand */}
                      <div className="bg-white/[0.01] border border-white/5 p-4 rounded-2xl space-y-3 flex flex-col h-[340px]">
                        {(() => {
                          const activeBrand = brands.find(b => b.id === selectedBrandId);
                          return (
                            <>
                              <div className="flex justify-between items-center">
                                <h4 className="text-[10px] font-black text-white uppercase tracking-wider">
                                  Modelos de {activeBrand?.name || 'Marca'}
                                </h4>
                              </div>

                              {/* Add model bar */}
                              <div className="flex gap-2">
                                <input 
                                  type="text" 
                                  placeholder="Nuevo modelo..."
                                  value={newModelName}
                                  onChange={e => setNewModelName(e.target.value)}
                                  className="flex-1 px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white"
                                  disabled={!selectedBrandId}
                                />
                                <button
                                  onClick={handleAddModel}
                                  className="bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-black text-[10px] px-3 rounded-xl uppercase flex items-center justify-center cursor-pointer"
                                  disabled={!selectedBrandId}
                                >
                                  <Plus size={14} />
                                </button>
                              </div>

                              {/* Models list */}
                              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                                {activeBrand && activeBrand.models.length > 0 ? (
                                  activeBrand.models.map((mod, index) => (
                                    <div 
                                      key={index}
                                      className="flex items-center justify-between p-2 rounded-xl bg-black/20 border border-white/5"
                                    >
                                      {editingModelIndex === index ? (
                                        <div className="flex items-center gap-1.5 flex-1 mr-2">
                                          <input 
                                            type="text" 
                                            value={editingModelName} 
                                            onChange={e => setEditingModelName(e.target.value)}
                                            className="px-2 py-0.5 bg-black border border-white/15 rounded text-xs text-white w-full"
                                          />
                                          <button onClick={() => handleSaveEditModel(selectedBrandId, index)} className="text-cyan-400"><Check size={14} /></button>
                                        </div>
                                      ) : (
                                        <span className="text-xs text-gray-300 font-sans">{mod}</span>
                                      )}

                                      <div className="flex space-x-1.5 shrink-0">
                                        <button
                                          onClick={() => { sounds.playClick(); setEditingModelIndex(index); setEditingModelName(mod); }}
                                          className="text-gray-500 hover:text-white transition-colors"
                                        >
                                          <Edit2 size={11} />
                                        </button>
                                        <button
                                          onClick={() => handleDeleteModel(selectedBrandId, index)}
                                          className="text-gray-500 hover:text-rose-400 transition-colors"
                                        >
                                          <Trash2 size={11} />
                                        </button>
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <div className="h-full flex flex-col items-center justify-center text-center text-gray-500 py-12">
                                    <p className="text-[10px] italic">Esta marca no contiene modelos aún. Añade uno arriba.</p>
                                  </div>
                                )}
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 6. EVENTOS TAB */}
                {activeTab === 'events' && (
                  <motion.div
                    key="tab-events"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Left: Create Event Form */}
                      <div className="bg-white/[0.01] border border-white/5 p-4 rounded-2xl space-y-3.5 h-fit">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-wider">Crear Nuevo Evento</h4>

                        <div className="space-y-2.5">
                          <div className="space-y-1">
                            <label className="text-[8px] font-bold text-gray-400 uppercase">Título de Evento</label>
                            <input 
                              type="text" 
                              placeholder="Ej. Torneo de Tiros Libres"
                              value={newEventTitle}
                              onChange={e => setNewEventTitle(e.target.value)}
                              className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[8px] font-bold text-gray-400 uppercase">Descripción</label>
                            <textarea 
                              placeholder="Ej. Obtén el doble de recompensas al probar calibraciones..."
                              value={newEventDesc}
                              onChange={e => setNewEventDesc(e.target.value)}
                              className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white h-16 resize-none focus:outline-none"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1">
                              <label className="text-[8px] font-bold text-gray-400 uppercase">Recompensa (Coins)</label>
                              <input 
                                type="number" 
                                value={newEventReward}
                                onChange={e => setNewEventReward(Number(e.target.value))}
                                className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white font-mono focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[8px] font-bold text-gray-400 uppercase">Duración</label>
                              <input 
                                type="text" 
                                placeholder="Ej. Termina en 2 días"
                                value={newEventDuration}
                                onChange={e => setNewEventDuration(e.target.value)}
                                className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none"
                              />
                            </div>
                          </div>

                          <button
                            onClick={handleCreateEvent}
                            className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-black text-[10px] uppercase rounded-xl flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Plus size={14} /> PROGRAMAR EVENTO
                          </button>
                        </div>
                      </div>

                      {/* Right: Active events list */}
                      <div className="bg-white/[0.01] border border-white/5 p-4 rounded-2xl flex flex-col h-[340px]">
                        <h4 className="text-[10px] font-black text-white uppercase tracking-wider mb-2.5">Historial de Eventos ({adminEvents.length})</h4>
                        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                          {adminEvents.map((ev) => (
                            <div key={ev.id} className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-2 relative">
                              <div className="flex justify-between items-start">
                                <span className="text-[7.5px] font-mono text-cyan-400 font-bold uppercase">{ev.duration}</span>
                                <div className="flex space-x-1.5">
                                  <button
                                    onClick={() => handleToggleEvent(ev.id)}
                                    className={`text-[8px] font-bold px-2 py-0.5 rounded border leading-none uppercase ${
                                      ev.active 
                                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                                        : 'bg-gray-500/10 border-gray-500/20 text-gray-500'
                                    }`}
                                  >
                                    {ev.active ? 'Activo' : 'Inactivo'}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteEvent(ev.id)}
                                    className="text-gray-500 hover:text-rose-400 transition-colors"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              </div>
                              <h5 className="text-xs font-sans font-extrabold text-white leading-tight uppercase">{ev.title}</h5>
                              <p className="text-[9px] text-gray-400 font-sans leading-snug">{ev.description}</p>
                              <div className="text-[8.5px] font-mono text-amber-400 bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10 w-fit">
                                Recompensa: +{ev.rewardCoins} Coins 💎
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 7. LABORATORIOS TAB */}
                {activeTab === 'labs' && (
                  <motion.div
                    key="tab-labs"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    {(['precision', 'equilibrado', 'velocidad', 'experimental'] as const).map(labId => {
                      const lab = labsConfig[labId];
                      return (
                        <div key={labId} className="p-4 bg-white/[0.01] border border-white/5 rounded-2xl space-y-3">
                          <div className="flex justify-between items-center pb-2 border-b border-white/5">
                            <h4 className="text-xs font-sans font-black text-white uppercase italic tracking-wider">
                              {lab.name}
                            </h4>
                            <button
                              onClick={() => handleUpdateLabConfig(labId, 'active', !lab.active)}
                              className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[8px] font-bold tracking-widest leading-none transition-all uppercase ${
                                lab.active 
                                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.3)]' 
                                  : 'bg-white/5 border-transparent text-gray-500'
                              }`}
                            >
                              {lab.active ? 'HABILITADO' : 'DESACTIVADO'}
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-3 pt-1 text-[9px] font-mono">
                            <div className="space-y-1">
                              <label className="text-[7.5px] font-bold text-gray-500 uppercase block leading-none">Costo Lab (Coins)</label>
                              <input 
                                type="number" 
                                value={lab.cost}
                                onChange={e => handleUpdateLabConfig(labId, 'cost', Number(e.target.value))}
                                className="w-full px-2.5 py-1 bg-black/50 border border-white/10 rounded-lg text-white"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[7.5px] font-bold text-gray-500 uppercase block leading-none">Mínimo DPI</label>
                              <input 
                                type="number" 
                                value={lab.minDpi}
                                onChange={e => handleUpdateLabConfig(labId, 'minDpi', Number(e.target.value))}
                                className="w-full px-2.5 py-1 bg-black/50 border border-white/10 rounded-lg text-white"
                              />
                            </div>

                            <div className="space-y-1">
                              <label className="text-[7.5px] font-bold text-gray-500 uppercase block leading-none">Máximo DPI</label>
                              <input 
                                type="number" 
                                value={lab.maxDpi}
                                onChange={e => handleUpdateLabConfig(labId, 'maxDpi', Number(e.target.value))}
                                className="w-full px-2.5 py-1 bg-black/50 border border-white/10 rounded-lg text-white"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                )}

                {/* 8. SISTEMA / CONFIGURACIÓN GENERAL TAB */}
                {activeTab === 'config' && (
                  <motion.div
                    key="tab-config"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="bg-white/[0.01] border border-white/5 p-4 rounded-2xl space-y-4">
                      <h4 className="text-[10px] font-black text-white uppercase tracking-wider">Variables Globales del Sistema</h4>

                      <div className="space-y-3.5">
                        {/* PIN config input */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-wider text-gray-400">
                              <label>PIN de Administrador Configurable</label>
                              <span className="text-cyan-400 font-mono text-[9px] font-extrabold">{adminPin}</span>
                            </div>
                            <input 
                              type="text" 
                              maxLength={4}
                              value={adminPin}
                              onChange={e => setAdminPin(e.target.value.replace(/\D/g, ''))}
                              className="w-full px-3 py-1.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500/50 font-mono tracking-widest text-center"
                            />
                            <p className="text-[7px] text-gray-500 uppercase leading-none font-sans">Introduce un PIN numérico de 4 dígitos para bloquear este portal.</p>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[8px] font-bold uppercase tracking-wider text-gray-400">
                              <label>Multiplicador Global Recompensas</label>
                              <span className="text-purple-400 font-mono text-[9px] font-extrabold">{multiplier}x</span>
                            </div>
                            <input 
                              type="range" 
                              min="1.0"
                              max="4.0"
                              step="0.1"
                              value={multiplier}
                              onChange={e => { sounds.playClick(); setMultiplier(Number(e.target.value)); }}
                              className="w-full accent-cyan-500 h-1 bg-white/5 rounded-full mt-2 appearance-none"
                            />
                            <div className="flex justify-between text-[7.5px] text-gray-500 font-mono">
                              <span>1.0x (Normal)</span>
                              <span>4.0x (Máximo)</span>
                            </div>
                          </div>
                        </div>

                        {/* Global marquee announcement */}
                        <div className="space-y-1 pt-1">
                          <label className="text-[8px] font-bold text-gray-400 uppercase tracking-wider block">Anuncio Oficial del Sistema (Marquesina)</label>
                          <textarea 
                            value={announcement}
                            onChange={e => setAnnouncement(e.target.value)}
                            maxLength={120}
                            className="w-full p-2.5 bg-black/40 border border-white/10 rounded-xl text-xs text-white h-16 resize-none focus:outline-none focus:border-cyan-500/50"
                          />
                          <div className="flex justify-between text-[7px] text-gray-500 font-mono">
                            <span>Máx. 120 caracteres</span>
                            <span>{announcement.length}/120</span>
                          </div>
                        </div>

                        <button
                          onClick={handleSaveGeneralConfig}
                          className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-black text-[10px] uppercase rounded-xl flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Send size={13} /> GUARDAR VARIABLES DE PLATAFORMA
                        </button>
                      </div>
                    </div>

                    {/* Developer Terminal logs */}
                    <div className="p-4 bg-black/40 border border-white/5 rounded-2xl flex flex-col h-[200px]">
                      <div className="flex justify-between items-center mb-2 shrink-0">
                        <span className="text-[8px] font-mono text-cyan-400 font-black tracking-widest uppercase">TERMINAL LOGS REALTIME</span>
                        <button 
                          onClick={() => setLiveLogs([])}
                          className="text-[7.5px] text-cyan-400 hover:underline flex items-center gap-0.5"
                        >
                          <RefreshCw size={8} /> Limpiar
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-1 font-mono text-[7.5px] text-cyan-500/80 pr-1">
                        {liveLogs.length === 0 ? (
                          <div className="text-gray-600 italic">Esperando actividad de bots o interacciones del sistema...</div>
                        ) : (
                          liveLogs.map((log, i) => (
                            <div key={i} className="border-l border-cyan-500/20 pl-1 py-0.5 leading-tight">{log}</div>
                          ))
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'bot' && (
                  <motion.div
                    key="tab-bot"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="bg-white/[0.01] border border-white/5 p-4 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-[10px] font-black text-white uppercase tracking-wider">INTELIGENCIA ARTIFICIAL DE SOPORTE AUTO-ADMIN</h4>
                          <p className="text-[7px] text-gray-500 font-mono uppercase tracking-widest mt-0.5">Controlador Central de Automatización del Portal</p>
                        </div>
                        <button
                          onClick={() => {
                            sounds.playClick();
                            setBotSettings((prev: any) => ({ ...prev, isActive: !prev.isActive }));
                            onAddNotification(botSettings.isActive ? "Bot Auto-Admin desactivado" : "Bot Auto-Admin activado y calibrado", "info");
                          }}
                          className={`px-3 py-1.5 rounded-xl font-sans font-black text-[9px] tracking-wider border cursor-pointer uppercase flex items-center gap-1 transition-all duration-300 ${
                            botSettings.isActive
                              ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                          }`}
                        >
                          <Cpu size={11} className={botSettings.isActive ? 'animate-spin' : ''} />
                          <span>{botSettings.isActive ? 'ACTIVO' : 'INACTIVO'}</span>
                        </button>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-white/5">
                        <div className="space-y-1">
                          <label className="text-[8px] font-bold text-gray-400 uppercase block tracking-wider">Nombre del Bot Personalizado</label>
                          <input
                            type="text"
                            maxLength={20}
                            value={botSettings.botName}
                            onChange={e => setBotSettings((prev: any) => ({ ...prev, botName: e.target.value }))}
                            className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500/50 font-mono"
                            placeholder="Introduce nombre del bot"
                          />
                        </div>

                        {/* Behavior Toggles */}
                        <div className="space-y-2 pt-1.5">
                          <span className="text-[8px] font-bold text-gray-500 uppercase block tracking-widest">Ajustes de Tareas del Bot</span>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {[
                              { key: 'autoMaintenance', label: 'Mantenimientos Automáticos', desc: 'Optimiza la memoria y libera registros de calibración cada 90s.' },
                              { key: 'autoEvents', label: 'Creación de Eventos Diarios', desc: 'Calendariza nuevos desafíos y misiones de temporada en vivo.' },
                              { key: 'autoSensitivity', label: 'Sensibilidades cada 30min', desc: 'Recalibra aleatoriamente las bases de calibración para jugadores.' },
                              { key: 'autoGiveaway', label: 'Lluvia de Monedas (Giveaway)', desc: 'Envía monedas gratis aleatoriamente a bots y jugadores activos.' }
                            ].map((item) => {
                              const isEnabled = botSettings[item.key as keyof typeof botSettings];
                              return (
                                <div 
                                  key={item.key}
                                  onClick={() => {
                                    sounds.playClick();
                                    setBotSettings((prev: any) => ({ ...prev, [item.key]: !isEnabled }));
                                  }}
                                  className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                                    isEnabled 
                                      ? 'bg-cyan-500/[0.02] border-cyan-500/20' 
                                      : 'bg-black/25 border-white/5 hover:border-white/10'
                                  }`}
                                >
                                  <div className="space-y-0.5">
                                    <span className="text-[8.5px] font-bold text-white block uppercase leading-tight">{item.label}</span>
                                    <span className="text-[7px] text-gray-500 block leading-snug">{item.desc}</span>
                                  </div>
                                  <div className={`p-1 rounded-md border text-[8px] font-black tracking-widest shrink-0 ${
                                    isEnabled ? 'bg-cyan-500 text-black border-cyan-400' : 'bg-white/5 border-transparent text-gray-600'
                                  }`}>
                                    {isEnabled ? 'ON' : 'OFF'}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bot Console Output */}
                    <div className="p-4 bg-black/40 border border-white/5 rounded-2xl flex flex-col h-[280px]">
                      <div className="flex justify-between items-center mb-2 shrink-0">
                        <span className="text-[8px] font-mono text-cyan-400 font-black tracking-widest uppercase flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full bg-cyan-400 ${botSettings.isActive ? 'animate-ping' : ''}`}></span>
                          CONSOLA DE ACTIVIDADES DEL BOT ({botSettings.botName.toUpperCase()})
                        </span>
                        <button 
                          onClick={() => {
                            sounds.playError();
                            localStorage.setItem('asl_admin_bot_logs', JSON.stringify([]));
                            setBotLogs([]);
                            onAddNotification("Consola del Bot vaciada", "info");
                          }}
                          className="text-[7.5px] text-cyan-400 hover:underline flex items-center gap-0.5 cursor-pointer uppercase font-bold"
                        >
                          <RefreshCw size={8} /> Limpiar Historial
                        </button>
                      </div>

                      <div className="flex-1 overflow-y-auto space-y-1 font-mono text-[7.5px] text-cyan-500/80 pr-1">
                        {botLogs.length === 0 ? (
                          <div className="text-gray-600 italic uppercase">Esperando que el bot ejecute tareas en segundo plano (Ciclos de 45 segundos)...</div>
                        ) : (
                          botLogs.map((log, i) => (
                            <div key={i} className="border-l border-cyan-500/20 pl-1 py-0.5 leading-tight uppercase font-mono">{log}</div>
                          ))
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

            {/* Footer stamp */}
            <div className="p-3 bg-white/[0.01] border-t border-white/10 text-center shrink-0">
              <span className="text-[8px] text-gray-500 font-mono tracking-widest uppercase block">
                ALIAN LAB SENSE © 2026 SECURE TERMINAL • SYSTEM ENCRYPTED
              </span>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Dummy constant to avoid compiler error for missing import
const SignalOnline = () => null;
