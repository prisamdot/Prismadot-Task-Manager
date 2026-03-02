
import React, { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
}

const Button: React.FC<ButtonProps> = ({ children, className, variant = 'primary', ...props }) => {
  const baseClasses = 'inline-flex items-center justify-center px-4 py-2 border rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none';

  const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'border-transparent text-white bg-prisma-dark-blue hover:bg-opacity-90 focus:ring-prisma-light-blue',
    secondary: 'border-prisma-gray-300 text-prisma-gray-700 bg-white hover:bg-prisma-gray-50 focus:ring-prisma-dark-blue',
    danger: 'border-transparent text-white bg-red-600 hover:bg-red-700 focus:ring-red-500',
  };

  const classes = [baseClasses, variantClasses[variant], className ?? ''].join(' ').trim();

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
};

export default Button;
