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
