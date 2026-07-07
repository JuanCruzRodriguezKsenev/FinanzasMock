"use client";

import { useState } from "react";
import { AppError, Result } from "../lib/result";

interface UseActionOptions<T, E> {
  onSuccess?: (data: T) => void;
  onError?: (error: E) => void;
}

export function useAction<Input, Output, Err = AppError>(
  action: (input: Input) => Promise<Result<Output, Err>>,
  options?: UseActionOptions<Output, Err>
) {
  const [isExecuting, setIsExecuting] = useState(false);
  const [data, setData] = useState<Output | null>(null);
  const [error, setError] = useState<Err | null>(null);

  const execute = async (input: Input) => {
    setIsExecuting(true);
    setError(null);
    setData(null);

    try {
      const result = await action(input);

      if (result.isOk) {
        setData(result.value);
        options?.onSuccess?.(result.value);
      } else {
        setError(result.error);
        options?.onError?.(result.error);
      }
    } catch (err) {
      const fallbackError = {
        type: "NETWORK_ERROR",
        message: err instanceof Error ? err.message : "Error inesperado de conexión",
      } as unknown as Err;
      
      setError(fallbackError);
      options?.onError?.(fallbackError);
    } finally {
      setIsExecuting(false);
    }
  };

  return {
    execute,
    isExecuting,
    data,
    error,
    reset: () => {
      setData(null);
      setError(null);
      setIsExecuting(false);
    }
  };
}
