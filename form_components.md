# Componentes de Formulario Compartidos (`forms`)

Este documento contiene el 100% del código de los componentes de formulario ubicados en `src/shared/ui/forms/`.

---

## 1. Elementos Base de Formularios (`Form`)
Esta sección contiene los componentes de entrada más comunes (`FormInput`, `FormSelect`), las alertas de error del formulario y el contenedor para acciones (`FormActions`). Todos comparten el archivo de estilos `Form.module.css`.

### Estilos CSS Compartidos
[Form.module.css](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/Form/Form.module.css)
```css
.formGroup {
    display: flex;
    flex-direction: column;
    gap: 0.2812rem;
    width: 100%;
    margin-bottom: 0.9375rem;
}

.disabled {
    opacity: 0.6;
}

.label {
    font-size: var(--fs-xs);
    font-weight: 500;
    color: var(--text-muted);
}

.required {
    color: var(--color-danger);
}

.input {
    padding: 0.4875rem 0.6375rem;
    border: 0.75px solid var(--border-card);
    border-radius: var(--radius-sm);
    font-size: var(--fs-sm);
    color: var(--text-main);
    background-color: var(--bg-card);
    transition: var(--transition-smooth);
    font-family: var(--font-sans);
    width: 100%;
    box-shadow: var(--shadow-sm);
    outline: none;
}

.input:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 2.25px color-mix(in srgb, var(--color-primary) 15%, transparent);
}

.input:disabled {
    background-color: var(--bg-app);
    cursor: not-allowed;
}

.inputError {
    border-color: var(--color-danger);
}

.inputError:focus {
    border-color: var(--color-danger);
    box-shadow: 0 0 0 2.25px color-mix(in srgb, var(--color-danger) 15%, transparent);
}

/* Select wrapper and select styling */
.selectWrapper {
    position: relative;
    width: 100%;
}

.select {
    padding: 0.4875rem 1.6875rem 0.4875rem 0.6375rem;
    border: 0.75px solid var(--border-card);
    border-radius: var(--radius-sm);
    font-size: var(--fs-sm);
    color: var(--text-main);
    background-color: var(--bg-card);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
    background-repeat: no-repeat;
    background-position: right 0.6375rem center;
    appearance: none;
    -webkit-appearance: none;
    cursor: pointer;
    width: 100%;
    transition: var(--transition-smooth);
    font-family: var(--font-sans);
    box-shadow: var(--shadow-sm);
    outline: none;
}

.select:focus {
    border-color: var(--color-primary);
    box-shadow: 0 0 0 2.25px color-mix(in srgb, var(--color-primary) 15%, transparent);
}

.select:disabled {
    background-color: var(--bg-app);
    cursor: not-allowed;
}

.selectError {
    border-color: var(--color-danger);
}

.selectError:focus {
    border-color: var(--color-danger);
    box-shadow: 0 0 0 2.25px color-mix(in srgb, var(--color-danger) 15%, transparent);
}

.errorText {
    font-size: var(--fs-xs);
    color: var(--color-danger);
    margin-top: 0.0938rem;
}

.helperText {
    font-size: var(--fs-xs);
    color: var(--text-light);
    margin-top: 0.0938rem;
}

/* FormError styles */
.formErrorAlert {
    background-color: color-mix(in srgb, var(--color-danger) 15%, transparent);
    border: 0.75px solid color-mix(in srgb, var(--color-danger) 30%, transparent);
    border-radius: var(--radius-sm);
    padding: 0.5625rem;
    margin-bottom: 0.9375rem;
    color: var(--color-danger);
    font-size: var(--fs-xs);
    font-weight: 600;
}

/* FormActions styles */
.formActions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5625rem;
    margin-top: 1.125rem;
}
```

