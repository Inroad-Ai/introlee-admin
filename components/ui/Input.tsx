import type { InputHTMLAttributes } from "react";

import { CONTROL_CLASSES, CONTROL_DENSE_CLASSES } from "./control-styles";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** 40px control for filter bars and dialogs. */
  dense?: boolean;
}

export function Input({ className = "", dense = false, ...props }: InputProps) {
  return (
    <input
      className={`${dense ? CONTROL_DENSE_CLASSES : CONTROL_CLASSES} ${className}`}
      {...props}
    />
  );
}
