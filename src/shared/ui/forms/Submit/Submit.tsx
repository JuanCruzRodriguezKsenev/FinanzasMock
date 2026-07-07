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
