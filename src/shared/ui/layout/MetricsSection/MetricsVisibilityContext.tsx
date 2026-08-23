"use client";

import React, { createContext, useState, useEffect, useContext } from 'react';

export interface MetricsVisibilityContextType {
    isContentVisible: boolean;
    toggleVisibility: () => void;
}

export const MetricsVisibilityContext = createContext<MetricsVisibilityContextType>({
    isContentVisible: true,
    toggleVisibility: () => {}
});

export function MetricsVisibilityProvider({ children }: { children: React.ReactNode }) {
    const [isContentVisible, setIsContentVisible] = useState<boolean>(true);

    useEffect(() => {
        const stored = localStorage.getItem('metrics-balances-visible');
        if (stored !== null) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setIsContentVisible(stored === 'true');
        }
    }, []);

    function toggleVisibility() {
        setIsContentVisible(prev => {
            const next = !prev;
            localStorage.setItem('metrics-balances-visible', String(next));
            return next;
        });
    }

    return (
        <MetricsVisibilityContext.Provider value={{ isContentVisible, toggleVisibility }}>
            {children}
        </MetricsVisibilityContext.Provider>
    );
}

export function useMetricsVisibility() {
    return useContext(MetricsVisibilityContext);
}