### Componente FormInput
[FormInput.tsx](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/Form/FormInput.tsx)
```tsx
"use client";

import React, { forwardRef, useId } from 'react';
import styles from './Form.module.css';

export interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    containerStyle?: React.CSSProperties;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(function FormInput({
    label,
    error,
    helperText,
    id,
    className = '',
    disabled,
    required,
    containerStyle,
    ...props
}, ref) {
    const generatedId = useId();
    const inputId = id || generatedId;
    const hasError = !!error;

    return (
        <div 
            className={`${styles.formGroup} ${disabled ? styles.disabled : ''}`}
            style={containerStyle}
        >
            {label && (
                <label htmlFor={inputId} className={styles.label}>
                    {label}
                    {required && <span className={styles.required}> *</span>}
                </label>
            )}
            <input
                ref={ref}
                id={inputId}
                disabled={disabled}
                required={required}
                className={`${styles.input} ${hasError ? styles.inputError : ''} ${className}`}
                aria-invalid={hasError}
                aria-describedby={hasError ? `${inputId}-error` : undefined}
                {...props}
            />
            {hasError ? (
                <p id={`${inputId}-error`} className={styles.errorText}>
                    {error}
                </p>
            ) : helperText ? (
                <p className={styles.helperText}>{helperText}</p>
            ) : null}
        </div>
    );
});

FormInput.displayName = 'FormInput';
```

### Componente FormSelect
[FormSelect.tsx](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/Form/FormSelect.tsx)
```tsx
"use client";

import React, { forwardRef, useId } from 'react';
import styles from './Form.module.css';

export interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    helperText?: string;
    containerStyle?: React.CSSProperties;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(function FormSelect({
    label,
    error,
    helperText,
    id,
    className = '',
    disabled,
    required,
    children,
    containerStyle,
    ...props
}, ref) {
    const generatedId = useId();
    const selectId = id || generatedId;
    const hasError = !!error;

    return (
        <div 
            className={`${styles.formGroup} ${disabled ? styles.disabled : ''}`}
            style={containerStyle}
        >
            {label && (
                <label htmlFor={selectId} className={styles.label}>
                    {label}
                    {required && <span className={styles.required}> *</span>}
                </label>
            )}
            <div className={styles.selectWrapper}>
                <select
                    ref={ref}
                    id={selectId}
                    disabled={disabled}
                    required={required}
                    className={`${styles.select} ${hasError ? styles.selectError : ''} ${className}`}
                    aria-invalid={hasError}
                    aria-describedby={hasError ? `${selectId}-error` : undefined}
                    {...props}
                >
                    {children}
                </select>
            </div>
            {hasError ? (
                <p id={`${selectId}-error`} className={styles.errorText}>
                    {error}
                </p>
            ) : helperText ? (
                <p className={styles.helperText}>{helperText}</p>
            ) : null}
        </div>
    );
});

FormSelect.displayName = 'FormSelect';
```

### Componente FormError
[FormError.tsx](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/Form/FormError.tsx)
```tsx
import React from 'react';
import styles from './Form.module.css';

interface FormErrorProps {
    error: string;
    className?: string;
}

export function FormError({ error, className = '' }: FormErrorProps) {
    if (!error) return null;
    return (
        <div 
            className={`${styles.formErrorAlert} ${className}`} 
            role="alert"
        >
            {error}
        </div>
    );
}
```

### Componente FormActions
[FormActions.tsx](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/Form/FormActions.tsx)
```tsx
import React from 'react';
import { Button } from '@/shared/ui/forms/Button/Button';
import styles from './Form.module.css';

interface FormActionsProps {
    onCancel: () => void;
    cancelLabel?: string;
    submitLabel?: string;
    submitting?: boolean;
    cancelVariant?: 'primary' | 'secondary' | 'outline';
    submitVariant?: 'primary' | 'secondary' | 'outline';
    className?: string;
}

export function FormActions({
    onCancel,
    cancelLabel = 'Cancelar',
    submitLabel = 'Guardar',
    submitting = false,
    cancelVariant = 'secondary',
    submitVariant = 'primary',
    className = ''
}: FormActionsProps) {
    return (
        <div className={`${styles.formActions} ${className}`}>
            <Button 
                type="button" 
                variant={cancelVariant} 
                onClick={onCancel}
                disabled={submitting}
            >
                {cancelLabel}
            </Button>
            <Button 
                type="submit" 
                variant={submitVariant}
                isLoading={submitting}
            >
                {submitLabel}
            </Button>
        </div>
    );
}
```

---

## 2. Componente Checkbox
Este componente renderiza un checkbox nativo accesible, oculto visualmente, superponiendo un selector interactivo personalizado.

