"use client";

import { useActionState, useRef, useState } from "react";
import { AppError, Result } from "../lib/result";

interface UseFormActionOptions<T, E> {
  onSuccess?: (data: T) => void;
  onError?: (error: E) => void;
}

export function useFormAction<Input, Output, Err = AppError>(
  action: (input: Input) => Promise<Result<Output, Err>>,
  options?: UseFormActionOptions<Output, Err>
) {
  const [resetKey, setResetKey] = useState(0);

  // Usar refs para almacenar los event handlers de callbacks.
  // Evita re-inicializaciones de efectos y re-renders causados por referencias inestables en props.
  const onSuccessRef = useRef(options?.onSuccess);
  const onErrorRef   = useRef(options?.onError);

  onSuccessRef.current = options?.onSuccess;
  onErrorRef.current   = options?.onError;

  const [state, formAction, isPending] = useActionState(
    async (prevState: Result<Output, Err> | null, formData: FormData) => {
      const rawData = Object.fromEntries(formData.entries());
      const res = await action(rawData as unknown as Input);
      
      if (res.isOk) {
        onSuccessRef.current?.(res.value);
        setResetKey(k => k + 1);
      } else {
        onErrorRef.current?.(res.error);
      }
      return res;
    },
    null
  );

  return {
    state,
    formAction,
    isPending,
    resetKey,
  };
}
