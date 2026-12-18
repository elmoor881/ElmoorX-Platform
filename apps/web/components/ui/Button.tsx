"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface BaseProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  endIcon?: ReactNode;
  full?: boolean;
  children?: ReactNode;
}

const VARIANT: Record<Variant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost",
  danger: "btn-danger",
};

const SIZE: Record<Size, string> = {
  sm: "btn-sm",
  md: "",
  lg: "btn-lg",
};

export function buttonClass({ variant = "primary", size = "md", full = false }: BaseProps = {}) {
  return ["btn", VARIANT[variant], SIZE[size], full ? "w-full" : ""].filter(Boolean).join(" ");
}

type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement>;

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  endIcon,
  full = false,
  className = "",
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`${buttonClass({ variant, size, full })} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 size={16} className="animate-spin" /> : icon}
      {children}
      {!loading && endIcon}
    </button>
  );
}

type ButtonLinkProps = BaseProps & { href: string; target?: string; onClick?: () => void; title?: string; className?: string };

export function ButtonLink({ href, variant = "primary", size = "md", full = false, icon, endIcon, className = "", children, target, onClick, title }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      target={target}
      onClick={onClick}
      title={title}
      className={`${buttonClass({ variant, size, full })} ${className}`}
    >
      {icon}
      {children}
      {endIcon}
    </Link>
  );
}
