/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, Clock, Tv, X } from 'lucide-react';
import { Channel, Recording } from '../types';
import { generateId } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface ScheduleModalProps {
  channel: Channel;
  onSchedule: (recording: Recording) => void;
  onClose: () => void;
}

export const ScheduleModal = ({ channel, onSchedule, onClose }: ScheduleModalProps) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(
    new Date(Date.now() + 5 * 60 * 1000).toTimeString().slice(0, 5)
  );
  const [duration, setDuration] = useState('60');
  const [title, setTitle] = useState(channel.name);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const startDateTime = new Date(`${date}T${time}`);
    
    const newRecording: Recording = {
      id: generateId(),
      channelName: channel.name,
      channelUrl: channel.url,
      startTime: startDateTime.getTime(),
      duration: parseInt(duration),
      status: 'scheduled',
      title: title || channel.name,
    };

    onSchedule(newRecording);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-xl">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-[#050505] border border-white/10 p-10 w-full max-w-lg relative"
      >
        <button onClick={onClose} className="absolute top-8 right-8 text-white/20 hover:text-white">
          <X size={24} />
        </button>

        <span className="text-primary font-black text-sm uppercase tracking-widest mb-4 block">• DVR SCHEDULER</span>
        <h2 className="text-5xl font-black uppercase tracking-tighter mb-8 leading-none">Agendar<br/>Gravação</h2>

        <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 mb-8">
          <div className="w-12 h-12 bg-black border border-white/5 p-1">
             {channel.tvg.logo && (
               <img src={channel.tvg.logo} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
             )}
          </div>
          <div>
            <span className="text-[10px] text-white/40 uppercase font-bold tracking-widest block">Canal Selecionado</span>
            <span className="font-bold uppercase">{channel.name}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black">Título do Programa</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white/5 border border-white/10 p-4 focus:border-primary outline-none font-bold uppercase"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black">Data</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 py-4 pl-12 pr-4 focus:border-primary outline-none font-bold"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black">Horário</label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 py-4 pl-12 pr-4 focus:border-primary outline-none font-bold"
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-black">Duração (Minutos)</label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full bg-white/5 border border-white/10 p-4 focus:border-primary outline-none font-bold appearance-none cursor-pointer"
            >
              <option value="30" className="bg-[#050505]">30 MINUTOS</option>
              <option value="60" className="bg-[#050505]">60 MINUTOS</option>
              <option value="120" className="bg-[#050505]">120 MINUTOS</option>
              <option value="180" className="bg-[#050505]">180 MINUTOS</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-6 bg-white text-black font-black uppercase tracking-widest text-sm hover:bg-primary hover:text-white transition-colors"
          >
            CONFIRMAR AGENDAMENTO
          </button>
        </form>
      </motion.div>
    </div>
  );
};
