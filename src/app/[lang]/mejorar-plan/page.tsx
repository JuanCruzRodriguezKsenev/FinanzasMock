"use client";

import React, { useState, useEffect, use } from 'react';
import styles from '@/features/mejorar-plan/styles/MejorarPlan.module.css';
import { Button } from '@/shared/ui/Button/Button';
import { Modal } from '@/shared/ui/Modal/Modal';
import { LoadingState } from '@/shared/ui/LoadingState/LoadingState';

interface FAQItem {
    question: string;
    answer: string;
}

interface PlanItem {
    name: string;
    tagline: string;
    priceMonthly: number;
    priceAnnual: number;
    billingNote?: string;
    billingNoteMonthly?: string;
    billingNoteAnnual?: string;
    buttonLabel: string;
    popular?: boolean;
    features: string[];
}

interface MejorarPlanPageProps {
    params: Promise<{ lang: string }>;
}

interface TranslationStrings {
    title: string;
    subtitle: string;
    heroTitle: string;
    heroDesc: string;
    cancelAnytime: string;
    monthly: string;
    annual: string;
    savePct: string;
    currentPlanTag: string;
    featuredTag: string;
    includedTitlePro: string;
    includedTitlePremium: string;
    guaranteeTitle: string;
    guaranteeDesc: string;
    whyPro: string;
    benefitDecisions: string;
    benefitDecisionsDesc: string;
    benefitTime: string;
    benefitTimeDesc: string;
    benefitSecurity: string;
    benefitSecurityDesc: string;
    faqsTitle: string;
    seeAllFaqs: string;
    checkoutTitle: string;
    checkoutDesc: string;
    checkoutSubscription: string;
    cardLabel: string;
    termsDisclaimer: string;
    btnCancel: string;
    btnConfirm: string;
    upgradeSuccessTitle: string;
    upgradeSuccessDesc: (name: string, price: string) => string;
}

const translations: Record<string, TranslationStrings> = {
    es: {
        title: 'Mejorar tu plan',
        subtitle: 'Elige el plan ideal para llevar tus finanzas al siguiente nivel.',
        heroTitle: 'Más poder. Más control. Más crecimiento.',
        heroDesc: 'Desbloquea funcionalidades avanzadas y ahorra tiempo automatizando tu gestión financiera.',
        cancelAnytime: 'Cancela en cualquier momento',
        monthly: 'Mensual',
        annual: 'Anual',
        savePct: 'Ahorra 17%',
        currentPlanTag: 'Tu plan actual',
        featuredTag: 'MÁS POPULAR',
        includedTitlePro: 'Todo lo de Básico, más:',
        includedTitlePremium: 'Todo lo de Pro, más:',
        guaranteeTitle: 'Garantía de satisfacción de 30 días',
        guaranteeDesc: 'Si no estás 100% satisfecho con tu plan, te devolvemos tu dinero. Sin preguntas complejas.',
        whyPro: '¿Por qué elegir Pro?',
        benefitDecisions: 'Mejores decisiones',
        benefitDecisionsDesc: 'Accede a reportes y análisis avanzados para tomar mejores decisiones.',
        benefitTime: 'Ahorra tiempo',
        benefitTimeDesc: 'Automatiza tus importaciones bancarias diarias sin capturas manuales.',
        benefitSecurity: 'Mayor seguridad',
        benefitSecurityDesc: 'Protegemos tu información bajo encriptación bancaria de última generación.',
        faqsTitle: 'Preguntas frecuentes',
        seeAllFaqs: 'Ver todas las preguntas',
        checkoutTitle: 'Confirmar Plan',
        checkoutDesc: 'Estás a un paso de mejorar tu cuenta al plan',
        checkoutSubscription: 'Suscripción',
        cardLabel: 'Tarjeta de crédito / débito',
        termsDisclaimer: 'Al hacer clic en "Confirmar pago", autorizas los cargos periódicos mensuales/anuales a tu método de pago seleccionado. Puedes cancelar en cualquier momento desde los ajustes de facturación.',
        btnCancel: 'Cancelar',
        btnConfirm: 'Confirmar pago',
        upgradeSuccessTitle: '¡Suscripción Procesada!',
        upgradeSuccessDesc: (name: string, price: string) => `Felicidades, te has suscrito exitosamente al plan ${name}. Hemos cargado ${price} MXN a tu tarjeta terminada en •••• 4242.`
    },
    en: {
        title: 'Upgrade your plan',
        subtitle: 'Choose the ideal plan to take your finances to the next level.',
        heroTitle: 'More power. More control. More growth.',
        heroDesc: 'Unlock advanced features and save time by automating your financial management.',
        cancelAnytime: 'Cancel at any time',
        monthly: 'Monthly',
        annual: 'Annual',
        savePct: 'Save 17%',
        currentPlanTag: 'Your current plan',
        featuredTag: 'MOST POPULAR',
        includedTitlePro: 'Everything in Basic, plus:',
        includedTitlePremium: 'Everything in Pro, plus:',
        guaranteeTitle: '30-day satisfaction guarantee',
        guaranteeDesc: 'If you are not 100% satisfied with your plan, we will refund your money. No complex questions.',
        whyPro: 'Why choose Pro?',
        benefitDecisions: 'Better decisions',
        benefitDecisionsDesc: 'Access advanced reports and analysis to make better decisions.',
        benefitTime: 'Save time',
        benefitTimeDesc: 'Automate your daily bank imports without manual entry.',
        benefitSecurity: 'Higher security',
        benefitSecurityDesc: 'We protect your information under state-of-the-art banking encryption.',
        faqsTitle: 'Frequently asked questions',
        seeAllFaqs: 'See all questions',
        checkoutTitle: 'Confirm Plan',
        checkoutDesc: 'You are one step away from upgrading your account to the plan',
        checkoutSubscription: 'Subscription',
        cardLabel: 'Credit / debit card',
        termsDisclaimer: 'By clicking "Confirm payment", you authorize recurring monthly/annual charges to your selected payment method. You can cancel at any time from the billing settings.',
        btnCancel: 'Cancel',
        btnConfirm: 'Confirm payment',
        upgradeSuccessTitle: 'Subscription Processed!',
        upgradeSuccessDesc: (name: string, price: string) => `Congratulations, you have successfully subscribed to the ${name} plan. We have charged ${price} USD to your card ending in •••• 4242.`
    }
};