### Componente Checkbox
[Checkbox.tsx](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/Checkbox/Checkbox.tsx)
```tsx
"use client";

import { forwardRef, InputHTMLAttributes, useId } from "react";
import styles from "./Checkbox.module.css";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  description?: string;
  error?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, error, className, ...props }, ref) => {
    const generatedId = useId();
    const id = props.id || generatedId;
    const errorId = error ? `${id}-error` : undefined;

    return (
      <div className={`${styles.checkboxWrapper} ${className || ""}`}>
        <label className={styles.checkboxLabel}>
          <input
            ref={ref}
            id={id}
            type="checkbox"
            className={styles.checkboxInput}
            aria-invalid={!!error}
            aria-describedby={errorId}
            {...props}
          />
          <span
            className={`${styles.checkboxCustom} ${error ? styles.checkboxCustomError : ""}`}
          />
          {label && (
            <span className={styles.checkboxText}>
              {label}
              {props.required && <span className={styles.required}> *</span>}
            </span>
          )}
        </label>
        {description && (
          <span className={styles.checkboxDescription}>{description}</span>
        )}
        {error && (
          <span className={styles.errorText} id={errorId}>
            {error}
          </span>
        )}
      </div>
    );
  },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
```

### Estilos CSS
[Checkbox.module.css](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/Checkbox/Checkbox.module.css)
```css
.checkboxWrapper {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100%;
}

.checkboxLabel {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  position: relative;
  user-select: none;
}

.checkboxInput {
  position: absolute;
  opacity: 0;
  width: 1.125rem;
  height: 1.125rem;
  cursor: pointer;
  margin: 0;
}

.checkboxCustom {
  width: 1.125rem;
  height: 1.125rem;
  min-width: 1.125rem;
  border: 1.5px solid var(--border-card);
  border-radius: var(--radius-sm);
  background-color: var(--bg-card);
  position: relative;
  transition: var(--transition-smooth);
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkboxCustomError {
  border-color: var(--color-danger);
}

.checkboxInput:hover + .checkboxCustom {
  border-color: var(--color-primary);
}

.checkboxInput:focus-visible + .checkboxCustom {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.checkboxInput:checked + .checkboxCustom {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
}

.checkboxInput:checked + .checkboxCustom::after {
  content: "";
  position: absolute;
  width: 0.3rem;
  height: 0.5rem;
  border: solid #ffffff;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg);
  top: 15%;
}

.checkboxInput:disabled + .checkboxCustom {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: var(--bg-app);
}

.checkboxText {
  font-size: var(--fs-sm);
  color: var(--text-main);
  font-weight: 500;
}

.required {
  color: var(--color-danger);
}

.checkboxDescription {
  font-size: var(--fs-xs);
  color: var(--text-muted);
  margin-left: calc(1.125rem + 0.5rem);
}

.errorText {
  font-size: var(--fs-xs);
  color: var(--color-danger);
  margin-top: 0.125rem;
}
```

---

## 3. Componente PasswordInput (con Requisitos y Toggle de Visibilidad)
Un componente robusto de entrada de contraseñas. Incluye un botón para revelar la contraseña, soporte para validación interactiva de requisitos en tiempo real (`PasswordRule`), y estados de foco y validación HTML5 (`setCustomValidity`).

