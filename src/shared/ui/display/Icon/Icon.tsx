import React from 'react';

export type IconName =
    | 'plus'
    | 'calendar'
    | 'credit-card'
    | 'wallet'
    | 'dollar'
    | 'download'
    | 'upload'
    | 'arrow-up'
    | 'arrow-down'
    | 'arrow-right'
    | 'alert'
    | 'info'
    | 'list'
    | 'filter'
    | 'shield'
    | 'bank'
    | 'chart-bar'
    | 'chart-pie'
    | 'dots'
    | 'chevron-down'
    | 'chevron-left'
    | 'chevron-right'
    | 'target'
    | 'vault'
    | 'check-circle'
    | 'clock'
    | 'star'
    | 'edit'
    | 'file'
    | 'shopping-bag'
    | 'activity'
    | 'trending-up'
    | 'check'
    | 'file-plus'
    | 'user'
    | 'shortcut';

interface IconProps extends React.SVGProps<SVGSVGElement> {
    name: IconName;
    size?: number | string;
}

export function Icon({
    name,
    size = 16,
    className,
    strokeWidth = 2,
    ...props
}: IconProps) {
    const paths: Record<IconName, React.ReactNode> = {
        plus: (
            <>
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
            </>
        ),
        calendar: (
            <>
                <rect width="18" height="18" x="3" y="4" rx="2" />
                <line x1="16" x2="16" y1="2" y2="6" />
                <line x1="8" x2="8" y1="2" y2="6" />
                <line x1="3" x2="21" y1="10" y2="10" />
            </>
        ),
        'credit-card': (
            <>
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <line x1="2" x2="22" y1="10" y2="10" />
            </>
        ),
        wallet: (
            <>
                <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" />
                <path d="M4 6v12a2 2 0 0 0 2 2h14v-4" />
                <path d="M18 12a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4v-6H18z" />
            </>
        ),
        dollar: (
            <>
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </>
        ),
        download: (
            <>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
            </>
        ),
        upload: (
            <>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" x2="12" y1="3" y2="15" />
            </>
        ),
        'arrow-up': (
            <>
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
            </>
        ),
        'arrow-down': (
            <>
                <line x1="12" y1="5" x2="12" y2="19" />
                <polyline points="19 12 12 19 5 12" />
            </>
        ),
        'arrow-right': (
            <>
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
            </>
        ),
        alert: (
            <>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" x2="12.01" y1="16" y2="16" />
            </>
        ),
        info: (
            <>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
            </>
        ),
        list: (
            <>
                <line x1="8" x2="21" y1="6" y2="6" />
                <line x1="8" x2="21" y1="12" y2="12" />
                <line x1="8" x2="21" y1="18" y2="18" />
                <line x1="3" x2="3.01" y1="6" y2="6" />
                <line x1="3" x2="3.01" y1="12" y2="12" />
                <line x1="3" x2="3.01" y1="18" y2="18" />
            </>
        ),
        filter: (
            <>
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </>
        ),
        shield: (
            <>
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </>
        ),
        bank: (
            <>
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M6 12V7a6 6 0 0 1 12 0v5" />
                <rect x="2" y="12" width="20" height="8" rx="2" />
            </>
        ),
        'chart-bar': (
            <>
                <rect x="3" y="14" width="3" height="6" rx="1" />
                <rect x="9" y="9" width="3" height="11" rx="1" />
                <rect x="15" y="4" width="3" height="16" rx="1" />
            </>
        ),
        'chart-pie': (
            <>
                <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                <path d="M22 12A10 10 0 0 0 12 2v10z" />
            </>
        ),
        dots: (
            <>
                <circle cx="12" cy="12" r="1" />
                <circle cx="19" cy="12" r="1" />
                <circle cx="5" cy="12" r="1" />
            </>
        ),
        'chevron-down': (
            <>
                <polyline points="6 9 12 15 18 9" />
            </>
        ),
        'chevron-left': (
            <>
                <polyline points="15 18 9 12 15 6" />
            </>
        ),
        'chevron-right': (
            <>
                <polyline points="9 18 15 12 9 6" />
            </>
        ),
        target: (
            <>
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="6" />
                <circle cx="12" cy="12" r="2" />
            </>
        ),
        vault: (
            <>
                <path d="M19 7H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z" />
                <path d="M16 3v4M8 3v4" />
                <circle cx="12" cy="13" r="2" />
            </>
        ),
        'check-circle': (
            <>
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
            </>
        ),
        clock: (
            <>
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
            </>
        ),
        star: (
            <>
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </>
        ),
        edit: (
            <>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </>
        ),
        file: (
            <>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
            </>
        ),
        'shopping-bag': (
            <>
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
            </>
        ),
        activity: (
            <>
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </>
        ),
        'trending-up': (
            <>
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                <polyline points="16 7 22 7 22 13" />
            </>
        ),
        check: (
            <>
                <polyline points="20 6 9 17 4 12" />
            </>
        ),
        'file-plus': (
            <>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="11" x2="12" y2="17" />
                <line x1="9" y1="14" x2="15" y2="14" />
            </>
        ),
        user: (
            <>
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
            </>
        ),
        shortcut: (
            <>
                <polyline points="17 1 21 5 17 9" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            </>
        ),
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            {...props}
        >
            {paths[name]}
        </svg>
    );
}
