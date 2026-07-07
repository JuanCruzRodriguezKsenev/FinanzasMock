"use client";

import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import styles from '@/features/goals/components/Goals.module.css';
import type { Goal } from '@/shared/db/db';

interface GoalAreaChartProps {
  activeGoal: Goal;
}

export default function GoalAreaChart({ activeGoal }: GoalAreaChartProps) {
  const activeGoalRemaining = activeGoal ? Math.max(activeGoal.total - activeGoal.current, 0) : 0;

  const chartData = activeGoal ? (() => {
      const data = [];
      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const stepReal = activeGoal.current / 5;
      const stepRemaining = activeGoalRemaining / 6;

      for (let i = 0; i < 12; i++) {
          let ahorrado: number | null = null;
          let proyeccion: number | null = null;

          if (i <= 5) {
              ahorrado = Math.round(stepReal * i);
              if (i === 5) proyeccion = ahorrado;
          } else {
              proyeccion = Math.round(activeGoal.current + stepRemaining * (i - 5));
          }

          data.push({
              name: months[i],
              Ahorrado: ahorrado,
              Proyeccion: proyeccion
          });
      }
      return data;
  })() : [];

  return (
    <div className={styles.metaChartArea}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
        <AreaChart data={chartData} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
          <defs>
            <linearGradient id="metaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={activeGoal.color} stopOpacity={0.12}/>
              <stop offset="100%" stopColor={activeGoal.color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
          <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `$${Math.round(v / 1000)}k` : `$${v}`} />
          <Tooltip 
            formatter={(v) => [`$${Number(v).toLocaleString()}`, "Monto"]}
            contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: 'var(--radius-sm)' }}
          />
          <Area type="monotone" dataKey="Ahorrado" stroke={activeGoal.color} strokeWidth={2.5} fillOpacity={1} fill="url(#metaGrad)" dot={{ r: 4, fill: '#1e293b', stroke: activeGoal.color, strokeWidth: 2 }} />
          <Area type="monotone" dataKey="Proyeccion" stroke="#94a3b8" strokeWidth={2} strokeDasharray="6 5" fill="none" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
