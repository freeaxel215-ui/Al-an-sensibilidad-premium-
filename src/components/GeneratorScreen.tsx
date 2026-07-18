/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, Copy, Check, Star, Trash2, ExternalLink, RefreshCw, Sparkles, 
  Target, ShieldCheck, Heart, AlertTriangle, Share2, Eye, X, Send, Mail,
  Smartphone, ChevronRight, Award, Flame, Sliders, Settings
} from 'lucide-react';
import { Sensitivity, User, AdminSettings } from '../types';
import { sounds } from './SoundEffects';

interface GeneratorScreenProps {
  user: User;
  onUpdateUser: (updated: Partial<User>) => void;
  activeLab: 'precision' | 'equilibrado' | 'velocidad' | 'experimental';
  adminSettings: AdminSettings;
  sensitivities: Sensitivity[];
  onAddSensitivity: (item: Sensitivity) => void;
  onToggleFavorite: (id: string) => void;
  onDeleteSensitivity: (id: string) => void;
  onAddNotification: (message: string, type: 'success' | 'info' | 'warning' | 'coins') => void;
  // Shared share states
  activeShareItem: Sensitivity | null;
  onSetActiveShareItem: (item: Sensitivity | null) => void;
}

const TECH_PREFIXES = ['ALIAN', 'KRONOS', 'OMEGA', 'SIGMA', 'DELTA', 'ZERO', 'NEXUS', 'VORTEX', 'APEX', 'NEO'];
const TECH_SUFFIXES = ['PRO', 'X', '9', 'V2', 'ULTRA', 'HYBRID', 'SHIELD', 'ALPHA', 'MAX', 'SENSE'];