### Componente PasswordInput
[PasswordInput.tsx](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/PasswordInput/PasswordInput.tsx)
```tsx
"use client";

import React, {
  ChangeEvent,
  FocusEvent,
  forwardRef,
  InputHTMLAttributes,
  useMemo,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useId,
} from "react";

import styles from "./PasswordInput.module.css";

export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
  enabled?: boolean;
}

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label?: string;
  error?: string;
  rules?: PasswordRule[];
  showRequirements?: "always" | "focus" | "filled" | "never";
  validationMessage?: string;
  showToggle?: boolean;
  toggleLabels?: {
    show: string;
    hide: string;
  };
  onValidityChange?: (isValid: boolean, results: Record<string, boolean>) => void;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      label,
      error,
      rules = [],
      showRequirements = "focus",
      validationMessage = "La contraseña no cumple los requisitos.",
      showToggle = true,
      toggleLabels = { show: "Mostrar", hide: "Ocultar" },
      onValidityChange,
      className = "",
      defaultValue,
      value,
      onChange,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isFocused, setIsFocused] = useState(false);
    const [revealed, setRevealed] = useState(false);
    const [internalValue, setInternalValue] = useState((value ?? defaultValue ?? "").toString());
    const currentValue = value !== undefined ? value.toString() : internalValue;

    const generatedId = useId();
    const id = props.id || generatedId;
    const errorId = error ? `${id}-error` : undefined;
    const requirementsId = `${id}-requirements`;

    const safeRules = Array.isArray(rules) ? rules : [];
    const activeRules = safeRules.filter((rule) => rule.enabled !== false);
    const activeRuleIds = activeRules.map((r) => r.id).join(",");
    
    const results = useMemo(
      () =>
        activeRules.reduce<Record<string, boolean>>((acc, rule) => {
          try {
            acc[rule.id] = rule.test(currentValue);
          } catch {
            acc[rule.id] = false;
          }
          return acc;
        }, {}),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [currentValue, activeRuleIds]
    );

    const isValid = activeRules.length ? Object.values(results).every(Boolean) : true;

    const shouldShowRequirements =
      showRequirements === "always" ||
      (showRequirements === "focus" && isFocused) ||
      (showRequirements === "filled" && currentValue.length > 0);

    const requirementsRefId = shouldShowRequirements ? requirementsId : undefined;
    const describedBy = [errorId, requirementsRefId].filter(Boolean).join(" ") || undefined;

    const onValidityChangeRef = useRef(onValidityChange);
    useEffect(() => {
      onValidityChangeRef.current = onValidityChange;
    });

    useEffect(() => {
      onValidityChangeRef.current?.(isValid, results);
    }, [isValid, results]);

    useEffect(() => {
      const input = inputRef.current;
      if (!input) return;
      if (!activeRules.length || currentValue.length === 0) {
        input.setCustomValidity("");
        return;
      }
      input.setCustomValidity(isValid ? "" : validationMessage);
    }, [isValid, activeRules.length, currentValue, validationMessage]);

    useImperativeHandle(ref, () => inputRef.current!);

    const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
      const target = event.target;
      onChange?.(event);
      if (value === undefined) {
        setInternalValue(target.value);
      }
    };

    const handleFocus = (event: FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(event);
    };

    const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur?.(event);
    };

    const handleToggle = () => {
      setRevealed((prev) => !prev);
    };

    return (
      <div className={`${styles.group} ${className}`}>
        {label && (
          <label className={styles.label} htmlFor={id}>
            {label}
            {props.required && <span className={styles.required}> *</span>}
          </label>
        )}
        
        <div className={styles.passwordWrapper}>
          <input
            ref={inputRef}
            id={id}
            type={revealed ? "text" : "password"}
            className={`${styles.input} ${error ? styles.inputError : ""} ${
              showToggle ? styles.passwordHasToggle : ""
            }`}
            aria-invalid={!!error}
            aria-describedby={describedBy}
            {...props}
            value={currentValue}
            onChange={handleInput}
            onFocus={handleFocus}
            onBlur={handleBlur}
          />

          {showToggle && (
            <button
              type="button"
              className={styles.passwordToggle}
              onClick={handleToggle}
              aria-label={revealed ? toggleLabels.hide : toggleLabels.show}
              aria-pressed={revealed}
            >
              {revealed ? (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          )}
        </div>

        {error && (
          <span className={styles.errorText} id={errorId}>
            {error}
          </span>
        )}

        {activeRules.length > 0 && shouldShowRequirements && (
          <ul
            className={styles.requirements}
            id={requirementsId}
            aria-live="polite"
            aria-atomic="true"
          >
            {activeRules.map((rule) => (
              <li
                key={rule.id}
                className={`${styles.requirement} ${
                  results[rule.id] ? styles.requirementMet : ""
                }`}
              >
                <span className={styles.requirementIcon} aria-hidden="true" />
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
```