export default function MejorarPlanPage({ params }: MejorarPlanPageProps) {
    const { lang } = use(params);
    const [isAnnual, setIsAnnual] = useState(true);
    
    // Loaded states
    const [profile, setProfile] = useState<{ planName: string } | null>(null);
    const [plans, setPlans] = useState<PlanItem[]>([]);
    const [faqs, setFaqs] = useState<FAQItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Modal states
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [modalTitle, setModalTitle] = useState('');
    const [modalContent, setModalContent] = useState('');
    
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<{ name: string; price: string; note: string } | null>(null);

    // FAQ state - stores index of open FAQ (-1 if all closed)
    const [openFaqIndex, setOpenFaqIndex] = useState<number>(-1);

    useEffect(() => {
        Promise.all([
            fetch('/api/profile').then(res => res.json()),
            fetch(`/api/plans?lang=${lang}`).then(res => res.json())
        ]).then(([profileData, plansData]) => {
            setProfile(profileData);
            setPlans(plansData.plans);
            setFaqs(plansData.faqs);
            setIsLoading(false);
        }).catch(err => {
            console.error('Error fetching plans/profile', err);
            setIsLoading(false);
        });
    }, [lang]);

    const toggleFaq = (index: number) => {
        setOpenFaqIndex(openFaqIndex === index ? -1 : index);
    };

    const triggerInfoModal = (title: string, content: string) => {
        setModalTitle(title);
        setModalContent(content);
        setIsInfoModalOpen(true);
    };

    const handleSelectPlan = (planName: string, price: string, note: string) => {
        setSelectedPlan({ name: planName, price, note });
        setIsCheckoutOpen(true);
    };

    const handleConfirmUpgrade = () => {
        setIsCheckoutOpen(false);
        const localized = translations[lang] || translations['es'];
        triggerInfoModal(
            localized.upgradeSuccessTitle,
            localized.upgradeSuccessDesc(selectedPlan?.name || '', selectedPlan?.price || '')
        );
    };

    const localized = translations[lang] || translations['es'];
    const currentPlanName = profile?.planName || 'Básico';

    if (isLoading) {
        return (
            <div className={styles.darkThemeContainer} style={{ justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
                <LoadingState message={lang === 'en' ? 'Loading plans...' : 'Cargando planes...'} height="200px" />
            </div>
        );
    }

    return (
        <div className={styles.darkThemeContainer}>
            {/* Header */}
            <header className={styles.header}>
                <div>
                    <h1 className={styles.greeting}>{localized.title}</h1>
                    <p className={styles.subtitle}>{localized.subtitle}</p>
                </div>
            </header>

            {/* Layout */}
            <div className={styles.layout}>
                {/* Columna Izquierda */}
                <div className={styles.leftCol}>
                    {/* Banner Hero */}
                    <div className={styles.heroBanner}>
                        <div className={styles.heroLeft}>
                            <div className={styles.heroIcon}>
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                            </div>
                            <div>
                                <h2 className={styles.heroTitle}>{localized.heroTitle}</h2>
                                <p className={styles.heroDesc}>{localized.heroDesc}</p>
                            </div>
                        </div>
                        <div className={styles.heroBadge}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                            {localized.cancelAnytime}
                        </div>
                    </div>

                    {/* Billing Toggle (Mensual / Anual) */}
                    <div className={styles.billingToggle}>
                        <span className={`${styles.billingLabel} ${!isAnnual ? styles.billingLabelActive : ''}`}>{localized.monthly}</span>
                        <label className={styles.toggleSwitch}>
                            <input 
                                type="checkbox" 
                                checked={isAnnual}
                                onChange={(e) => setIsAnnual(e.target.checked)}
                            />
                            <span className={styles.toggleTrack}></span>
                        </label>
                        <span className={`${styles.billingLabel} ${isAnnual ? styles.billingLabelActive : ''}`}>{localized.annual}</span>
                        <span className={styles.savingsBadge}>{localized.savePct}</span>
                    </div>

                    {/* Grid de Planes */}
                    <div className={styles.cardsGrid}>
                        {plans.map((plan) => {
                            const isCurrent = plan.name.toLowerCase() === currentPlanName.toLowerCase();
                            const planPriceVal = isAnnual ? plan.priceAnnual : plan.priceMonthly;
                            const currencySymbol = lang === 'en' ? '$' : '$';
                            const planPrice = `${currencySymbol}${planPriceVal}`;
                            const planNote = isAnnual 
                                ? (plan.billingNoteAnnual || plan.billingNote) 
                                : (plan.billingNoteMonthly || plan.billingNote || '');
                            
                            const isFeatured = plan.popular;

                            return (
                                <div key={plan.name} className={`${styles.planCard} ${isFeatured ? styles.planCardFeatured : ''}`}>
                                    {isFeatured && <div className={styles.popularBadge}>{localized.featuredTag}</div>}
                                    <h3 className={`${styles.planName} ${plan.name.toLowerCase() === 'pro' ? styles.planNamePro : ''}`}>{plan.name}</h3>
                                    <p className={styles.planTagline}>{plan.tagline}</p>
                                    <div className={styles.priceRow}>
                                        <span className={styles.price}>{planPrice}</span>
                                        <span className={styles.priceUnit}>{lang === 'en' ? 'USD / month' : 'MXN / mes'}</span>
                                    </div>
                                    <div className={styles.billingNote}>{planNote}</div>
                                    
                                    {isCurrent ? (
                                        <button className={`${styles.planBtn} ${styles.planBtnCurrent}`} disabled>
                                            {localized.currentPlanTag}
                                        </button>
                                    ) : (
                                        <button 
                                            className={`${styles.planBtn} ${isFeatured ? styles.planBtnPrimary : styles.planBtnOutline}`}
                                            onClick={() => handleSelectPlan(plan.name, planPrice, planNote || '')}
                                        >
                                            {plan.buttonLabel}
                                        </button>
                                    )}
                                    
                                    <div className={styles.featuresLabel}>
                                        {plan.name.toLowerCase() === 'premium' ? localized.includedTitlePremium : localized.includedTitlePro}
                                    </div>
                                    <ul className={styles.featuresList}>
                                        {plan.features.map((feature, fIdx) => (
                                            <li key={fIdx} className={styles.featureItem}>
                                                <svg className={styles.featureCheck} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>

                    {/* Garantía */}
                    <div className={styles.guaranteeBanner}>
                        <div className={styles.guaranteeIcon}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 11 11 13 15 9"/></svg>
                        </div>
                        <div>
                            <div className={styles.guaranteeTitle}>{localized.guaranteeTitle}</div>
                            <div className={styles.guaranteeDesc}>{localized.guaranteeDesc}</div>
                        </div>
                    </div>
                </div>

                {/* Columna Derecha */}
                <div className={styles.rightCol}>
                    {/* ¿Por qué elegir Pro? */}
                    <div className={styles.widgetCard}>
                        <h4 className={styles.widgetTitle}>{localized.whyPro}</h4>
                        <div className={styles.benefitsList}>
                            <div className={styles.benefitItem}>
                                <div className={styles.benefitIcon} style={{ background: 'rgba(16, 185, 129, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2"><rect x="3" y="14" width="3" height="6" rx="1"/><rect x="9" y="9" width="3" height="11" rx="1"/><rect x="15" y="4" width="3" height="16" rx="1"/></svg>
                                </div>
                                <div className={styles.benefitBody}>
                                    <div className={styles.benefitTitle}>{localized.benefitDecisions}</div>
                                    <div className={styles.benefitDesc}>{localized.benefitDecisionsDesc}</div>
                                </div>
                            </div>

                            <div className={styles.benefitItem}>
                                <div className={styles.benefitIcon} style={{ background: 'rgba(139, 92, 246, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                                </div>
                                <div className={styles.benefitBody}>
                                    <div className={styles.benefitTitle}>{localized.benefitTime}</div>
                                    <div className={styles.benefitDesc}>{localized.benefitTimeDesc}</div>
                                </div>
                            </div>

                            <div className={styles.benefitItem}>
                                <div className={styles.benefitIcon} style={{ background: 'rgba(245, 158, 11, 0.15)' }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                                </div>
                                <div className={styles.benefitBody}>
                                    <div className={styles.benefitTitle}>{localized.benefitSecurity}</div>
                                    <div className={styles.benefitDesc}>{localized.benefitSecurityDesc}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* FAQ */}
                    <div className={styles.widgetCard}>
                        <h4 className={styles.widgetTitle}>{localized.faqsTitle}</h4>
                        <div className={styles.faqList}>
                            {faqs.map((faq, idx) => (
                                <div className={styles.faqItem} key={idx}>
                                    <div className={styles.faqHeader} onClick={() => toggleFaq(idx)}>
                                        <span className={styles.faqQuestion}>{faq.question}</span>
                                        <svg 
                                            className={`${styles.faqChevron} ${openFaqIndex === idx ? styles.faqChevronOpen : ''}`} 
                                            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                                        >
                                            <polyline points="9 18 15 12 9 6"/>
                                        </svg>
                                    </div>
                                    {openFaqIndex === idx && (
                                        <p className={styles.faqAnswer}>{faq.answer}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                        
                        <a className={styles.faqLink} onClick={() => triggerInfoModal('Ayuda del Soporte', 'Si tienes más preguntas, escríbenos a soporte@finanzia.com y te responderemos en menos de 2 horas.')}>
                            {localized.seeAllFaqs}
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ marginLeft: '3px' }}><line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                        </a>
                    </div>
                </div>
            </div>

            {/* Modal de Pago / Checkout */}
            {selectedPlan && (
                <Modal
                    isOpen={isCheckoutOpen}
                    onClose={() => setIsCheckoutOpen(false)}
                    title={`${localized.checkoutTitle} - ${selectedPlan.name}`}
                >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        <div>
                            <p style={{ color: '#cbd5e1', marginBottom: '0.5rem' }}>{localized.checkoutDesc} <strong>{selectedPlan.name}</strong>.</p>
                            <div style={{ padding: '1rem', backgroundColor: '#1e293b', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.06)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--fs-sm)', fontWeight: 'bold', color: '#f8fafc', marginBottom: '0.25rem' }}>
                                    <span>{localized.checkoutSubscription} {selectedPlan.name}</span>
                                    <span>{selectedPlan.price} {lang === 'en' ? 'USD / month' : 'MXN / mes'}</span>
                                </div>
                                <span style={{ fontSize: '11px', color: '#94a3b8' }}>{selectedPlan.note}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                            <label style={{ fontSize: 'var(--fs-xs)', color: '#94a3b8' }}>{localized.cardLabel}</label>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.65rem 0.85rem', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: 'var(--radius-sm)', backgroundColor: '#121824' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span style={{ fontStyle: 'italic', fontWeight: '900', color: '#5850ec', fontSize: '12px' }}>VISA</span>
                                    <span style={{ fontSize: 'var(--fs-sm)', color: '#f8fafc' }}>•••• 4242</span>
                                </div>
                                <span style={{ fontSize: '11px', color: '#64748b' }}>Exp: 12/28</span>
                            </div>
                        </div>

                        <p style={{ fontSize: '11px', color: '#64748b', lineHeight: 1.4 }}>
                            {localized.termsDisclaimer}
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <Button variant="secondary" onClick={() => setIsCheckoutOpen(false)}>{localized.btnCancel}</Button>
                            <Button onClick={handleConfirmUpgrade}>{localized.btnConfirm}</Button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal de Información */}
            <Modal 
                isOpen={isInfoModalOpen} 
                onClose={() => setIsInfoModalOpen(false)} 
                title={modalTitle}
                footer={<Button onClick={() => setIsInfoModalOpen(false)}>Aceptar</Button>}
            >
                <p>{modalContent}</p>
            </Modal>
        </div>
    );
}