export default function GeneratorScreen({
  user,
  onUpdateUser,
  activeLab,
  adminSettings,
  sensitivities,
  onAddSensitivity,
  onToggleFavorite,
  onDeleteSensitivity,
  onAddNotification,
  activeShareItem,
  onSetActiveShareItem,
}: GeneratorScreenProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newlyGenerated, setNewlyGenerated] = useState<Sensitivity | null>(null);

  // Selector states
  const [selectedBrandId, setSelectedBrandId] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'baja' | 'media' | 'alta'>('media');

  // Load list of brands from settings
  const brandsList = adminSettings.brands || [];
  const selectedBrand = brandsList.find(b => b.id === selectedBrandId);

  // Change default category if 'media' is deactivated
  useEffect(() => {
    if (adminSettings?.categories) {
      if (adminSettings.categories.media?.active) {
        setSelectedCategory('media');
      } else if (adminSettings.categories.baja?.active) {
        setSelectedCategory('baja');
      } else if (adminSettings.categories.alta?.active) {
        setSelectedCategory('alta');
      }
    }
  }, [adminSettings]);

  // Math settings generator based on Lab and Category Settings
  const generateValues = (): Sensitivity => {
    const randomRange = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
    
    // Naming
    const prefix = TECH_PREFIXES[Math.floor(Math.random() * TECH_PREFIXES.length)];
    const suffix = TECH_SUFFIXES[Math.floor(Math.random() * TECH_SUFFIXES.length)];
    const name = `${prefix} ${suffix} ${randomRange(10, 99)}`;

    // Category and Labs configurations
    const categoryConfig = adminSettings?.categories?.[selectedCategory];
    const labConfig = adminSettings?.labs?.[activeLab];

    const minVal = categoryConfig?.minVal ?? 40;
    const maxVal = categoryConfig?.maxVal ?? 200;

    // Range-clamped parameters
    const general = randomRange(minVal, maxVal);
    const redDot = randomRange(minVal, maxVal);
    const scope2x = randomRange(minVal, maxVal);
    const scope4x = randomRange(minVal, maxVal);
    const sniper = randomRange(Math.max(10, minVal - 30), Math.min(200, maxVal - 10));
    const freeLook = randomRange(minVal, maxVal);

    // DPI clamped by active lab
    const dpi = randomRange(labConfig?.minDpi ?? 400, labConfig?.maxDpi ?? 1000);
    
    const buttonSize = randomRange(38, 62);
    const pointerSpeed = randomRange(3, 10);
    const suppressor = Math.random() > 0.4 ? `${randomRange(70, 100)}% - Activado` : 'Desactivado';

    return {
      id: `asl-${Date.now()}-${randomRange(100, 999)}`,
      name,
      date: new Date().toLocaleDateString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      general,
      redDot,
      scope2x,
      scope4x,
      sniper,
      freeLook,
      dpi,
      buttonSize,
      suppressor,
      pointerSpeed,
      lab: activeLab,
      favorite: false,
      device: user.deviceSelected || 'Calibrado General',
      category: selectedCategory
    };
  };

  const handleSelectDevice = () => {
    if (!selectedBrandId || !selectedModel) {
      sounds.playError();
      onAddNotification("Por favor selecciona marca y modelo", "warning");
      return;
    }
    sounds.playSuccess();
    const deviceFull = `${selectedBrand.name} ${selectedModel}`;
    onUpdateUser({ deviceSelected: deviceFull });
    onAddNotification(`Dispositivo configurado: ${deviceFull}`, "success");
  };

  const handleChangeDeviceRequest = () => {
    sounds.playClick();
    onUpdateUser({ deviceSelected: '' });
    setSelectedBrandId('');
    setSelectedModel('');
  };

  const handleGenerate = () => {
    // Check if device is selected
    if (!user.deviceSelected) {
      sounds.playError();
      onAddNotification("DEBES SELECCIONAR TU DISPOSITIVO ANTES DE GENERAR.", "warning");
      return;
    }

    // Check category settings and cost
    const categoryConfig = adminSettings?.categories?.[selectedCategory];
    if (!categoryConfig || !categoryConfig.active) {
      sounds.playError();
      onAddNotification("ESTA CATEGORÍA NO ESTÁ ACTIVA.", "warning");
      return;
    }

    const cost = categoryConfig.cost;
    if (user.coins < cost) {
      sounds.playError();
      onAddNotification(`MONEDAS INSUFICIENTES. NECESITAS ${cost} COINS PARA LA CATEGORÍA ${selectedCategory.toUpperCase()}.`, "warning");
      return;
    }

    // Play scanning effects and begin simulation
    sounds.playLaserScan();
    setIsScanning(true);
    setNewlyGenerated(null);

    // Deduct coins and update XP
    const remainingCoins = user.coins - cost;
    const gainedXp = 25 * adminSettings.multiplier;
    let newExperience = user.experience + gainedXp;
    let newLevel = user.level;
    let newXpToNextLevel = user.xpToNextLevel;

    if (newExperience >= newXpToNextLevel) {
      newExperience -= newXpToNextLevel;
      newLevel += 1;
      newXpToNextLevel = Math.floor(newXpToNextLevel * 1.5);
      
      // Delay level up notification slightly so scanning isn't interrupted
      setTimeout(() => {
        sounds.playSuccess();
        onAddNotification(`⭐ ¡HAS SUBIDO AL NIVEL ${newLevel}! Rango Militar Mejorado`, "success");
      }, 1500);
    }

    onUpdateUser({
      coins: remainingCoins,
      experience: Math.floor(newExperience),
      level: newLevel,
      xpToNextLevel: newXpToNextLevel,
      sensitivitiesCount: user.sensitivitiesCount + 1,
    });

    // Settle scanning after 1.4 seconds
    setTimeout(() => {
      const sensitivity = generateValues();
      onAddSensitivity(sensitivity);
      setNewlyGenerated(sensitivity);
      setIsScanning(false);
      sounds.playSuccess();
      onAddNotification(`¡SENS ${categoryConfig.name.toUpperCase()} INTEGRADA CON ÉXITO!`, "success");
    }, 1400);
  };

  const handleCopyText = (item: Sensitivity) => {
    sounds.playClick();
    const text = `🎯 ALIAN SENSE LAB - CONFIG: ${item.name}
📱 Dispositivo: ${item.device || 'Calibrado General'}
🧪 Laboratorio: ${item.lab.toUpperCase()}
⚡ Sensibilidad: ${item.category ? item.category.toUpperCase() : 'PERSONALIZADA'}
DPI: ${item.dpi} | Botón: ${item.buttonSize}%
General: ${item.general} | Red Dot: ${item.redDot}
Mira 2x: ${item.scope2x} | Mira 4x: ${item.scope4x}
Francotirador: ${item.sniper} | Cámara: ${item.freeLook}
Velocidad Puntero: ${item.pointerSpeed}/10
Supresor: ${item.suppressor}`;

    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    onAddNotification("¡Parámetros copiados al portapapeles!", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleFav = (id: string) => {
    sounds.playClick();
    onToggleFavorite(id);
    const item = sensitivities.find(s => s.id === id);
    if (item) {
      onAddNotification(
        item.favorite ? "Eliminado de favoritas" : "Agregado a favoritas ⭐", 
        item.favorite ? "info" : "success"
      );
    }
  };

  const handleShareClick = (item: Sensitivity) => {
    sounds.playClick();
    onSetActiveShareItem(item);
  };

  const getLabColorClass = (lab: string) => {
    switch (lab) {
      case 'precision': return 'text-cyan-400 border-cyan-500/20 bg-cyan-500/10';
      case 'equilibrado': return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10';
      case 'velocidad': return 'text-purple-400 border-purple-500/20 bg-purple-500/10';
      default: return 'text-amber-400 border-amber-500/20 bg-amber-500/10';
    }
  };

  return (
    <div className="space-y-4 pb-4" id="generator-screen-root">
      
      {/* 1. DEVICE SELECTOR WIDGET */}
      <div className="p-4 bg-white/[0.01] border border-white/5 rounded-3xl relative overflow-hidden">
        {user.deviceSelected ? (
          /* Calibrated device active badge */
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-2xl border border-cyan-500/20 animate-pulse">
                <Smartphone size={18} />
              </div>
              <div>
                <p className="text-[8px] font-mono text-cyan-400 uppercase tracking-widest leading-none">DISPOSITIVO CALIBRADO</p>
                <h4 className="text-xs font-sans font-black text-white uppercase mt-1 leading-none">{user.deviceSelected}</h4>
              </div>
            </div>
            <button 
              onClick={handleChangeDeviceRequest}
              className="text-[8.5px] font-sans font-black text-gray-400 hover:text-white uppercase px-3 py-1.5 bg-white/5 rounded-xl border border-white/10 transition-colors cursor-pointer"
            >
              Cambiar
            </button>
          </div>
        ) : (
          /* Locked device selector interface */
          <div className="space-y-3.5">
            <div className="flex items-center space-x-2">
              <AlertTriangle size={15} className="text-amber-400 animate-bounce" />
              <div>
                <h4 className="text-[10px] font-black text-white uppercase tracking-wider">SELECCIONA TU DISPOSITIVO</h4>
                <p className="text-[8px] text-gray-400">Requerido para sincronizar coeficientes de pantalla y DPI de combate.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Brand Select */}
              <div className="space-y-1">
                <label className="text-[7.5px] font-bold text-gray-500 uppercase font-mono">Marca</label>
                <select
                  value={selectedBrandId}
                  onChange={(e) => { sounds.playClick(); setSelectedBrandId(e.target.value); setSelectedModel(''); }}
                  className="w-full p-2 bg-black/60 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="" className="bg-[#0c0d12]">Seleccionar...</option>
                  {brandsList.map(b => (
                    <option key={b.id} value={b.id} className="bg-[#0c0d12]">{b.name}</option>
                  ))}
                </select>
              </div>

              {/* Model Select */}
              <div className="space-y-1">
                <label className="text-[7.5px] font-bold text-gray-500 uppercase font-mono">Modelo</label>
                <select
                  value={selectedModel}
                  onChange={(e) => { sounds.playClick(); setSelectedModel(e.target.value); }}
                  className="w-full p-2 bg-black/60 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500/50"
                  disabled={!selectedBrandId}
                >
                  <option value="" className="bg-[#0c0d12]">Seleccionar...</option>
                  {selectedBrand?.models.map((m, idx) => (
                    <option key={idx} value={m} className="bg-[#0c0d12]">{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={handleSelectDevice}
              disabled={!selectedBrandId || !selectedModel}
              className={`w-full py-2 bg-cyan-500 text-black font-sans font-black text-[10px] tracking-wider uppercase rounded-xl flex items-center justify-center gap-1 transition-all ${
                (!selectedBrandId || !selectedModel) ? 'opacity-40 cursor-not-allowed' : 'hover:bg-cyan-400 cursor-pointer shadow-lg shadow-cyan-500/10'
              }`}
            >
              CONFIRMAR CALIBRACIÓN <ChevronRight size={12} />
            </button>
          </div>
        )}
      </div>

      {/* 2. CATEGORY SELECTOR (Baja, Media, Alta) */}
      {user.deviceSelected && (
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-3xl space-y-2">
          <div className="flex justify-between items-center px-1">
            <span className="text-[8.5px] font-black text-gray-400 uppercase tracking-wider">Categoría de Sensibilidad</span>
            <span className="text-[8px] font-mono text-cyan-400">Coeficientes dinámicos</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(['baja', 'media', 'alta'] as const).map((catId) => {
              const cat = adminSettings?.categories?.[catId];
              const isSelected = selectedCategory === catId;
              const isActive = cat?.active !== false;

              return (
                <button
                  key={catId}
                  onClick={() => {
                    if (isActive) {
                      sounds.playClick();
                      setSelectedCategory(catId);
                    } else {
                      onAddNotification("ESTA CATEGORÍA ESTÁ DESACTIVADA POR EL ADMIN.", "warning");
                    }
                  }}
                  disabled={!isActive}
                  className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center text-center transition-all ${
                    !isActive 
                      ? 'opacity-30 cursor-not-allowed bg-black/40 border-transparent'
                      : isSelected
                        ? 'bg-cyan-500/10 border-cyan-500/40 shadow-inner scale-[1.02]'
                        : 'bg-white/[0.01] border-white/5 hover:bg-white/5 hover:border-white/10 cursor-pointer'
                  }`}
                >
                  <span className={`text-[10px] font-black uppercase ${isSelected ? 'text-cyan-400' : 'text-gray-300'}`}>{cat?.name || catId}</span>
                  <span className="text-[8px] font-mono text-amber-400 font-bold mt-1">{cat?.cost ?? 50} 💎</span>
                  <span className="text-[7px] text-gray-500 font-mono mt-0.5 uppercase">Rango: {cat?.minVal}-{cat?.maxVal}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Huge pulsating trigger button */}
      <div className="flex flex-col items-center py-4 relative">
        {/* Atmospheric Ambient Lights specifically for active center */}
        <div className="absolute w-48 h-48 bg-cyan-600/10 rounded-full blur-[60px] top-0 left-10 pointer-events-none -z-10 animate-pulseGlow"></div>
        <div className="absolute w-48 h-48 bg-purple-600/10 rounded-full blur-[60px] bottom-0 right-10 pointer-events-none -z-10"></div>

        <AnimatePresence mode="wait">
          {!isScanning && !newlyGenerated ? (
            /* Normal Idle state huge button */
            <div className="flex flex-col items-center text-center">
              <div className="mb-4">
                <span className={`px-3 py-1 rounded-full text-[9px] uppercase tracking-[0.25em] font-bold border ${
                  user.deviceSelected 
                    ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' 
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                }`}>
                  {user.deviceSelected ? 'Listo para calibración' : 'Esperando Dispositivo 📱'}
                </span>
              </div>

              <div className="relative p-6 group">
                {/* Ambient glow backing */}
                <div className="absolute inset-0 bg-cyan-500/20 rounded-full blur-3xl opacity-50 group-hover:opacity-85 transition-opacity duration-500"></div>
                
                <motion.button
                  key="btn-normal"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleGenerate}
                  className={`relative w-44 h-44 rounded-full bg-black border shadow-[0_0_50px_-10px_rgba(6,182,212,0.65)] hover:shadow-[0_0_60px_-5px_rgba(6,182,212,0.8)] cursor-pointer select-none flex flex-col items-center justify-center transition-all duration-300 ${
                    user.deviceSelected ? 'border-cyan-500/50' : 'border-rose-500/40 opacity-70'
                  }`}
                >
                  {/* Dashed spinning outer circle */}
                  <div className="absolute inset-3 border border-cyan-500/15 rounded-full border-dashed animate-spin-slow"></div>

                  <p className="text-gray-400 text-[8px] uppercase tracking-widest mb-1.5 font-mono font-bold">
                    Costo: {adminSettings?.categories?.[selectedCategory]?.cost ?? 50} Coins
                  </p>
                  
                  <h2 className="text-sm font-black text-white tracking-tighter leading-snug italic uppercase text-center">
                    GENERAR<br/>
                    <span className="text-cyan-500">SENSIBILIDAD</span>
                  </h2>

                  {/* Decorative glowing pulse indicator */}
                  <div className="mt-3 w-10 h-0.5 bg-cyan-500 rounded-full shadow-[0_0_8px_#06b6d4]"></div>
                </motion.button>
              </div>
            </div>
          ) : isScanning ? (
            /* High Tech Scanning/Radar screen overlay inside frame */
            <motion.div
              key="btn-scanning"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm h-48 rounded-2xl bg-black/40 border border-cyan-500/30 relative overflow-hidden flex flex-col items-center justify-center p-4"
            >
              {/* Laser sweeping beam line */}
              <motion.div 
                className="absolute left-0 right-0 h-[2px] bg-cyan-400 shadow-[0_0_12px_#06b6d4] z-10"
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              />

              <div className="space-y-2 text-center relative z-20">
                <RefreshCw size={24} className="text-cyan-400 animate-spin mx-auto" />
                <h3 className="text-xs font-mono font-bold text-white tracking-widest animate-pulse uppercase">INTEGRANDO ALGORITMO...</h3>
                <p className="text-[9px] text-cyan-400/70 font-mono tracking-widest">DISPOSITIVO: {user.deviceSelected?.toUpperCase()}</p>
                
                {/* Digital slots ticker emulation */}
                <div className="flex justify-center space-x-2 font-mono text-[10px] text-gray-500 pt-1">
                  <span>DPI... {Math.floor(Math.random() * 200 + 400)}</span>
                  <span>GRAL... {Math.floor(Math.random() * 100 + 50)}</span>
                  <span>SYNC... 100%</span>
                </div>
              </div>
            </motion.div>
          ) : (
            /* Scanning result view */
            <motion.div
              key="btn-result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-sm p-4 bg-[#0a0d16]/95 border border-cyan-500/40 rounded-3xl shadow-[0_0_30px_rgba(6,182,212,0.15)] relative"
            >
              <button 
                onClick={() => { sounds.playClick(); setNewlyGenerated(null); }}
                className="absolute top-4 right-4 p-1.5 bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X size={14} />
              </button>

              <div className="text-center pb-2 border-b border-white/5 mb-3">
                <span className="text-[8px] font-mono text-cyan-400 uppercase tracking-widest animate-pulse block">NUEVA CONFIGURACIÓN INTEGRADA</span>
                <h4 className="text-xs font-sans font-black text-white tracking-wider mt-1 uppercase">{newlyGenerated?.name}</h4>
                <p className="text-[8px] text-gray-400 mt-1 uppercase font-bold">{newlyGenerated?.device}</p>
              </div>

              {/* Grid Values displaying generated attributes */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="space-y-2">
                  {[
                    { label: 'General', val: newlyGenerated?.general },
                    { label: 'Punto Rojo', val: newlyGenerated?.redDot },
                    { label: 'Mira 2x', val: newlyGenerated?.scope2x },
                    { label: 'Mira 4x', val: newlyGenerated?.scope4x },
                  ].map((stat) => (
                    <div key={stat.label} className="p-2 bg-white/[0.01] border border-white/5 rounded-xl flex justify-between items-center text-[10px]">
                      <span className="text-gray-400 font-sans">{stat.label}</span>
                      <span className="font-mono font-bold text-white">{stat.val}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="p-2 bg-cyan-500/5 border border-cyan-500/10 rounded-xl flex justify-between items-center text-[10px]">
                    <span className="text-cyan-400/80 font-sans">DPI</span>
                    <span className="font-mono font-bold text-cyan-400">{newlyGenerated?.dpi}</span>
                  </div>

                  <div className="p-2 bg-purple-500/5 border border-purple-500/10 rounded-xl flex justify-between items-center text-[10px]">
                    <span className="text-purple-400/80 font-sans">Disparo</span>
                    <span className="font-mono font-bold text-purple-400">{newlyGenerated?.buttonSize}%</span>
                  </div>

                  <div className="p-2 bg-white/[0.01] border border-white/5 rounded-xl flex justify-between items-center text-[10px]">
                    <span className="text-gray-400 font-sans">Vel. Puntero</span>
                    <span className="font-mono font-bold text-white">{newlyGenerated?.pointerSpeed}/10</span>
                  </div>

                  <div className="p-2 bg-white/[0.01] border border-white/5 rounded-xl flex flex-col items-start text-[10px] space-y-0.5">
                    <span className="text-gray-500 font-sans text-[8px] leading-none uppercase">Supresor</span>
                    <span className="font-mono font-bold text-white truncate w-full">{newlyGenerated?.suppressor}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons for New Generated item */}
              <div className="flex gap-2.5">
                <button
                  onClick={() => handleCopyText(newlyGenerated!)}
                  className="flex-1 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/30 text-white font-sans font-bold text-[10px] tracking-wide flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                >
                  {copiedId === newlyGenerated?.id ? <Check size={12} className="text-cyan-400" /> : <Copy size={12} />}
                  COPIAR
                </button>

                <button
                  onClick={() => handleToggleFav(newlyGenerated!.id)}
                  className="py-2 px-3.5 rounded-xl bg-white/5 border border-white/10 text-amber-400 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                >
                  <Star size={14} className={newlyGenerated?.favorite ? 'fill-amber-400' : ''} />
                </button>

                <button
                  onClick={() => handleShareClick(newlyGenerated!)}
                  className="py-2 px-3.5 rounded-xl bg-white/5 border border-white/10 text-cyan-400 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                >
                  <Share2 size={14} />
                </button>

                <button
                  onClick={() => { sounds.playClick(); setNewlyGenerated(null); }}
                  className="py-2 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-bold text-[10px] tracking-wide active:scale-95 transition-all cursor-pointer"
                >
                  CERRAR
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Historial of generated sensitivities listing */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between pl-1">
          <div className="flex items-center space-x-1.5">
            <Target size={13} className="text-purple-400" />
            <h4 className="text-xs font-sans font-bold text-white uppercase tracking-wider">HISTORIAL DE SENSIVILIDADES</h4>
          </div>
          <span className="text-[9px] text-gray-500 font-mono">REGISTROS: {sensitivities.length}</span>
        </div>

        <div className="space-y-3 max-h-[36vh] overflow-y-auto pr-1">
          {sensitivities.length === 0 ? (
            <div className="p-12 border border-dashed border-white/5 rounded-3xl text-center space-y-1.5 bg-white/[0.005]">
              <span className="text-[10px] text-gray-500 font-mono block uppercase">Historial Vacío</span>
              <p className="text-[9px] text-gray-400 font-sans leading-tight">
                Toca el botón enorme "Generar Sensibilidad" arriba para iniciar el escaneo de configuraciones.
              </p>
            </div>
          ) : (
            sensitivities.map((item) => (
              <div 
                key={item.id}
                className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl flex flex-col space-y-2.5 hover:border-white/10 transition-all"
              >
                {/* Header card details */}
                <div className="flex justify-between items-start">
                  <div className="space-y-0.5">
                    <h5 className="text-[11px] font-sans font-bold text-white tracking-wide uppercase leading-tight">{item.name}</h5>
                    <span className="text-[8px] text-gray-500 font-mono leading-none">{item.date} • {item.device || 'Calibrado General'}</span>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    {item.category && (
                      <span className={`text-[7px] font-mono font-bold px-1.5 py-0.5 rounded uppercase border border-amber-500/20 bg-amber-500/10 text-amber-400`}>
                        {item.category}
                      </span>
                    )}
                    <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded border leading-none ${getLabColorClass(item.lab)}`}>
                      LAB {item.lab.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Stat numbers display */}
                <div className="grid grid-cols-4 gap-1 py-1.5 border-y border-white/5 bg-white/[0.01] text-center font-mono text-[9px] text-gray-400">
                  <div>
                    <span className="text-[7.5px] text-gray-500 block leading-none mb-0.5 uppercase">General</span>
                    <span className="text-white font-bold">{item.general}</span>
                  </div>
                  <div>
                    <span className="text-[7.5px] text-gray-500 block leading-none mb-0.5 uppercase">Punto Rojo</span>
                    <span className="text-white font-bold">{item.redDot}</span>
                  </div>
                  <div>
                    <span className="text-[7.5px] text-gray-500 block leading-none mb-0.5 uppercase">DPI</span>
                    <span className="text-cyan-400 font-bold">{item.dpi}</span>
                  </div>
                  <div>
                    <span className="text-[7.5px] text-gray-500 block leading-none mb-0.5 uppercase">Disparo</span>
                    <span className="text-purple-400 font-bold">{item.buttonSize}%</span>
                  </div>
                </div>

                {/* Card footer controls */}
                <div className="flex items-center justify-between text-[9px]">
                  <span className="text-[8px] text-gray-500 font-mono">SUPRESOR: {item.suppressor.split(' - ')[0]}</span>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleToggleFav(item.id)}
                      className="p-1 bg-white/5 border border-white/10 rounded-lg text-amber-400 hover:text-gray-200 transition-colors cursor-pointer"
                      title="Destacar"
                    >
                      <Star size={10} className={item.favorite ? 'fill-amber-400' : ''} />
                    </button>

                    <button
                      onClick={() => handleCopyText(item)}
                      className="p-1 bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
                      title="Copiar parámetros"
                    >
                      {copiedId === item.id ? <Check size={10} className="text-cyan-400" /> : <Copy size={10} />}
                    </button>

                    <button
                      onClick={() => handleShareClick(item)}
                      className="p-1 bg-white/5 border border-white/10 rounded-lg text-cyan-400 hover:text-white transition-colors cursor-pointer"
                      title="Compartir"
                    >
                      <ExternalLink size={10} />
                    </button>

                    <button
                      onClick={() => { sounds.playError(); onDeleteSensitivity(item.id); }}
                      className="p-1 bg-white/5 border border-white/10 rounded-lg text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                      title="Eliminar"
                    >
                      <Trash2 size={10} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Share drawer popup simulated menu */}
      <AnimatePresence>
        {activeShareItem && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onSetActiveShareItem(null)}
            className="fixed inset-0 z-50 bg-[#040508]/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs p-5 bg-[#0b0c11] border border-cyan-500/20 rounded-3xl space-y-4 shadow-[0_0_40px_rgba(0,0,0,0.8)] relative"
            >
              <button 
                onClick={() => onSetActiveShareItem(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>

              <div className="text-center">
                <h4 className="text-xs font-sans font-extrabold text-white uppercase tracking-widest">Compartir Configuración</h4>
                <p className="text-[9px] text-gray-500 font-mono mt-1 uppercase">{activeShareItem.name}</p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: 'WhatsApp', color: 'hover:bg-emerald-500/10 hover:border-emerald-500/40 text-emerald-400', icon: Send },
                  { name: 'Instagram', color: 'hover:bg-pink-500/10 hover:border-pink-500/40 text-pink-400', icon: Target },
                  { name: 'Telegram', color: 'hover:bg-blue-500/10 hover:border-blue-500/40 text-blue-400', icon: Send },
                  { name: 'TikTok', color: 'hover:bg-cyan-500/10 hover:border-cyan-500/40 text-cyan-400', icon: Zap },
                ].map((channel) => {
                  const Icon = channel.icon;
                  return (
                    <button
                      key={channel.name}
                      onClick={() => {
                        sounds.playSuccess();
                        onSetActiveShareItem(null);
                        onAddNotification(`¡Enlace compartido en ${channel.name}!`, "success");
                      }}
                      className={`p-3 rounded-2xl border border-white/5 bg-white/[0.01] flex flex-col items-center justify-center space-y-1.5 text-xs font-sans font-bold cursor-pointer transition-all active:scale-95 ${channel.color}`}
                    >
                      <Icon size={16} />
                      <span>{channel.name}</span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  handleCopyText(activeShareItem);
                  onSetActiveShareItem(null);
                }}
                className="w-full py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Copy size={12} />
                COPIAR ENLACE DIRECTO
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
