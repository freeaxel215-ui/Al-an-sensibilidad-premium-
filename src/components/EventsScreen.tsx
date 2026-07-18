/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Calendar, Clock, Trophy, Sparkles, Check, ChevronRight, Gift } from 'lucide-react';
import { Mission, Event, User, AdminSettings } from '../types';
import { sounds } from './SoundEffects';

interface EventsScreenProps {
  user: User;
  onUpdateUser: (updated: Partial<User>) => void;
  missions: Mission[];
  onClaimMission: (missionId: string) => void;
  onAddNotification: (message: string, type: 'success' | 'info' | 'warning' | 'coins') => void;
  coinsDelta: number;
  setCoinsDelta: (delta: number) => void;
  adminSettings: AdminSettings;
}

export default function EventsScreen({
  user,
  onUpdateUser,
  missions,
  onClaimMission,
  onAddNotification,
  coinsDelta,
  setCoinsDelta,
  adminSettings,
}: EventsScreenProps) {
  const [dailyClaimed, setDailyClaimed] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');

  // Daily claim check on load
  useEffect(() => {
    const lastClaim = localStorage.getItem('asl_last_daily_claim');
    if (lastClaim) {
      const diff = Date.now() - Number(lastClaim);
      const dayMs = 24 * 60 * 60 * 1000;
      if (diff < dayMs) {
        setDailyClaimed(true);
        // Calculate remaining countdown
        const remaining = dayMs - diff;
        updateTimeLeft(remaining);
      }
    }
  }, []);

  // Countdown interval
  useEffect(() => {
    if (!dailyClaimed) return;

    const interval = setInterval(() => {
      const lastClaim = localStorage.getItem('asl_last_daily_claim');
      if (lastClaim) {
        const diff = Date.now() - Number(lastClaim);
        const dayMs = 24 * 60 * 60 * 1000;
        if (diff >= dayMs) {
          setDailyClaimed(false);
          clearInterval(interval);
        } else {
          updateTimeLeft(dayMs - diff);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [dailyClaimed]);

  const updateTimeLeft = (ms: number) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);
    setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
  };

  const handleDailyClaim = () => {
    if (dailyClaimed) {
      sounds.playError();
      return;
    }

    sounds.playSuccess();
    localStorage.setItem('asl_last_daily_claim', Date.now().toString());
    setDailyClaimed(true);
    
    // Add coins
    const claimAmount = 150;
    setCoinsDelta(claimAmount);
    onUpdateUser({ coins: user.coins + claimAmount });
    
    // reset animation delta shortly
    setTimeout(() => setCoinsDelta(0), 1000);

    onAddNotification("¡Recompensa Diaria Reclamada! +150 COINS", "coins");
  };

  const handleClaimMissionReward = (mission: Mission) => {
    if (!mission.completed || mission.claimed) {
      sounds.playError();
      return;
    }
    
    sounds.playCoin();
    setCoinsDelta(mission.reward);
    onClaimMission(mission.id);

    // reset delta
    setTimeout(() => setCoinsDelta(0), 1000);
  };

  return (
    <div className="space-y-4 pb-6" id="events-container">
      <div className="text-center py-1">
        <h2 className="text-base font-sans font-bold text-white tracking-wider">EVENTOS Y MISIONES</h2>
        <p className="text-[10px] text-gray-500 font-mono">CONSIGUE COINS GRATIS Y POTENCIA TU RANGO</p>
      </div>

      {/* Daily Claim Reward Portal Card */}
      <div className="relative p-4 rounded-3xl overflow-hidden border border-amber-500/20 bg-gradient-to-b from-amber-500/[0.03] to-transparent shadow-[0_0_20px_rgba(245,158,11,0.05)]">
        {/* Decorative corner lights */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500 opacity-5 rounded-full filter blur-xl"></div>
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20">
              <Gift size={18} className="animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs font-sans font-extrabold text-white">RECOMPENSA DIARIA</h3>
              <p className="text-[8px] font-mono text-amber-400">DISPONIBLE CADA 24 HORAS</p>
            </div>
          </div>
          
          <div className="text-right">
            <span className="text-[11px] font-mono font-black text-amber-400 block">+150 💎</span>
            <span className="text-[8px] text-gray-400 font-sans block">Coins Gratis</span>
          </div>
        </div>

        {dailyClaimed ? (
          <div className="space-y-2">
            <div className="w-full py-2.5 rounded-xl bg-white/5 border border-white/5 text-center text-xs font-mono text-gray-400 flex items-center justify-center gap-1.5">
              <Clock size={12} className="animate-spin" />
              SIGUIENTE RECLAMO EN: <span className="text-white font-bold">{timeLeft}</span>
            </div>
          </div>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleDailyClaim}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-sans font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Sparkles size={13} className="animate-spin" style={{ animationDuration: '3s' }} />
            RECLAMAR RECOMPENSA DIARIA
          </motion.button>
        )}
      </div>

      {/* Active Events / Promotional banners from AdminSettings */}
      <div className="space-y-2">
        <div className="flex items-center space-x-1.5 pl-1">
          <Calendar size={13} className="text-purple-400" />
          <h4 className="text-[10px] font-sans font-bold text-white uppercase tracking-wider">EVENTOS ACTIVOS DEL LABORATORIO</h4>
        </div>

        {adminSettings?.events && adminSettings.events.filter(e => e.active).length > 0 ? (
          adminSettings.events.filter(e => e.active).map((ev) => (
            <div 
              key={ev.id}
              className="p-3 bg-gradient-to-r from-purple-950/15 via-transparent to-transparent border border-purple-500/15 rounded-2xl flex flex-col space-y-1 relative overflow-hidden"
            >
              <div className="flex justify-between items-center text-[8px] font-mono">
                <span className="text-purple-400 font-bold tracking-wider uppercase">PROGRAMADO</span>
                <span className="text-gray-500">{ev.duration}</span>
              </div>
              <h5 className="text-xs font-sans font-extrabold text-white uppercase tracking-wide">{ev.title}</h5>
              <p className="text-[9px] text-gray-400 font-sans leading-tight">{ev.description}</p>
              
              {/* Reward claimable directly */}
              <div className="flex justify-between items-center pt-1 mt-1">
                <span className="text-[9px] font-mono text-amber-400 font-bold bg-amber-500/5 px-2 py-0.5 rounded border border-amber-500/10">Recompensa: +{ev.rewardCoins} Coins 💎</span>
                <button
                  onClick={() => {
                    sounds.playSuccess();
                    setCoinsDelta(ev.rewardCoins);
                    onUpdateUser({ coins: user.coins + ev.rewardCoins });
                    onAddNotification(`¡Recompensa del evento ${ev.title} cobrada!`, "coins");
                    setTimeout(() => setCoinsDelta(0), 1000);
                  }}
                  className="py-1 px-2.5 bg-purple-600 hover:bg-purple-500 text-white font-sans font-bold text-[8.5px] uppercase rounded-lg cursor-pointer transition-all active:scale-95 shadow-md shadow-purple-600/10"
                >
                  Cobrar
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-gray-500"></div>
              <span className="text-[9px] text-gray-400 font-sans">No hay eventos especiales activos hoy.</span>
            </div>
            <span className="text-[8px] text-gray-500 font-mono">MULTIPLIER: {adminSettings.multiplier}x</span>
          </div>
        )}
      </div>

      {/* Mission List Section */}
      <div className="space-y-3">
        <div className="flex items-center space-x-1.5 pl-1">
          <Trophy size={14} className="text-cyan-400" />
          <h4 className="text-xs font-sans font-bold text-white uppercase tracking-wider">MISIONES RECOMENDADAS</h4>
        </div>

        <div className="space-y-2.5">
          {missions.map((mission) => {
            const isCompleted = mission.completed;
            const isClaimed = mission.claimed;
            const pct = Math.min(100, Math.floor((mission.progress / mission.target) * 100));

            return (
              <div 
                key={mission.id}
                className={`p-3 rounded-2xl border transition-all ${
                  isClaimed 
                    ? 'bg-black/20 border-white/5 opacity-50' 
                    : isCompleted 
                    ? 'bg-cyan-500/[0.02] border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.04)]' 
                    : 'bg-white/[0.01] border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="space-y-0.5">
                    <h5 className="text-[11px] font-sans font-bold text-white flex items-center gap-1.5 leading-tight">
                      {mission.title}
                      {isCompleted && !isClaimed && (
                        <span className="text-[8px] font-mono font-extrabold bg-cyan-500/10 text-cyan-400 px-1 rounded border border-cyan-500/20">
                          LISTO
                        </span>
                      )}
                      {isClaimed && (
                        <span className="text-[8px] font-mono bg-white/5 text-gray-500 px-1 rounded">
                          ENTREGADO
                        </span>
                      )}
                    </h5>
                    <p className="text-[9px] text-gray-400 leading-tight">
                      {mission.description}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-mono font-bold text-amber-400 block">+{mission.reward} 💎</span>
                  </div>
                </div>

                {/* Progress bar and claiming action */}
                <div className="flex items-center justify-between gap-4 pt-1.5 border-t border-white/5 mt-2">
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between text-[8px] font-mono text-gray-500">
                      <span>Progreso</span>
                      <span>{mission.progress} / {mission.target}</span>
                    </div>
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${isCompleted ? 'bg-cyan-500' : 'bg-gray-600'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Claim Button */}
                  {isCompleted && !isClaimed ? (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleClaimMissionReward(mission)}
                      className="py-1 px-3 bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-bold text-[9px] rounded-lg shadow-md transition-all cursor-pointer shrink-0"
                    >
                      COBRAR
                    </motion.button>
                  ) : isClaimed ? (
                    <div className="p-1 bg-white/5 rounded-full text-gray-600 shrink-0 border border-white/5">
                      <Check size={10} />
                    </div>
                  ) : (
                    <span className="text-[9px] font-mono text-gray-500 uppercase shrink-0">
                      En Curso
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
