import Link from "next/link";
import type { Route } from "next";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary";
export type ButtonSize = "md" | "sm";

interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  responsiveFullWidth?: boolean;
  className?: string;
  children: ReactNode;
}

export type ButtonAsNativeProps = ButtonStyleProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonStyleProps> & {
    href?: undefined;
  };

export type ButtonAsLinkProps = ButtonStyleProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonStyleProps | "href"> & {
    href: Route | `#${string}` | `mailto:${string}` | `http://${string}` | `https://${string}`;
  };

export type ButtonProps = ButtonAsNativeProps | ButtonAsLinkProps;

function buildClassName({
  variant = "secondary",
  size = "md",
  fullWidth = false,
  responsiveFullWidth = false,
  className,
}: Omit<ButtonStyleProps, "children">): string {
  const classes = [
    styles.button,
    variant === "primary" ? styles.primary : styles.secondary,
  ];

  if (size === "sm") {
    classes.push(styles.compact);
  }
  if (fullWidth) {
    classes.push(styles.fullWidth);
  }
  if (responsiveFullWidth) {
    classes.push(styles.responsiveFullWidth);
  }
  if (className) {
    classes.push(className);
  }

  return classes.join(" ");
}

function isInternalRoute(href: string): href is Route {
  return href.startsWith("/") && !href.startsWith("//");
}

export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const {
      href,
      variant = "secondary",
      size = "md",
      fullWidth = false,
      responsiveFullWidth = false,
      className,
      children,
      ...anchorProps
    } = props;

    const combinedClassName = buildClassName({
      variant,
      size,
      fullWidth,
      responsiveFullWidth,
      className,
    });

    if (isInternalRoute(href)) {
      return (
        <Link href={href} className={combinedClassName} {...anchorProps}>
          {children}
        </Link>
      );
    }

    return (
      <a href={href} className={combinedClassName} {...anchorProps}>
        {children}
      </a>
    );
  }

  const {
    type = "button",
    variant = "secondary",
    size = "md",
    fullWidth = false,
    responsiveFullWidth = false,
    className,
    children,
    ...buttonProps
  } = props;

  const combinedClassName = buildClassName({
    variant,
    size,
    fullWidth,
    responsiveFullWidth,
    className,
  });

  return (
    <button type={type} className={combinedClassName} {...buttonProps}>
      {children}
    </button>
  );
}
