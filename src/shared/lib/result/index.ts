import { logger } from "../logger";

export type AppErrorType =
  | "VALIDATION_ERROR"
  | "DATABASE_ERROR"
  | "AUTHORIZATION_ERROR"
  | "NOT_FOUND_ERROR"
  | "CONFLICT_ERROR"
  | "NETWORK_ERROR"
  | "INTERNAL_ERROR";

export interface AppError {
  type: AppErrorType;
  message: string;
  field?: string;
  details?: Record<string, any>;
}

export type Ok<T> = {
  isOk: true;
  isErr: false;
  value: T;
};

export type Err<E> = {
  isOk: false;
  isErr: true;
  error: E;
};

export type Result<T, E = AppError> = Ok<T> | Err<E>;

export const ok = <T>(value: T): Ok<T> => ({
  isOk: true,
  isErr: false,
  value,
});

export const err = <E>(error: E): Err<E> => ({
  isOk: false,
  isErr: true,
  error,
});

export const mapResult = <T, U, E>(result: Result<T, E>, fn: (val: T) => U): Result<U, E> => {
  if (result.isOk) {
    return ok(fn(result.value));
  }
  return result; 
};

export const flatMapResult = <T, U, E>(result: Result<T, E>, fn: (val: T) => Result<U, E>): Result<U, E> => {
  if (result.isOk) {
    return fn(result.value);
  }
  return result;
};

export const validationError = (message: string, field?: string, details?: Record<string, any>): AppError => {
  logger.warn({ type: "VALIDATION_ERROR", field, details }, message);
  return {
    type: "VALIDATION_ERROR",
    message,
    field,
    details,
  };
};

export const databaseError = (message: string, details?: any): AppError => {
  logger.error({ type: "DATABASE_ERROR", details }, message);
  return {
    type: "DATABASE_ERROR",
    message,
    details,
  };
};

export const authorizationError = (message: string = "No autorizado"): AppError => {
  logger.warn({ type: "AUTHORIZATION_ERROR" }, message);
  return {
    type: "AUTHORIZATION_ERROR",
    message,
  };
};

export const notFoundError = (message: string = "Recurso no encontrado"): AppError => {
  logger.info({ type: "NOT_FOUND_ERROR" }, message);
  return {
    type: "NOT_FOUND_ERROR",
    message,
  };
};

export const conflictError = (message: string, field?: string): AppError => {
  logger.warn({ type: "CONFLICT_ERROR", field }, message);
  return {
    type: "CONFLICT_ERROR",
    message,
    field,
  };
};

export const networkError = (message: string = "Error de red"): AppError => {
  logger.error({ type: "NETWORK_ERROR" }, message);
  return {
    type: "NETWORK_ERROR",
    message,
  };
};

export const internalError = (message: string = "Error interno del servidor", details?: any): AppError => {
  logger.fatal({ type: "INTERNAL_ERROR", details }, message);
  return {
    type: "INTERNAL_ERROR",
    message,
    details,
  };
};