### Estilos CSS
[PasswordInput.module.css](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/PasswordInput/PasswordInput.module.css)
```css
.group {
  display: flex;
  flex-direction: column;
  gap: 0.2812rem;
  width: 100%;
  margin-bottom: 0.9375rem;
}

.label {
  font-size: var(--fs-xs);
  font-weight: 500;
  color: var(--text-muted);
}

.required {
  color: var(--color-danger);
}

.passwordWrapper {
  position: relative;
  display: flex;
  width: 100%;
}

.input {
  padding: 0.4875rem 0.6375rem;
  border: 0.75px solid var(--border-card);
  border-radius: var(--radius-sm);
  font-size: var(--fs-sm);
  color: var(--text-main);
  background-color: var(--bg-card);
  transition: var(--transition-smooth);
  font-family: var(--font-sans);
  width: 100%;
  box-shadow: var(--shadow-sm);
  outline: none;
}

.input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 2.25px color-mix(in srgb, var(--color-primary) 15%, transparent);
}

.input:disabled {
  background-color: var(--bg-app);
  cursor: not-allowed;
}

.inputError {
  border-color: var(--color-danger);
}

.inputError:focus {
  border-color: var(--color-danger);
  box-shadow: 0 0 0 2.25px color-mix(in srgb, var(--color-danger) 15%, transparent);
}

.passwordHasToggle {
  padding-right: 2.5rem;
}

.passwordToggle {
  position: absolute;
  right: 0.5rem;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  transition: color var(--transition-smooth);
  line-height: 0;
}

.passwordToggle:hover {
  color: var(--text-main);
}

.passwordToggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.errorText {
  font-size: var(--fs-xs);
  color: var(--color-danger);
  margin-top: 0.0938rem;
}

/* --- PASSWORD REQUIREMENTS --- */
.requirements {
  list-style: none;
  margin: 0.5rem 0 0 0;
  padding: 0 0 0 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.requirement {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: var(--fs-xs);
  color: var(--text-muted);
}

.requirementIcon {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  border: 1px solid var(--border-card);
  background-color: transparent;
  flex-shrink: 0;
  transition: var(--transition-smooth);
}

.requirementMet {
  color: var(--text-main);
}

.requirementMet .requirementIcon {
  background-color: var(--color-success);
  border-color: var(--color-success);
}
```

---

## 4. Componente Radio Group
Permite seleccionar una opción única entre un conjunto de opciones a través de un layout limpio basado en `<fieldset>`.

### Componente RadioGroup
[RadioGroup.tsx](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/RadioGroup/RadioGroup.tsx)
```tsx
"use client";

import React from "react";
import styles from "./RadioGroup.module.css";

interface RadioOption {
  value: string | number;
  label: string;
}

interface RadioGroupProps {
  id?: string;
  name: string;
  options: RadioOption[];
  defaultValue?: string | number;
  value?: string | number;
  onChange?: (value: string | number) => void;
  label?: string;
  required?: boolean;
  error?: string;
}

export default function RadioGroup({
  id,
  name,
  options,
  defaultValue,
  value,
  onChange,
  label,
  required,
  error,
}: RadioGroupProps) {
  const labelId = label ? `${name}-label` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  const isControlled = value !== undefined;

  return (
    <fieldset className={styles.radioField} id={id}>
      {label && (
        <legend className={styles.label} id={labelId}>
          {label}
          {required && <span className={styles.required}> *</span>}
        </legend>
      )}
      <div className={styles.radioTrack} aria-describedby={errorId} aria-invalid={!!error}>
        {options.map((opt) => {
          const checkedProps = isControlled
            ? { checked: value === opt.value }
            : { defaultChecked: defaultValue === opt.value };

          return (
            <label key={opt.value} className={styles.radioOption}>
              <input
                type="radio"
                name={name}
                value={opt.value}
                {...checkedProps}
                onChange={() => onChange?.(opt.value)}
                required={required}
                className={styles.radioInput}
              />
              <span className={styles.radioCircle} />
              <span className={styles.radioText}>{opt.label}</span>
            </label>
          );
        })}
      </div>

      {error && (
        <span className={styles.errorText} id={errorId}>
          {error}
        </span>
      )}
    </fieldset>
  );
}
```

