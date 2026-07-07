"use client";

import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import styles from '@/features/goals/components/Goals.module.css';
import type { Goal } from '@/shared/db/db';

interface GoalDonutChartProps {
  activeGoal: Goal;
}

export default function GoalDonutChart({ activeGoal }: GoalDonutChartProps) {
  const activeGoalPct = activeGoal ? Math.min(Math.round((activeGoal.current / activeGoal.total) * 100), 100) : 0;

  const pieData = activeGoal ? [
      { name: 'Completado', value: activeGoalPct, color: activeGoal.color },
      { name: 'Restante', value: 100 - activeGoalPct, color: 'rgba(255, 255, 255, 0.05)' }
  ] : [];

  return (
    <div className={styles.metaDonutWrap}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
        <PieChart>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            innerRadius={44}
            outerRadius={56}
            paddingAngle={0}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
            isAnimationActive={false}
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className={styles.metaDonutCenter}>
        <span className={styles.metaDonutPct}>{activeGoalPct}%</span>
        <span className={styles.metaDonutLabel}>Completado</span>
      </div>
    </div>
  );
}
