import React, { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import { Activity, Radio, Zap, ShieldCheck, AlertTriangle } from 'lucide-react';

export const PolygraphOscilloscope = () => {
  const { messages, typingPlayers } = useGame();
  const isBotTyping = typingPlayers.length > 0;
  const typingBotName = typingPlayers[0]?.name;
  const canvasRef = useRef(null);
  const animationFrameId = useRef(null);

  // Derive latest suspect stress from most recent message or bot typing
  const latestMessage = messages.filter(m => !m.isSystem && m.pickScore !== undefined).slice(-1)[0];
  const currentStressScore = isBotTyping
    ? 78
    : latestMessage?.pickScore !== undefined
    ? latestMessage.pickScore
    : 24;

  const [displayScore, setDisplayScore] = useState(currentStressScore);

  useEffect(() => {
    setDisplayScore(currentStressScore);
  }, [currentStressScore]);

  // Live Canvas Waveform Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let phase = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const midY = height / 2;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Phosphor Grid Lines
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.15)';
      ctx.lineWidth = 1;

      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 2. Determine Waveform Style based on Stress Level
      const isCritical = displayScore >= 60 || isBotTyping;
      const isElevated = displayScore >= 35 && displayScore < 60;

      let waveColor = '#10b981'; // Green calm
      let amplitude = 12;
      let frequency = 0.04;
      let jitter = 0;

      if (isCritical) {
        waveColor = '#f43f5e'; // Red critical
        amplitude = 26;
        frequency = 0.09;
        jitter = (Math.random() - 0.5) * 14;
      } else if (isElevated) {
        waveColor = '#f59e0b'; // Amber elevated
        amplitude = 18;
        frequency = 0.06;
        jitter = (Math.random() - 0.5) * 4;
      }

      // 3. Draw Polygraph Wave
      ctx.beginPath();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = waveColor;
      ctx.shadowColor = waveColor;
      ctx.shadowBlur = isCritical ? 12 : 6;

      for (let x = 0; x < width; x++) {
        // Multi-frequency polygraph synthesis
        const sine1 = Math.sin(x * frequency + phase) * amplitude;
        const sine2 = Math.sin(x * 0.02 - phase * 0.5) * (amplitude * 0.4);
        const spike = (x % 90 < 12 && isCritical) ? (Math.random() - 0.5) * 35 : 0;
        const y = midY + sine1 + sine2 + spike + (isCritical ? jitter : 0);

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Reset shadow
      ctx.shadowBlur = 0;

      // 4. Draw Leading Sensor Blip
      const blipX = (phase * 60) % width;
      ctx.beginPath();
      ctx.arc(blipX, midY, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = waveColor;
      ctx.shadowColor = waveColor;
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      phase += isCritical ? 0.08 : 0.035;
      animationFrameId.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [displayScore, isBotTyping]);

  return (
    <div className="tactical-panel rounded-2xl p-4 border dark:border-slate-800 border-slate-200 relative overflow-hidden">
      {/* Top Telemetry Header */}
      <div className="flex items-center justify-between mb-2 text-xs font-mono">
        <div className="flex items-center gap-2 font-bold uppercase tracking-wider">
          <Activity
            size={15}
            className={displayScore >= 60 ? 'text-rose-500 animate-pulse' : displayScore >= 35 ? 'text-amber-500' : 'text-emerald-500'}
          />
          <span className="dark:text-slate-200 text-slate-800">POLYGRAPH CADENCE MONITOR</span>
          {isBotTyping && (
            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse">
              PLAYER TYPING // {typingBotName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[11px] font-mono dark:text-slate-400 text-slate-600">
            Stress Index: <strong className={displayScore >= 60 ? 'text-rose-400 font-black' : displayScore >= 35 ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold'}>{displayScore}%</strong>
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded font-black dark:bg-slate-900 bg-slate-100 border dark:border-slate-700 border-slate-300">
            {displayScore >= 60 ? '🔴 ELEVATED JITTER' : displayScore >= 35 ? '🟡 TENSION DRIFT' : '🟢 STEADY CADENCE'}
          </span>
        </div>
      </div>

      {/* Oscilloscope Canvas Screen */}
      <div className="w-full h-20 sm:h-24 dark:bg-slate-950 bg-slate-900 rounded-xl border dark:border-slate-800 border-slate-800 overflow-hidden relative shadow-inner">
        <canvas
          ref={canvasRef}
          width={700}
          height={100}
          className="w-full h-full block"
        />

        {/* Scanline CRT texture overlay */}
        <div className="absolute inset-0 pointer-events-none crt-overlay opacity-30" />
      </div>
    </div>
  );
};
