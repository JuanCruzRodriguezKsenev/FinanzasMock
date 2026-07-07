"use client";

import React, { useId, useState, useEffect } from 'react';
import { ResponsiveContainer, AreaChart, Area, YAxis } from 'recharts';

interface SparklineProps {
    data: number[];
    color: string;
    height?: number | string;
}

export const Sparkline: React.FC<SparklineProps> = ({
    data,
    color,
    height = 32,
}) => {
    const id = useId();
    const [mounted, setMounted] = useState(false);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { setMounted(true); }, []);

    if (!mounted || !data || data.length < 2) {
        return <div style={{ width: '100%', height }} />;
    }

    const chartData = data.map((val, i) => ({ value: val, index: i }));
    const safeId   = id.replace(/:/g, '');
    const gradientId = `sparkline-gradient-${safeId}`;
    const min = Math.min(...data);
    const max = Math.max(...data);

    return (
        <div style={{ width: '100%', height }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%"  stopColor={color} stopOpacity={0.4} />
                            <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                        </linearGradient>
                    </defs>
                    <YAxis domain={[min, max]} hide />
                    <Area
                        type="linear"
                        dataKey="value"
                        stroke={color}
                        strokeWidth={2}
                        fillOpacity={1}
                        fill={`url(#${gradientId})`}
                        isAnimationActive={false}
                        dot={false}
                        activeDot={false}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
};