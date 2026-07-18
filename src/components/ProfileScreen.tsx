/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, Copy, Check, ShieldCheck, Sparkles, BarChart2, Star, 
  Trash2, ExternalLink, Calendar, Award, Edit3, Image
} from 'lucide-react';
import { User, Sensitivity } from '../types';
import { sounds } from './SoundEffects';

interface ProfileScreenProps {
  user: User;
  onUpdateUser: (updated: Partial<User>) => void;
  favorites: Sensitivity[];
  onToggleFavorite: (id: string) => void;
  onDeleteSensitivity: (id: string) => void;
  onShareSensitivity: (item: Sensitivity) => void;
  onAddNotification: (message: string, type: 'success' | 'info' | 'warning' | 'coins') => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80', // Tech avatar 1
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80', // Tech avatar 2
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80', // Tech avatar 3
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&auto=format&fit=crop&q=80', // Tech avatar 4
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80', // Tech avatar 5
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80', // Tech avatar 6
];

export default function ProfileScreen({
  user,
  onUpdateUser,
  favorites,
  onToggleFavorite,
  onDeleteSensitivity,
  onShareSensitivity,
  onAddNotification,
}: ProfileScreenProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user.name);
  const [copied, setCopied] = useState(false);
  const [showAvatarSelector, setShowAvatarSelector] = useState(false);

  const handleCopyId = () => {
    sounds.playClick();
    navigator.clipboard.writeText(user.uniqueId);
    setCopied(true);
    onAddNotification("¡ID de Usuario copiado al portapapeles!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      sounds.playSuccess();
      onUpdateUser({ name: nameInput.trim() });
      setIsEditingName(false);
      onAddNotification("Nombre de usuario guardado", "success");
    }
  };

  const handleSelectAvatar = (url: string) => {
    sounds.playClick();
    onUpdateUser({ avatarUrl: url });
    setShowAvatarSelector(false);
    onAddNotification("Avatar de perfil actualizado", "success");
  };

  // XP ratio
  const xpPercent = Math.min(100, Math.floor((user.experience / user.xpToNextLevel) * 100));

  return (
    <div className="space-y-4 pb-6" id="profile-container">
      <div className="text-center py-1">
        <h2 className="text-base font-sans font-bold text-white tracking-wider">MI IDENTIDAD MILITAR</h2>
        <p className="text-[10px] text-gray-500 font-mono">LABORATORIO REGISTRADO Y ESTADÍSTICAS</p>
      </div>

      {/* Main Profile Card Layout with Glow effects */}
      <div className="p-4 bg-white/[0.02] border border-white/5 rounded-3xl relative overflow-hidden space-y-4">
        {/* Ambient backdrop flare */}
        <div className="absolute -left-10 -top-10 w-24 h-24 rounded-full bg-cyan-500/10 filter blur-xl"></div>
        <div className="absolute -right-10 -bottom-10 w-24 h-24 rounded-full bg-purple-500/10 filter blur-xl"></div>

        <div className="flex items-center space-x-4">
          {/* Editable Profile Avatar */}
          <div className="relative group shrink-0">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)] relative">
              <img 
                src={user.avatarUrl} 
                alt={user.name} 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
              {/* Overlay edit banner */}
              <button 
                onClick={() => { sounds.playClick(); setShowAvatarSelector(!showAvatarSelector); }}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
              >
                <Image size={14} className="text-cyan-400" />
              </button>
            </div>
            
            {/* Level label badge */}
            <div className="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-lg bg-cyan-500 text-black font-sans font-extrabold text-[9px] shadow shadow-cyan-500/30">
              Lvl {user.level}
            </div>
          </div>

          {/* Player details */}
          <div className="flex-1 min-w-0">
            {isEditingName ? (
              <form onSubmit={handleSaveName} className="flex items-center space-x-1.5">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={15}
                  className="bg-white/5 border border-cyan-500/30 rounded-lg px-2 py-0.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-sans w-28"
                  autoFocus
                />
                <button 
                  type="submit" 
                  className="p-1.5 bg-cyan-500 text-black rounded-lg text-[9px] font-bold cursor-pointer"
                >
                  SAVE
                </button>
              </form>
            ) : (
              <div className="flex items-center space-x-1.5">
                <h3 className="text-sm font-sans font-black text-white tracking-wide truncate">{user.name}</h3>
                <button 
                  onClick={() => { sounds.playClick(); setIsEditingName(true); }}
                  className="text-gray-400 hover:text-cyan-400 transition-colors"
                >
                  <Edit3 size={11} />
                </button>
              </div>
            )}

            {/* Unique Player military tag */}
            <div className="flex items-center space-x-1.5 mt-1.5">
              <span className="text-[10px] text-gray-500 font-mono tracking-wider truncate">ID: {user.uniqueId}</span>
              <button
                onClick={handleCopyId}
                className="p-1 bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:text-white transition-all active:scale-90 cursor-pointer"
              >
                {copied ? <Check size={10} className="text-cyan-400" /> : <Copy size={10} />}
              </button>
            </div>
          </div>
        </div>

        {/* Level Up Progress Meter */}
        <div className="space-y-1 pt-1.5 border-t border-white/5">
          <div className="flex justify-between items-center text-[9px] font-mono">
            <span className="text-gray-400 uppercase tracking-wide">Rango de Experiencia</span>
            <span className="text-cyan-400 font-bold">{user.experience} / {user.xpToNextLevel} XP</span>
          </div>
          <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${xpPercent}%` }}
              className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
            />
          </div>
        </div>
      </div>

      {/* Preset avatar selection drawer dialog */}
      <AnimatePresence>
        {showAvatarSelector && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 bg-white/[0.02] border border-cyan-500/10 rounded-2xl space-y-2 overflow-hidden"
          >
            <span className="text-[9px] text-gray-400 font-mono uppercase tracking-widest block">Seleccionar Logo Militar:</span>
            <div className="grid grid-cols-6 gap-2">
              {PRESET_AVATARS.map((av, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectAvatar(av)}
                  className="w-10 h-10 rounded-xl overflow-hidden border border-white/10 hover:border-cyan-400 transition-all active:scale-95 cursor-pointer shrink-0"
                >
                  <img src={av} alt="Avatar option" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grid Player Statistics */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl space-y-1">
          <span className="text-[8px] text-gray-500 font-mono uppercase tracking-widest block">Sensibilidades</span>
          <p className="text-lg font-mono font-bold text-white">{user.sensitivitiesCount}</p>
          <span className="text-[8px] text-cyan-400 font-sans block">GENERADAS TOTAL</span>
        </div>

        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl space-y-1">
          <span className="text-[8px] text-gray-500 font-mono uppercase tracking-widest block">Favoritas</span>
          <p className="text-lg font-mono font-bold text-white">{favorites.length}</p>
          <span className="text-[8px] text-purple-400 font-sans block">GUARDADAS CON ESTRELLA</span>
        </div>
      </div>

      {/* Favorites Listing container */}
      <div className="space-y-3">
        <div className="flex items-center space-x-1.5 pl-1">
          <Star size={13} className="text-amber-400 animate-pulse" />
          <h4 className="text-xs font-sans font-bold text-white uppercase tracking-wider">CONFIGURACIONES FAVORITAS</h4>
        </div>

        <div className="space-y-2.5 h-[32vh] overflow-y-auto pr-1">
          {favorites.length === 0 ? (
            <div className="p-10 border border-dashed border-white/5 rounded-2xl text-center space-y-1">
              <span className="text-[10px] text-gray-500 font-mono block">SIN CONFIGURACIONES FAVORITAS</span>
              <p className="text-[9px] text-gray-400 font-sans leading-tight">
                Marca sensibilidades con estrella para verlas recopiladas aquí rápidamente.
              </p>
            </div>
          ) : (
            favorites.map((item) => (
              <div 
                key={item.id}
                className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl flex flex-col space-y-2 relative"
              >
                {/* Lab tag badge */}
                <span className={`absolute top-3 right-3 text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                  item.lab === 'precision' 
                    ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' 
                    : item.lab === 'equilibrado'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : item.lab === 'velocidad'
                    ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}>
                  {item.lab.toUpperCase()}
                </span>

                <div className="space-y-0.5 pr-20">
                  <h5 className="text-[10px] font-sans font-bold text-white truncate leading-tight uppercase">
                    {item.name}
                  </h5>
                  <span className="text-[8px] text-gray-500 font-mono block leading-none">{item.date}</span>
                </div>

                {/* Condensed Specs display */}
                <div className="grid grid-cols-4 gap-1.5 py-1 text-center font-mono text-[9px] border-y border-white/5 bg-white/[0.01]">
                  <div>
                    <span className="text-gray-500 text-[8px] block leading-none">GRAL</span>
                    <span className="text-white font-bold">{item.general}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[8px] block leading-none">ROJO</span>
                    <span className="text-white font-bold">{item.redDot}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[8px] block leading-none">DPI</span>
                    <span className="text-cyan-400 font-bold">{item.dpi}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[8px] block leading-none">DISPARO</span>
                    <span className="text-purple-400 font-bold">{item.buttonSize}%</span>
                  </div>
                </div>

                {/* Card Controls */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[8px] font-mono text-gray-500">OPTIMIZADO</span>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => { sounds.playClick(); onToggleFavorite(item.id); }}
                      className="p-1 bg-white/5 border border-white/10 rounded-lg text-amber-400 hover:text-gray-400 transition-colors cursor-pointer"
                      title="Quitar favorita"
                    >
                      <Star size={10} className="fill-amber-400" />
                    </button>
                    
                    <button
                      onClick={() => onShareSensitivity(item)}
                      className="p-1 bg-white/5 border border-white/10 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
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
    </div>
  );
}