### Estilos CSS
[RadioGroup.module.css](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/RadioGroup/RadioGroup.module.css)
```css
.radioField {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  width: 100%;
  border: none;
  padding: 0;
  margin: 0;
}

.label {
  font-size: var(--fs-xs);
  font-weight: 500;
  color: var(--text-muted);
  margin-bottom: 0.25rem;
}

.required {
  color: var(--color-danger);
}

.radioTrack {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.radioOption {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  position: relative;
  user-select: none;
}

.radioInput {
  position: absolute;
  opacity: 0;
  width: 1.125rem;
  height: 1.125rem;
  cursor: pointer;
  margin: 0;
}

.radioCircle {
  width: 1.125rem;
  height: 1.125rem;
  min-width: 1.125rem;
  border: 1.5px solid var(--border-card);
  border-radius: 50%;
  background-color: var(--bg-card);
  position: relative;
  transition: var(--transition-smooth);
  display: flex;
  align-items: center;
  justify-content: center;
}

.radioCircle::after {
  content: "";
  position: absolute;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background-color: var(--color-primary);
  transform: scale(0);
  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.radioInput:checked + .radioCircle {
  border-color: var(--color-primary);
}

.radioInput:checked + .radioCircle::after {
  transform: scale(1);
}

.radioInput:hover + .radioCircle {
  border-color: var(--color-primary);
}

.radioInput:focus-visible + .radioCircle {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.radioInput:disabled + .radioCircle {
  opacity: 0.5;
  cursor: not-allowed;
  background-color: var(--bg-app);
}

.radioText {
  font-size: var(--fs-sm);
  color: var(--text-main);
  font-weight: 500;
}

.errorText {
  font-size: var(--fs-xs);
  color: var(--color-danger);
  margin-top: 0.125rem;
}
```

---

## 5. Componente Submit Button
Usa la API nativa de React para detectar si el formulario padre se encuentra enviando una petición (React Server Actions).

### Componente SubmitButton
[Submit.tsx](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/Submit/Submit.tsx)
```tsx
"use client";

import { useFormStatus } from "react-dom";
import { Button } from "@/shared/ui/forms/Button/Button";

interface SubmitButtonProps {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "outline" | "danger";
}

export default function SubmitButton({
  children,
  variant = "primary",
  className,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      variant={variant}
      isLoading={pending}
      className={className}
      disabled={pending}
    >
      {children}
    </Button>
  );
}
```

---

## 6. Componente Toggle Switch
Un interruptor de tipo switch deslizante estilizado sobre un input checkbox nativo.

### Componente ToggleSwitch
[ToggleSwitch.tsx](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/ToggleSwitch/ToggleSwitch.tsx)
```tsx
"use client";

import React from 'react';
import styles from './ToggleSwitch.module.css';

export interface ToggleSwitchProps {
    checked: boolean;
    onChange: (val: boolean) => void;
    disabled?: boolean;
    id?: string;
}

export function ToggleSwitch({
    checked,
    onChange,
    disabled = false,
    id,
}: ToggleSwitchProps) {
    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        onChange(e.target.checked);
    }

    return (
        <label className={`${styles.switch} ${disabled ? styles.disabled : ''}`}>
            <input
                id={id}
                type="checkbox"
                checked={checked}
                onChange={handleChange}
                disabled={disabled}
                className={styles.input}
            />
            <span className={styles.slider} />
        </label>
    );
}
```

### Estilos CSS
[ToggleSwitch.module.css](file:///home/jcrod/proyectos/finanzasMock/src/shared/ui/forms/ToggleSwitch/ToggleSwitch.module.css)
```css
.switch {
    position: relative;
    display: inline-block;
    width: 2.0625rem;
    height: 1.125rem;
    cursor: pointer;
}

.disabled {
    cursor: not-allowed;
    opacity: 0.6;
}

.input {
    opacity: 0;
    width: 0;
    height: 0;
    position: absolute;
}

.slider {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: var(--border-card);
    border: 0.75px solid var(--border-card);
    transition: var(--transition-smooth);
    border-radius: 1.125rem;
}

.slider::before {
    position: absolute;
    content: "";
    height: 0.8438rem;
    width: 0.8438rem;
    left: 0.0938rem;
    bottom: 0.075rem;
    background-color: #ffffff;
    transition: var(--transition-smooth);
    border-radius: 50%;
    box-shadow: var(--shadow-sm);
}

.input:checked + .slider {
    background-color: var(--color-primary);
    border-color: var(--color-primary);
}

.input:focus-visible + .slider {
    outline: 1.5px solid var(--color-primary);
    outline-offset: 1.5px;
}

.input:checked + .slider::before {
    transform: translateX(0.9375rem);
}
```
