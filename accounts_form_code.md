# Código Relacionado con el Formulario de Cuentas (`Accounts`)

Este documento contiene el 100% de la lógica, estilos y flujo de datos del formulario para agregar cuentas, desde el cliente hasta la base de datos.

---

## 1. Estado y Lógica del Formulario (Client-Side)
El formulario se encuentra en el componente de envoltura de cliente. Administra los campos de entrada, valida los campos requeridos, genera dinámicamente estilos bancarios y llama a la Server Action.

### Extracto de `AccountsClientWrapper.tsx`
[AccountsClientWrapper.tsx](file:///home/jcrod/proyectos/finanzasMock/src/features/accounts/components/AccountsClientWrapper.tsx)
```tsx
// Hooks de Estado del Formulario
const [name, setName] = useState('');
const [institution, setInstitution] = useState('');
const [type, setType] = useState('Cuenta bancaria');
const [number, setNumber] = useState('');
const [balance, setBalance] = useState('');
const [currency, setCurrency] = useState('MXN');
const [formError, setFormError] = useState('');
const [submitting, setSubmitting] = useState(false);

// Handler de Envío del Formulario
async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !institution || balance === '') {
        setFormError('Por favor, completa los campos requeridos.');
        return;
    }

    let typeVariant: 'primary' | 'success' | 'warning' = 'primary';
    if (type === 'Tarjeta de crédito') {
        typeVariant = 'warning';
    } else if (type === 'Inversión') {
        typeVariant = 'success';
    }

    // Obtener los estilos visuales del banco de acuerdo al nombre e institución
    const { bankLogoBg, bankLogoContent } = getBankStyle(institution, type, currency);

    setSubmitting(true);
    setFormError('');

    startTransition(async () => {
        try {
            const res = await createAccountAction({
                name,
                institution,
                type,
                typeVariant,
                // Ofuscar los dígitos intermedios guardando sólo los últimos 4 dígitos
                number: number ? `•••• ${number.slice(-4)}` : '•••• 0000',
                balance: Number(balance),
                currency,
                bankLogoBg,
                bankLogoContent
            });

            if (res.isOk) {
                // Actualizar estado local del listado y resetear formulario
                setAccounts(prev => [...prev, res.value]);
                setName('');
                setInstitution('');
                setType('Cuenta bancaria');
                setNumber('');
                setBalance('');
                setCurrency('MXN');
                setIsModalOpen(false); // Cerrar Modal
            } else {
                setFormError(res.error.message);
            }
        } catch (err) {
            console.error("Submit account error:", err);
            setFormError('Error al crear la cuenta. Por favor, intenta de nuevo.');
        } finally {
            setSubmitting(false);
        }
    });
};

// Renderizado JSX del Formulario dentro del Modal
return (
    // ...
    <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Agregar Cuenta">
        <FormError error={formError} />

        <form onSubmit={handleSubmit}>
            <FormInput 
                label="Nombre de la Cuenta"
                type="text"
                placeholder="Ej. Cuenta Corriente Principal, Ahorros Banorte"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={submitting}
            />

            <FormInput 
                label="Institución / Banco"
                type="text"
                placeholder="Ej. BBVA México, Santander, GBM+, Banorte"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                required
                disabled={submitting}
            />

            <div className={styles.formRow}>
                <FormSelect 
                    label="Tipo de Cuenta"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    disabled={submitting}
                >
                    <option value="Cuenta bancaria">Cuenta bancaria</option>
                    <option value="Tarjeta de crédito">Tarjeta de crédito</option>
                    <option value="Inversión">Inversión</option>
                    <option value="Otros">Otros</option>
                </FormSelect>
                <FormInput 
                    label="Últimos 4 Dígitos"
                    type="text"
                    maxLength={4}
                    placeholder="Ej. 1234"
                    value={number}
                    onChange={(e) => setNumber(e.target.value.replace(/\D/g, ''))}
                    disabled={submitting}
                />
            </div>

            <div className={styles.formRow}>
                <FormInput 
                    label="Saldo Inicial"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    required
                    disabled={submitting}
                />
                <FormSelect 
                    label="Divisa / Moneda"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    disabled={submitting}
                >
                    <option value="MXN">MXN ($)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                </FormSelect>
            </div>

            <FormActions 
                onCancel={() => setIsModalOpen(false)}
                submitting={submitting}
                submitLabel="Agregar"
            />
        </form>
    </Modal>
    // ...
);
```

---

## 2. Estilos Locales del Formulario
El diseño del formulario utiliza clases específicas para estructurar la grilla de dos columnas.

[Accounts.module.css](file:///home/jcrod/proyectos/finanzasMock/src/features/accounts/components/Accounts.module.css)
```css
.formRow {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
}
```

---

## 3. Asignación Dinámica de Estilos Bancarios (`getBankStyle`)
Esta función asigna colores específicos del banco (BBVA, Santander, Banorte, GBM) al fondo y al texto del avatar de la cuenta para mejorar las estéticas del dashboard.

[bankStyles.ts](file:///home/jcrod/proyectos/finanzasMock/src/features/accounts/utils/bankStyles.ts)
```typescript
export interface BankStyle {
    bankLogoBg: string;
    bankLogoContent: string;
}

export function getBankStyle(institution: string, type: string, currency?: string): BankStyle {
    let bankLogoBg = '#475569'; // default slate
    let bankLogoContent = institution.substring(0, 4).toUpperCase();

    const instLower = institution.toLowerCase();
    if (instLower.includes('bbva')) {
        bankLogoBg = '#004481';
        bankLogoContent = type === 'Tarjeta de crédito' ? 'TC_B' : 'BBVA';
    } else if (instLower.includes('santander')) {
        bankLogoBg = type === 'Tarjeta de crédito' ? '#eb5757' : '#1a1a1a';
        bankLogoContent = type === 'Tarjeta de crédito' ? 'TC_S' : 'SANT';
    } else if (instLower.includes('banorte')) {
        bankLogoBg = '#e63946';
        bankLogoContent = 'BANO';
    } else if (instLower.includes('gbm')) {
        bankLogoBg = currency === 'USD' ? '#2d2d2d' : '#1db954';
        bankLogoContent = currency === 'USD' ? 'GBM_U' : 'GBM+';
    } else if (type === 'Tarjeta de crédito') {
        bankLogoBg = '#334155';
        bankLogoContent = 'TC_B';
    }
    
    return { bankLogoBg, bankLogoContent };
}
```

---

## 4. Server Action (createAccountAction)
Esta función se ejecuta en el servidor. Verifica que el usuario tenga sesión activa, ejecuta el método de inserción en base de datos de la capa de datos (DAL), y limpia/revalida la caché de Next.js para forzar la actualización de los saldos del layout general.

[actions.ts](file:///home/jcrod/proyectos/finanzasMock/src/shared/services/actions.ts)
```typescript
export async function createAccountAction(input: any): Promise<Result<any>> {
  const userId = await getUserId();
  if (!userId) return err(internalError("No autenticado"));

  const res = await dal.createAccount(input);
  if (res.isOk) {
    revalidatePath("/[lang]", "layout");
  }
  return res;
}
```

---

## 5. Implementación en Base de Datos (DAL)
Dependiendo del entorno y base de datos activa (Drizzle SQLite/Postgres o base de datos mock local de desarrollo), el DAL inserta la cuenta de la siguiente manera.

### Capa Drizzle (Producción/Docker)
[drizzleDal.service.ts](file:///home/jcrod/proyectos/finanzasMock/src/shared/services/drizzleDal.service.ts)
```typescript
async createAccount(acc: Omit<Account, 'id' | 'updatedAt' | 'bankLogoBg' | 'bankLogoContent'>): Promise<Result<Account>> {
  return withTransaction(async (tx) => {
    try {
      const id = `acc_${Math.random().toString(36).substring(2, 9)}`;
      const bankLogoBg = 'rgba(59, 130, 246, 0.1)';
      const bankLogoContent = acc.institution.substring(0, 2).toUpperCase();

      const [newAcc] = await tx.insert(accounts).values({
        id,
        userId: CURRENT_USER_ID,
        name: acc.name,
        number: acc.number,
        type: acc.type,
        typeVariant: acc.typeVariant,
        institution: acc.institution,
        balance: acc.balance * 100, // Multiplica por 100 para almacenar enteros en centavos
        currency: acc.currency,
        bankLogoBg,
        bankLogoContent,
      }).returning();

      return ok({
        ...newAcc,
        balance: newAcc.balance / 100, // Devuelve formato decimal estándar al frontend
        updatedAt: newAcc.updatedAt.toLocaleDateString('es-ES'),
      } as Account);
    } catch (error) {
      return err(databaseError("Error insertando cuenta via Drizzle.", error));
    }
  });
}
```

### Capa Local Mock (Desarrollo sin Docker)
[mockDal.service.ts](file:///home/jcrod/proyectos/finanzasMock/src/shared/services/mockDal.service.ts)
```typescript
async createAccount(account: Omit<Account, 'id' | 'updatedAt' | 'bankLogoBg' | 'bankLogoContent'>): Promise<Result<Account>> {
  try {
    const db = await readJsonDb();
    const newAccount: Account = {
      ...account,
      id: `acc_${Math.random().toString(36).substring(2, 9)}`,
      updatedAt: new Date().toLocaleDateString('es-ES'),
      bankLogoBg: 'rgba(59, 130, 246, 0.1)',
      bankLogoContent: account.institution.substring(0, 2).toUpperCase()
    } as Account;
    db.accounts = [...(db.accounts || []), newAccount];
    await writeJsonDb(db);
    return ok(newAccount);
  } catch (error) {
    return err(databaseError("No se pudo crear la cuenta en la base de datos.", error));
  }
}
```
