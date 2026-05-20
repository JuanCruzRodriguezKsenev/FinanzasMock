// FinanzIA - Sidebar Web Component
// Uso: <finanz-sidebar active="dashboard"></finanz-sidebar>
// Valores válidos para active:
//   dashboard, cuentas, transacciones, presupuestos, metas,
//   inversiones, facturacion, reportes, integraciones, configuracion, perfil

class FinanzSidebar extends HTMLElement {
    static get observedAttributes() {
        return ['active'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'active' && oldValue !== newValue) {
            this.render();
        }
    }

    connectedCallback() {
        this.render();
    }

    render() {
        const active = this.getAttribute('active') || '';

        const items = [
            {
                key: 'dashboard',
                label: 'Dashboard',
                href: 'dashboard.html',
                icon: `<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>`
            },
            {
                key: 'cuentas',
                label: 'Cuentas',
                href: 'cuentas.html',
                icon: `<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>`
            },
            {
                key: 'transacciones',
                label: 'Transacciones',
                href: 'transacciones.html',
                icon: `<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>`
            },
            {
                key: 'presupuestos',
                label: 'Presupuestos',
                href: 'presupuestos.html',
                icon: `<path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>`
            },
            {
                key: 'metas',
                label: 'Metas',
                href: 'metas.html',
                icon: `<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>`
            },
            {
                key: 'inversiones',
                label: 'Inversiones',
                href: 'inversiones.html',
                icon: `<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>`
            },
            {
                key: 'facturacion',
                label: 'Facturación',
                href: 'facturacion.html',
                icon: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/>`
            },
            {
                key: 'reportes',
                label: 'Reportes',
                href: 'reportes.html',
                icon: `<rect x="3" y="14" width="3" height="6" rx="1"/><rect x="9" y="9" width="3" height="11" rx="1"/><rect x="15" y="4" width="3" height="16" rx="1"/>`
            },
            {
                key: 'integraciones',
                label: 'Integraciones',
                href: 'integraciones.html',
                icon: `<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M2 12h3M19 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/>`
            },
            {
                key: 'configuracion',
                label: 'Configuración',
                href: 'configuracion.html',
                icon: `<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>`
            },
        ];

        // "perfil" hereda el active de "configuracion" para marcar el link padre
        const effectiveActive = active === 'perfil' ? 'configuracion' : active;

        const menuHTML = items.map(item => `
            <li>
                <a href="${item.href}" class="sidebar-link${effectiveActive === item.key ? ' active' : ''}">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                         stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        ${item.icon}
                    </svg>
                    ${item.label}
                </a>
            </li>
        `).join('');

        // Plan box
        const planBoxes = {
            dashboard: {
                sub: 'Tu plan actual',
                text: 'Facturación mensual · Próximo cobro: 15 jun 2024',
                btnLabel: 'Gestionar plan',
            },
            default: {
                sub: null,
                text: 'Obtén más control, reportes avanzados y automatizaciones personalizadas.',
                btnLabel: 'Mejorar plan',
            },
        };
        const pb = planBoxes[active] || planBoxes.default;

        const avatarInitials = 'AL';
        const avatarStyle = `background-color:#cbd5e1; display:flex; align-items:center; justify-content:center; font-weight:700; color:#475569; font-size:13px;`;

        this.innerHTML = `
            <aside class="sidebar-wrapper">

                <!-- Marca -->
                <div class="sidebar-brand">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                        <rect x="3"  y="14" width="4" height="7" rx="1.5" fill="#0A52F5"/>
                        <rect x="10" y="8"  width="4" height="13" rx="1.5" fill="#0A52F5"/>
                        <rect x="17" y="3"  width="4" height="18" rx="1.5" fill="#0A52F5"/>
                    </svg>
                    FinanzIA
                </div>

                <!-- Menú de navegación -->
                <ul class="sidebar-menu">
                    ${menuHTML}
                </ul>

                <!-- Plan box -->
                <div class="sidebar-plan-box">
                    <div class="plan-box-title">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#f59e0b" stroke="none">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                        </svg>
                        Plan Pro
                    </div>
                    ${pb.sub ? `<div style="font-size:11px;color:var(--color-primary);font-weight:600;margin-bottom:0.3rem;">${pb.sub}</div>` : ''}
                    <div class="plan-box-text">${pb.text}</div>
                    <a href="mejorar-plan.html" class="btn btn-secondary"
                       style="width:100%;font-size:12px;padding:0.5rem;justify-content:center;border-radius:var(--radius-sm);">
                        ${pb.btnLabel}
                    </a>
                </div>

                <!-- Perfil + dropdown -->
                <div class="sidebar-profile-wrap">

                    <!-- Dropdown (aparece encima) -->
                    <div class="profile-dropdown" id="profile-dropdown">
                        <div class="profile-dropdown-header">
                            <div class="profile-dropdown-avatar" style="${avatarStyle} width:42px; height:42px; border-radius:50%; border:2px solid var(--border-card); flex-shrink:0; font-size:14px;">
                                ${avatarInitials}
                            </div>
                            <div>
                                <div class="profile-dropdown-name">Alejandro López</div>
                                <div class="profile-dropdown-email">alejandro@correo.com</div>
                            </div>
                        </div>
                        <ul class="profile-dropdown-menu">
                            <li class="profile-dropdown-item" onclick="location.href='perfil.html'" style="cursor:pointer;">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                    <circle cx="12" cy="7" r="4"/>
                                </svg>
                                Mi perfil
                            </li>
                            <li class="profile-dropdown-item" onclick="location.href='configuracion.html'" style="cursor:pointer;">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                                    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                                </svg>
                                Notificaciones
                            </li>
                            <li class="profile-dropdown-item" onclick="location.href='configuracion.html'" style="cursor:pointer;">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                                </svg>
                                Seguridad
                            </li>
                            <div class="profile-dropdown-divider"></div>
                            <li class="profile-dropdown-item danger" style="cursor:pointer;">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                                    <polyline points="16 17 21 12 16 7"/>
                                    <line x1="21" x2="9" y1="12" y2="12"/>
                                </svg>
                                Cerrar sesión
                            </li>
                        </ul>
                    </div>

                    <!-- Trigger del perfil -->
                    <div class="sidebar-profile" id="profile-trigger">
                        <div class="profile-meta">
                            <div class="profile-avatar" style="${avatarStyle}">
                                ${avatarInitials}
                            </div>
                            <div class="profile-info">
                                <div class="profile-name">Alejandro López</div>
                                <div class="profile-email">alejandro@correo.com</div>
                            </div>
                        </div>
                        <svg class="profile-chevron" width="14" height="14" viewBox="0 0 24 24"
                             fill="none" stroke="currentColor" stroke-width="2.5">
                            <polyline points="6 9 12 15 18 9"/>
                        </svg>
                    </div>

                </div>
            </aside>
        `;

        // ── Lógica del dropdown ──────────────────────────
        const trigger  = this.querySelector('#profile-trigger');
        const dropdown = this.querySelector('#profile-dropdown');

        if (!trigger || !dropdown) return;

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = dropdown.classList.contains('open');
            dropdown.classList.toggle('open', !isOpen);
            trigger.classList.toggle('open', !isOpen);
        });

        // Cerrar al hacer click fuera
        document.addEventListener('click', () => {
            dropdown.classList.remove('open');
            trigger.classList.remove('open');
        });

        // Evitar que clicks dentro del dropdown lo cierren
        dropdown.addEventListener('click', (e) => e.stopPropagation());
    }
}

customElements.define('finanz-sidebar', FinanzSidebar);