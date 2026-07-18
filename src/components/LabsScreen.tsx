/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Target, Scale, Zap, Flame, Check, HelpCircle, Activity } from 'lucide-react';
import { sounds } from './SoundEffects';

interface LabsScreenProps {
  activeLab: 'precision' | 'equilibrado' | 'velocidad' | 'experimental';
  onSelectLab: (lab: 'precision' | 'equilibrado' | 'velocidad' | 'experimental') => void;
}

interface LabDetail {
  id: 'precision' | 'equilibrado' | 'velocidad' | 'experimental';
  name: string;
  tagline: string;
  icon: React.ComponentType<any>;
  color: string;
  glow: string;
  borderColor: string;
  dpiRange: string;
  buttonRange: string;
  stats: {
    estabilidad: number;
    velocidad: number;
    headshotRatio: number;
  };
  desc: string;
}

const LABS_DATA: LabDetail[] = [
  {
    id: 'precision',
    name: 'Lab de Precisión',
    tagline: 'MIRA FIJA & SUPRESIÓN DE REBOTE',
    icon: Target,
    color: 'from-cyan-500 to-blue-600',
    glow: 'shadow-[0_0_20px_rgba(6,182,212,0.15)]',
    borderColor: 'border-cyan-500/20',
    dpiRange: '440 - 580 DPI',
    buttonRange: '52% - 62%',
    stats: { estabilidad: 95, velocidad: 50, headshotRatio: 88 },
    desc: 'Optimizado para disparos de larga distancia y armas de un solo tiro. Reduce el temblor de mira mediante baja sensibilidad general y supresor asistido.'
  },
  {
    id: 'equilibrado',
    name: 'Lab Equilibrado',
    tagline: 'RITMO ESTÁNDAR MULTIUSO',
    icon: Scale,
    color: 'from-emerald-500 to-teal-600',
    glow: 'shadow-[0_0_20px_rgba(16,185,129,0.15)]',
    borderColor: 'border-emerald-500/20',
    dpiRange: '500 - 720 DPI',
    buttonRange: '48% - 55%',
    stats: { estabilidad: 75, velocidad: 75, headshotRatio: 78 },
    desc: 'Perfectamente nivelado para todo tipo de armas (SMG, AR). Ideal para jugadores tácticos que alternan entre combate cerrado y media distancia.'
  },
  {
    id: 'velocidad',
    name: 'Lab de Velocidad',
    tagline: 'MOVIMIENTO INSANO & GIROS 360°',
    icon: Zap,
    color: 'from-purple-500 to-pink-600',
    glow: 'shadow-[0_0_20px_rgba(168,85,247,0.15)]',
    borderColor: 'border-purple-500/20',
    dpiRange: '780 - 960 DPI',
    buttonRange: '42% - 48%',
    stats: { estabilidad: 45, velocidad: 98, headshotRatio: 84 },
    desc: 'Para amantes del movimiento rápido y combate con escopetas. DPI elevados y botones pequeños para giros tridimensionales y disparos al aire.'
  },
  {
    id: 'experimental',
    name: 'Lab Experimental',
    tagline: 'ALGORITMOS INESTABLES AVANZADOS',
    icon: Flame,
    color: 'from-amber-500 to-orange-600',
    glow: 'shadow-[0_0_20px_rgba(245,158,11,0.15)]',
    borderColor: 'border-amber-500/20',
    dpiRange: '400 - 1000 DPI (Variable)',
    buttonRange: '35% - 65%',
    stats: { estabilidad: 60, velocidad: 80, headshotRatio: 92 },
    desc: 'Usa cálculos heurísticos que rompen el meta convencional. Genera combinaciones inusuales para jugadores veteranos buscando probar sensibilidades únicas.'
  }
];

