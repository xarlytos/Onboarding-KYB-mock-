import React from 'react';
import clsx from 'clsx';

// Typography component interfaces
interface TypographyProps {
  children: React.ReactNode;
  className?: string;
  gradient?: boolean;
  color?: 'default' | 'primary' | 'secondary' | 'accent' | 'muted' | 'success' | 'warning' | 'error';
  align?: 'left' | 'center' | 'right';
  truncate?: boolean;
}

// Display headings (largest)
export const Display1: React.FC<TypographyProps> = ({
  children,
  className,
  gradient = false,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <h1 className={clsx(
      'font-display text-display-1',
      gradient ? 'text-gradient-primary' : colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </h1>
  );
};

export const Display2: React.FC<TypographyProps> = ({
  children,
  className,
  gradient = false,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <h1 className={clsx(
      'font-display text-display-2',
      gradient ? 'text-gradient-primary' : colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </h1>
  );
};

export const Display3: React.FC<TypographyProps> = ({
  children,
  className,
  gradient = false,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <h1 className={clsx(
      'font-display text-display-3',
      gradient ? 'text-gradient-primary' : colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </h1>
  );
};

// Standard headings
export const Heading1: React.FC<TypographyProps> = ({
  children,
  className,
  gradient = false,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <h1 className={clsx(
      'font-display text-h1',
      gradient ? 'text-gradient-primary' : colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </h1>
  );
};

export const Heading2: React.FC<TypographyProps> = ({
  children,
  className,
  gradient = false,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <h2 className={clsx(
      'font-display text-h2',
      gradient ? 'text-gradient-primary' : colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </h2>
  );
};

export const Heading3: React.FC<TypographyProps> = ({
  children,
  className,
  gradient = false,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <h3 className={clsx(
      'font-sans text-h3',
      gradient ? 'text-gradient-primary' : colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </h3>
  );
};

export const Heading4: React.FC<TypographyProps> = ({
  children,
  className,
  gradient = false,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <h4 className={clsx(
      'font-sans text-h4',
      gradient ? 'text-gradient-primary' : colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </h4>
  );
};

export const Heading5: React.FC<TypographyProps> = ({
  children,
  className,
  gradient = false,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <h5 className={clsx(
      'font-sans text-h5',
      gradient ? 'text-gradient-primary' : colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </h5>
  );
};

export const Heading6: React.FC<TypographyProps> = ({
  children,
  className,
  gradient = false,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <h6 className={clsx(
      'font-sans text-h6',
      gradient ? 'text-gradient-primary' : colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </h6>
  );
};

// Body text components
export const BodyLarge: React.FC<TypographyProps> = ({
  children,
  className,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <p className={clsx(
      'font-sans text-body-lg',
      colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </p>
  );
};

export const Body: React.FC<TypographyProps> = ({
  children,
  className,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <p className={clsx(
      'font-sans text-body',
      colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </p>
  );
};

export const BodySmall: React.FC<TypographyProps> = ({
  children,
  className,
  color = 'default',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <p className={clsx(
      'font-sans text-body-sm',
      colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </p>
  );
};

// Specialty text components
export const Caption: React.FC<TypographyProps> = ({
  children,
  className,
  color = 'muted',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <span className={clsx(
      'font-sans text-caption',
      colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </span>
  );
};

export const Overline: React.FC<TypographyProps> = ({
  children,
  className,
  color = 'muted',
  align = 'left',
  truncate = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white',
    primary: 'text-primary-600 dark:text-primary-400',
    secondary: 'text-secondary-600 dark:text-secondary-400',
    accent: 'text-accent-600 dark:text-accent-400',
    muted: 'text-neutral-500 dark:text-neutral-400',
    success: 'text-success-600 dark:text-success-400',
    warning: 'text-warning-600 dark:text-warning-400',
    error: 'text-error-600 dark:text-error-400',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <span className={clsx(
      'font-sans text-overline uppercase',
      colorClasses[color],
      alignClasses[align],
      { 'truncate': truncate },
      className
    )}>
      {children}
    </span>
  );
};

// Code text component
interface CodeProps extends Omit<TypographyProps, 'gradient'> {
  inline?: boolean;
  language?: string;
}

export const Code: React.FC<CodeProps> = ({
  children,
  className,
  color = 'default',
  align = 'left',
  truncate = false,
  inline = false,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white bg-neutral-100 dark:bg-neutral-800',
    primary: 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20',
    secondary: 'text-secondary-600 dark:text-secondary-400 bg-secondary-50 dark:bg-secondary-900/20',
    accent: 'text-accent-600 dark:text-accent-400 bg-accent-50 dark:bg-accent-900/20',
    muted: 'text-neutral-500 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-800',
    success: 'text-success-600 dark:text-success-400 bg-success-50 dark:bg-success-900/20',
    warning: 'text-warning-600 dark:text-warning-400 bg-warning-50 dark:bg-warning-900/20',
    error: 'text-error-600 dark:text-error-400 bg-error-50 dark:bg-error-900/20',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  if (inline) {
    return (
      <code className={clsx(
        'font-mono text-sm px-1.5 py-0.5 rounded-md',
        colorClasses[color],
        { 'truncate': truncate },
        className
      )}>
        {children}
      </code>
    );
  }

  return (
    <pre className={clsx(
      'font-mono text-sm p-4 rounded-lg overflow-x-auto',
      colorClasses[color],
      alignClasses[align],
      className
    )}>
      <code>{children}</code>
    </pre>
  );
};

// Link component
interface LinkProps extends Omit<TypographyProps, 'gradient'> {
  href?: string;
  external?: boolean;
  underline?: boolean;
  onClick?: () => void;
}

export const Link: React.FC<LinkProps> = ({
  children,
  className,
  color = 'primary',
  align = 'left',
  truncate = false,
  href,
  external = false,
  underline = true,
  onClick,
}) => {
  const colorClasses = {
    default: 'text-neutral-900 dark:text-white hover:text-neutral-700 dark:hover:text-neutral-300',
    primary: 'text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300',
    secondary: 'text-secondary-600 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300',
    accent: 'text-accent-600 dark:text-accent-400 hover:text-accent-700 dark:hover:text-accent-300',
    muted: 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300',
    success: 'text-success-600 dark:text-success-400 hover:text-success-700 dark:hover:text-success-300',
    warning: 'text-warning-600 dark:text-warning-400 hover:text-warning-700 dark:hover:text-warning-300',
    error: 'text-error-600 dark:text-error-400 hover:text-error-700 dark:hover:text-error-300',
  };

  const alignClasses = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  };

  return (
    <a
      href={href}
      onClick={onClick}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={clsx(
        'font-sans transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded-sm',
        colorClasses[color],
        alignClasses[align],
        {
          'underline decoration-2 underline-offset-2 hover:decoration-4': underline,
          'truncate': truncate,
        },
        className
      )}
    >
      {children}
      {external && <span className="ml-1 text-xs">↗</span>}
    </a>
  );
};

// Typography showcase component for testing
export const TypographyShowcase: React.FC = () => {
  return (
    <div className="p-8 space-y-8 max-w-4xl mx-auto">
      <div className="space-y-4">
        <Overline>Display Typography</Overline>
        <Display1 gradient>This is Display 1 with gradient</Display1>
        <Display2 color="primary">This is Display 2</Display2>
        <Display3 color="secondary">This is Display 3</Display3>
      </div>

      <div className="space-y-4">
        <Overline>Headings</Overline>
        <Heading1 gradient>This is Heading 1 with gradient</Heading1>
        <Heading2 color="primary">This is Heading 2</Heading2>
        <Heading3 color="secondary">This is Heading 3</Heading3>
        <Heading4>This is Heading 4</Heading4>
        <Heading5>This is Heading 5</Heading5>
        <Heading6>This is Heading 6</Heading6>
      </div>

      <div className="space-y-4">
        <Overline>Body Text</Overline>
        <BodyLarge>
          This is large body text with optimal line height for readability. Perfect for introductory paragraphs and important content.
        </BodyLarge>
        <Body>
          This is regular body text with line-height 1.6 for optimal readability. It works well for most content and provides a comfortable reading experience across all devices.
        </Body>
        <BodySmall color="muted">
          This is small body text, perfect for captions, metadata, and secondary information that needs to be legible but not prominent.
        </BodySmall>
      </div>

      <div className="space-y-4">
        <Overline>Specialty Text</Overline>
        <Caption>This is caption text for images and small notes</Caption>
        <br />
        <Overline color="primary">This is overline text for categories</Overline>
        <br />
        <Link href="#" color="primary">This is a primary link</Link>
        <br />
        <Link href="#" color="secondary" external>External link with icon</Link>
      </div>

      <div className="space-y-4">
        <Overline>Code</Overline>
        <Body>
          Use <Code inline color="primary">npm install</Code> to install dependencies.
        </Body>
        <Code language="javascript">{`
function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet('World'));
        `}</Code>
      </div>
    </div>
  );
};