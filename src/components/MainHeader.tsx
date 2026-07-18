/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Sparkles, Volume2, ShieldAlert } from 'lucide-react';
import { User, AdminSettings } from '../types';
import { sounds } from './SoundEffects';

interface MainHeaderProps {
  user: User;
  adminSettings: AdminSettings;
  onOpenAdmin: () => void;
  coinsDelta: number; // for coin collection visual sparkle animation
}

export default function MainHeader({
  user,
  adminSettings,
  onOpenAdmin,
  coinsDelta,
}: MainHeaderProps) {
  // Experience percentage
  const xpPercent = Math.min(100, Math.floor((user.experience / user.xpToNextLevel) * 100));

  return (
    <div className="w-full space-y-2 px-1" id="main-header-container">
      {/* Top Bar Logo & Stats */}
      <div className="flex items-center justify-between px-2 pt-2 gap-2">
        {/* Profile Avatar & Level */}
        <div className="flex items-center space-x-2 shrink-0">
          <div className="w-9 h-9 rounded-full border border-cyan-500 p-[1px] shadow-[0_0_10px_rgba(6,182,212,0.4)] overflow-hidden">
            <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-700 to-black flex items-center justify-center overflow-hidden">
              <img 
                src={user.avatarUrl} 
                alt="Avatar" 
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
          <div className="hidden xs:block text-left">
            <p className="text-[7.5px] text-gray-400 uppercase tracking-widest font-bold leading-none">Nivel Agente</p>
            <p className="text-xs font-black tracking-tight text-cyan-400 leading-tight">
              LVL {user.level} <span className="text-[8px] text-white opacity-40 ml-0.5">{user.level >= 4 ? 'ELITE' : 'MASTER'}</span>
            </p>
          </div>
        </div>
        
        {/* Logo centerpiece */}
        <div 
          onClick={() => { sounds.playClick(); }}
          className="text-center cursor-pointer select-none grow"
        >
          <h1 className="text-sm font-black tracking-tighter italic uppercase text-white">
            ALIAN<span className="text-cyan-500">SENSE</span><span className="text-white opacity-30">LAB</span>
          </h1>
        </div>

        {/* Coins and Admin Control */}
        <div className="flex items-center space-x-2 shrink-0">
          {/* Coins Badge */}
          <div className="relative">
            <motion.div 
              className="bg-white/5 border border-white/10 rounded-full px-2.5 py-1 backdrop-blur-md flex items-center space-x-1.5 cursor-pointer hover:bg-white/10 transition-colors"
              onClick={() => {
                sounds.playCoin();
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="w-2 h-2 bg-yellow-400 rounded-full shadow-[0_0_6px_rgba(250,204,21,0.8)]"></div>
              <span className="text-[10px] font-mono font-bold tracking-wider text-amber-400">
                {user.coins.toLocaleString()}
              </span>
            </motion.div>

            {/* Sparkle Floating Delta Animation */}
            <AnimatePresence>
              {coinsDelta !== 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  animate={{ opacity: 1, y: -25, scale: 1.2 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="absolute -top-3 right-0 text-xs font-mono font-bold text-amber-400 flex items-center space-x-0.5 pointer-events-none drop-shadow-[0_0_6px_rgba(245,158,11,0.6)]"
                >
                  <span>{coinsDelta > 0 ? `+${coinsDelta}` : coinsDelta}</span>
                  <span className="text-[9px]">💎</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Secure Admin Access key */}
          <button
            onClick={() => {
              sounds.playClick();
              onOpenAdmin();
            }}
            className="p-1.5 bg-white/5 border border-white/10 rounded-xl text-gray-500 hover:text-cyan-400 hover:border-cyan-500/30 transition-all active:scale-90"
            title="Consola de Administración"
          >
            <Shield size={13} />
          </button>
        </div>
      </div>

      {/* Marquee Ticker for Announcements */}
      {adminSettings.announcement && (
        <div className="w-full bg-cyan-950/20 border-y border-cyan-500/10 py-1 overflow-hidden relative flex items-center">
          <div className="absolute left-3 z-10 text-cyan-400 pl-1 pr-2 bg-[#0c0d13]">
            <Volume2 size={10} className="animate-bounce" />
          </div>
          <div className="whitespace-nowrap flex items-center min-w-full">
            <div className="inline-block animate-marquee font-sans text-[9px] font-semibold text-cyan-300/80 uppercase tracking-wider pl-8 select-none">
              {adminSettings.announcement} • {adminSettings.announcement} • {adminSettings.announcement}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