export default function LabsScreen({ activeLab, onSelectLab }: LabsScreenProps) {
  const currentLabData = LABS_DATA.find(l => l.id === activeLab) || LABS_DATA[0];
  const LabIcon = currentLabData.icon;

  const handleSelect = (id: 'precision' | 'equilibrado' | 'velocidad' | 'experimental') => {
    sounds.playClick();
    onSelectLab(id);
  };

  return (
    <div className="space-y-4 pb-6" id="labs-container">
      <div className="text-center py-1">
        <h2 className="text-base font-sans font-bold text-white tracking-wider">LABORATORIOS DE PRUEBAS</h2>
        <p className="text-[10px] text-gray-500 font-mono">SELECCIONA EL NÚCLEO DE GENERACIÓN ACTIVO</p>
      </div>

      {/* Lab List - Quick Toggle Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {LABS_DATA.map((lab, index) => {
          const Icon = lab.icon;
          const isSelected = activeLab === lab.id;
          
          let selectBorderColor = 'border-cyan-500/50';
          let selectTextColor = 'text-cyan-400';
          if (lab.id === 'equilibrado') {
            selectBorderColor = 'border-emerald-500/50';
            selectTextColor = 'text-emerald-400';
          } else if (lab.id === 'velocidad') {
            selectBorderColor = 'border-purple-500/50';
            selectTextColor = 'text-purple-400';
          } else if (lab.id === 'experimental') {
            selectBorderColor = 'border-amber-500/50';
            selectTextColor = 'text-amber-400';
          }

          return (
            <button
              key={lab.id}
              onClick={() => handleSelect(lab.id)}
              className={`relative p-4 rounded-3xl border text-left flex flex-col space-y-2 transition-all duration-300 overflow-hidden group select-none ${
                isSelected
                  ? `bg-white/[0.06] ${selectBorderColor} ${lab.glow}`
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              {/* Premium corner brackets */}
              <div className="absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 transition-opacity">
                <div className={`w-4 h-4 border-t-2 border-r-2 ${isSelected ? (lab.id === 'precision' ? 'border-cyan-500' : lab.id === 'equilibrado' ? 'border-emerald-500' : lab.id === 'velocidad' ? 'border-purple-500' : 'border-amber-500') : 'border-white/30'}`} />
              </div>

              {/* Lab Visual Glow Sphere background */}
              <div className={`absolute -right-6 -bottom-6 w-16 h-16 rounded-full bg-gradient-to-tr ${lab.color} opacity-10 filter blur-xl`} />

              <p className={`${isSelected ? selectTextColor : 'text-gray-400'} text-[9px] font-bold uppercase tracking-widest leading-none`}>
                Lab 0{index + 1}
              </p>

              <div>
                <h3 className="text-xs font-black text-white leading-tight">{lab.name.replace('Lab de ', '')}</h3>
                <p className="text-[9px] text-gray-500 mt-1 leading-normal font-sans line-clamp-2">
                  {lab.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Lab Diagnostics Canvas / Live Oscilloscope Oscillating Wave */}
      <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl relative overflow-hidden space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-gray-300">
            <Activity size={12} className="animate-pulse text-cyan-400" />
            <h4 className="text-xs font-sans font-bold text-white uppercase tracking-wider">ONDAS DE DIAGNÓSTICO DEL LAB</h4>
          </div>
          <span className="text-[9px] text-gray-500 font-mono uppercase tracking-widest animate-pulse">SENSE STATE: OK</span>
        </div>

        {/* Dynamic Sine wave animations based on lab */}
        <div className="h-16 w-full bg-black/30 rounded-xl relative overflow-hidden border border-white/5 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 300 60" preserveAspectRatio="none">
            {/* Draw animated waves */}
            <motion.path
              d={
                activeLab === 'precision'
                  ? "M 0,30 Q 30,20 60,30 T 120,30 T 180,30 T 240,30 T 300,30"
                  : activeLab === 'velocidad'
                  ? "M 0,30 Q 15,10 30,30 T 60,30 T 90,30 T 120,30 T 150,30 T 180,30 T 210,30 T 240,30 T 270,30 T 300,30"
                  : activeLab === 'equilibrado'
                  ? "M 0,30 Q 25,15 50,30 T 100,30 T 150,30 T 200,30 T 250,30 T 300,30"
                  : "M 0,30 Q 10,5 20,40 T 40,10 T 60,50 T 80,15 T 100,45 T 120,20 T 140,50 T 160,10 T 180,50 T 200,15 T 220,45 T 240,15 T 260,50 T 280,10 T 300,30" // crazy experimental
              }
              fill="none"
              stroke={
                activeLab === 'precision'
                  ? '#06b6d4'
                  : activeLab === 'equilibrado'
                  ? '#10b981'
                  : activeLab === 'velocidad'
                  ? '#a855f7'
                  : '#f59e0b'
              }
              strokeWidth="1.5"
              strokeLinecap="round"
              animate={{
                strokeDashoffset: [0, -100],
              }}
              transition={{
                repeat: Infinity,
                duration: activeLab === 'velocidad' ? 1.5 : activeLab === 'precision' ? 4 : 2.5,
                ease: 'linear',
              }}
              strokeDasharray="10, 5"
              className="drop-shadow-[0_0_4px_rgba(255,255,255,0.4)]"
            />
          </svg>
          {/* Diagnostic floating texts */}
          <div className="absolute bottom-2 left-3 flex space-x-3 text-[8px] font-mono text-gray-500">
            <span>DPI RANGE: {currentLabData.dpiRange}</span>
            <span>DISPARO: {currentLabData.buttonRange}</span>
          </div>
        </div>
      </div>

      {/* Active Lab Specifications Panel */}
      <div className={`p-4 bg-white/[0.01] border ${currentLabData.borderColor} rounded-2xl space-y-4`}>
        <div className="flex items-center space-x-2.5">
          <div className={`p-2 rounded-xl bg-gradient-to-tr ${currentLabData.color} text-black font-sans`}>
            <LabIcon size={18} />
          </div>
          <div>
            <span className="text-[9px] text-cyan-400 font-mono tracking-widest block uppercase">NÚCLEO SELECCIONADO</span>
            <h3 className="text-sm font-sans font-extrabold text-white leading-tight uppercase">{currentLabData.name}</h3>
          </div>
        </div>

        <p className="text-[11px] text-gray-400 leading-relaxed font-sans font-medium">
          {currentLabData.desc}
        </p>

        {/* Lab Attributes ratings */}
        <div className="space-y-2 pt-1">
          {[
            { label: 'Índice de Estabilidad', val: currentLabData.stats.estabilidad, color: 'bg-cyan-500 shadow-cyan-500/20' },
            { label: 'Velocidad de Respuesta', val: currentLabData.stats.velocidad, color: 'bg-purple-500 shadow-purple-500/20' },
            { label: 'Headshot Ratio Estimado', val: currentLabData.stats.headshotRatio, color: 'bg-pink-500 shadow-pink-500/20' },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-gray-400">{stat.label}</span>
                <span className="text-white font-bold">{stat.val}%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${stat.val}%` }}
                  transition={{ duration: 0.5 }}
                  className={`h-full rounded-full ${stat.color} shadow-[0_0_6px]`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
