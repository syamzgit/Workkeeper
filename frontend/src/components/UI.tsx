import React, { FC, ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
}

export const Card: FC<CardProps> = ({
  children,
  className = "",
  onClick,
  hover = false,
}) => (
  <div
    onClick={onClick}
    className={`
      bg-white dark:bg-dark-800 rounded-xl border border-gray-100 dark:border-dark-700
      shadow-card dark:shadow-card-dark p-6
      transition-all duration-200 ease-out
      ${hover ? "hover:shadow-card-hover hover:-translate-y-0.5 cursor-pointer" : ""}
      ${onClick ? "cursor-pointer" : ""}
      ${className}
    `}
  >
    {children}
  </div>
);

interface BadgeProps {
  children: ReactNode;
  variant?: "primary" | "success" | "warning" | "danger" | "info" | "neutral";
  size?: "sm" | "md" | "lg";
  dot?: boolean;
  className?: string;
}

export const Badge: FC<BadgeProps> = ({
  children,
  variant = "primary",
  size = "sm",
  dot = false,
  className = "",
}) => {
  const variants = {
    primary:
      "bg-primary-50 text-primary-700 ring-primary-600/10 dark:bg-primary-950/50 dark:text-primary-300 dark:ring-primary-400/20",
    success:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-400/20",
    warning:
      "bg-amber-50 text-amber-700 ring-amber-600/10 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-400/20",
    danger:
      "bg-rose-50 text-rose-700 ring-rose-600/10 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-400/20",
    info: "bg-sky-50 text-sky-700 ring-sky-600/10 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-400/20",
    neutral:
      "bg-gray-50 text-gray-600 ring-gray-500/10 dark:bg-dark-700 dark:text-gray-300 dark:ring-gray-400/20",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-2.5 py-1 text-sm",
    lg: "px-3 py-1.5 text-sm",
  };

  const dotColors = {
    primary: "bg-primary-500",
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    danger: "bg-rose-500",
    info: "bg-sky-500",
    neutral: "bg-gray-400",
  };

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-md font-medium ring-1 ring-inset
        ${variants[variant]} ${sizes[size]} ${className}
      `}
    >
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full ${dotColors[variant]}`} />
      )}
      {children}
    </span>
  );
};

interface ButtonProps {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "ghost" | "success";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
}

export const Button: FC<ButtonProps> = ({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  className = "",
  onClick,
  type = "button",
}) => {
  const variants = {
    primary:
      "bg-primary-600 hover:bg-primary-700 active:bg-primary-800 text-white shadow-sm dark:bg-primary-600 dark:hover:bg-primary-500",
    secondary:
      "bg-white hover:bg-gray-50 active:bg-gray-100 text-gray-700 border border-gray-300 shadow-sm dark:bg-dark-700 dark:hover:bg-dark-600 dark:text-gray-200 dark:border-dark-600",
    danger:
      "bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-sm",
    ghost:
      "bg-transparent hover:bg-gray-100 active:bg-gray-200 text-gray-700 dark:hover:bg-dark-700 dark:active:bg-dark-600 dark:text-gray-300",
    success:
      "bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2 text-sm gap-2",
    lg: "px-5 py-2.5 text-base gap-2",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        inline-flex items-center justify-center rounded-lg font-medium
        transition-all duration-150 ease-out
        focus-visible:ring-2 focus-visible:ring-primary-500/40 focus-visible:ring-offset-1
        disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none
        ${variants[variant]} ${sizes[size]} ${className}
      `}
    >
      {loading && (
        <svg
          className="animate-spin h-4 w-4 shrink-0"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {loading ? "Loading..." : children}
    </button>
  );
};

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className = "", ...props }, ref) => (
    <div className="flex flex-col">
      {label && (
        <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <input
        ref={ref}
        {...props}
        className={`
          px-3.5 py-2 text-sm border rounded-lg
          bg-white dark:bg-dark-800
          text-gray-900 dark:text-white
          placeholder:text-gray-400 dark:placeholder:text-gray-500
          border-gray-300 dark:border-dark-600
          focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
          dark:focus:ring-primary-400/30 dark:focus:border-primary-400
          transition-colors duration-150
          ${error ? "border-rose-400 focus:ring-rose-500/30 focus:border-rose-500" : ""}
          ${props.disabled ? "opacity-50 cursor-not-allowed bg-gray-50 dark:bg-dark-900" : ""}
          ${className}
        `}
      />
      {error && (
        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>
      )}
      {hint && !error && (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      )}
    </div>
  ),
);
Input.displayName = "Input";

interface SelectProps {
  label?: string;
  options: Array<{ value: string; label: string }>;
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export const Select: FC<SelectProps> = ({
  label,
  options,
  value,
  onChange,
  error,
  disabled = false,
  className = "",
}) => (
  <div className="flex flex-col">
    {label && (
      <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
    )}
    <select
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={disabled}
      className={`
        px-3.5 py-2 text-sm border rounded-lg
        bg-white dark:bg-dark-800
        text-gray-900 dark:text-white
        border-gray-300 dark:border-dark-600
        focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
        dark:focus:ring-primary-400/30 dark:focus:border-primary-400
        transition-colors duration-150
        ${error ? "border-rose-400" : ""}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        ${className}
      `}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    {error && (
      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>
    )}
  </div>
);

interface TextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, error, className = "", ...props }, ref) => (
    <div className="flex flex-col">
      {label && (
        <label className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        {...props}
        className={`
          px-3.5 py-2 text-sm border rounded-lg
          bg-white dark:bg-dark-800
          text-gray-900 dark:text-white
          placeholder:text-gray-400 dark:placeholder:text-gray-500
          border-gray-300 dark:border-dark-600
          focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500
          dark:focus:ring-primary-400/30 dark:focus:border-primary-400
          transition-colors duration-150 resize-none
          ${error ? "border-rose-400" : ""}
          ${props.disabled ? "opacity-50 cursor-not-allowed" : ""}
          ${className}
        `}
      />
      {error && (
        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p>
      )}
    </div>
  ),
);
TextArea.displayName = "TextArea";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "full";
  showCloseButton?: boolean;
  className?: string;
}

export const Modal: FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  showCloseButton = true,
  className = "",
}) => {
  if (!isOpen) return null;

  const sizes = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-2xl",
    "2xl": "max-w-3xl",
    "3xl": "max-w-4xl",
    "4xl": "max-w-5xl",
    full: "max-w-[90vw]",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-gray-900/50 dark:bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={`
          relative bg-white dark:bg-dark-800 rounded-2xl shadow-modal
          ${sizes[size]} w-full animate-scale-in
          border border-gray-200/50 dark:border-dark-700/50
          max-h-[90vh] flex flex-col
          ${className}
        `}
      >
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-dark-700 px-6 py-4 shrink-0">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {title}
          </h2>
          {showCloseButton && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-lg p-1 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "info" | "warning" | "danger" | "success";
  isLoading?: boolean;
}

export const Dialog: FC<DialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "info",
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const iconColors = {
    info: "text-primary-600 bg-primary-50 dark:bg-primary-950/50",
    warning: "text-amber-600 bg-amber-50 dark:bg-amber-950/50",
    danger: "text-rose-600 bg-rose-50 dark:bg-rose-950/50",
    success: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50",
  };

  const confirmButtonVariant =
    type === "danger" ? "danger" : type === "success" ? "success" : "primary";

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} showCloseButton={false} size="sm">
      <div className="flex flex-col items-center text-center">
        <div className={`mb-4 rounded-full p-3 ${iconColors[type]}`}>
          {type === "danger" ? (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          ) : (
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">{message}</p>
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={isLoading}>
          {cancelText}
        </Button>
        <Button variant={confirmButtonVariant} onClick={onConfirm} loading={isLoading}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
};

interface ToastProps {
  id: string;
  message: string;
  type: "success" | "error" | "warning" | "info";
  duration?: number;
  onClose: (id: string) => void;
}

export const Toast: FC<ToastProps> = ({
  id,
  message,
  type,
  duration = 4000,
  onClose,
}) => {
  React.useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => onClose(id), duration);
      return () => clearTimeout(timer);
    }
  }, [id, duration, onClose]);

  const styles = {
    success:
      "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-800",
    error:
      "bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-800",
    warning:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-800",
    info: "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/80 dark:text-sky-200 dark:border-sky-800",
  };

  const icons = {
    success: (
      <svg className="h-5 w-5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    error: (
      <svg className="h-5 w-5 text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    warning: (
      <svg className="h-5 w-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    ),
    info: (
      <svg className="h-5 w-5 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  };

  return (
    <div
      className={`
        flex items-center gap-3 rounded-xl border px-4 py-3 shadow-dropdown
        backdrop-blur-sm animate-slide-down
        ${styles[type]}
      `}
    >
      {icons[type]}
      <p className="text-sm font-medium flex-1">{message}</p>
      <button
        onClick={() => onClose(id)}
        className="text-current opacity-50 hover:opacity-100 transition-opacity p-0.5"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: Array<Omit<ToastProps, "onClose">>;
  onClose: (id: string) => void;
}

export const ToastContainer: FC<ToastContainerProps> = ({ toasts, onClose }) => (
  <div className="fixed top-4 right-4 z-[60] space-y-2 pointer-events-none max-w-sm w-full">
    {toasts.map((toast) => (
      <div key={toast.id} className="pointer-events-auto">
        <Toast {...toast} onClose={onClose} />
      </div>
    ))}
  </div>
);

interface TabsContextType {
  value: string;
  onValueChange: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextType | undefined>(undefined);

interface TabsRootProps {
  value: string;
  onValueChange: (value: string) => void;
  children: ReactNode;
  className?: string;
}

export const TabsRoot: FC<TabsRootProps> = ({
  value,
  onValueChange,
  children,
  className = "",
}) => (
  <TabsContext.Provider value={{ value, onValueChange }}>
    <div className={className}>{children}</div>
  </TabsContext.Provider>
);

interface TabsListProps {
  children: ReactNode;
  className?: string;
}

export const TabsList: FC<TabsListProps> = ({ children, className = "" }) => (
  <div
    className={`
      flex bg-gray-100 dark:bg-dark-800 rounded-xl p-1 gap-1
      ${className}
    `}
  >
    {children}
  </div>
);

interface TabsTriggerProps {
  value: string;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}

export const TabsTrigger: FC<TabsTriggerProps> = ({
  value,
  children,
  className = "",
  disabled = false,
}) => {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error("TabsTrigger must be used within TabsRoot");

  const { value: activeValue, onValueChange } = context;
  const isActive = activeValue === value;

  return (
    <button
      onClick={() => !disabled && onValueChange(value)}
      disabled={disabled}
      className={`
        flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
        ${
          isActive
            ? "bg-white dark:bg-dark-700 text-gray-900 dark:text-white shadow-sm"
            : disabled
              ? "text-gray-400 cursor-not-allowed"
              : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        }
        ${className}
      `}
    >
      {children}
    </button>
  );
};

interface TabsContentProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export const TabsContent: FC<TabsContentProps> = ({
  value,
  children,
  className = "",
}) => {
  const context = React.useContext(TabsContext);
  if (!context) throw new Error("TabsContent must be used within TabsRoot");

  if (context.value !== value) return null;

  return <div className={`mt-4 animate-fade-in ${className}`}>{children}</div>;
};

export { TabsRoot as Tabs };

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination: FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  className = "",
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const getPageNumbers = (): (number | "...")[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | "...")[] = [1];
    if (currentPage > 3) pages.push("...");
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className={`flex items-center justify-between pt-4 ${className}`}>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Showing <span className="font-medium text-gray-700 dark:text-gray-300">{startItem}–{endItem}</span> of <span className="font-medium text-gray-700 dark:text-gray-300">{totalItems}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 border border-gray-200 dark:border-dark-600"
        >
          Prev
        </button>
        {getPageNumbers().map((page, idx) =>
          page === "..." ? (
            <span key={`dots-${idx}`} className="px-1.5 text-xs text-gray-400">...</span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                page === currentPage
                  ? "bg-primary-600 text-white shadow-sm"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700"
              }`}
            >
              {page}
            </button>
          ),
        )}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 border border-gray-200 dark:border-dark-600"
        >
          Next
        </button>
      </div>
    </div>
  );
};

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export const EmptyState: FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = "",
}) => (
  <div className={`flex flex-col items-center justify-center py-12 text-center ${className}`}>
    {icon && (
      <div className="mb-4 rounded-full bg-gray-100 dark:bg-dark-700 p-4 text-gray-400 dark:text-gray-500">
        {icon}
      </div>
    )}
    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">{title}</h3>
    {description && (
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 max-w-sm">
        {description}
      </p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Spinner: FC<SpinnerProps> = ({ size = "md", className = "" }) => {
  const sizes = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <svg
      className={`animate-spin text-primary-600 dark:text-primary-400 ${sizes[size]} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
};

export const PageLoading: FC<{ message?: string }> = ({
  message = "Loading...",
}) => (
  <div className="flex h-[60vh] items-center justify-center">
    <div className="text-center">
      <Spinner size="lg" className="mx-auto mb-4" />
      <p className="text-sm text-gray-500 dark:text-gray-400">{message}</p>
    </div>
  </div>
);

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: string; positive: boolean };
  bgClass?: string;
  className?: string;
}

export const StatCard: FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  bgClass = "",
  className = "",
}) => (
  <Card className={`${bgClass} ${className}`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-bold text-gray-900 dark:text-white">
          {value}
        </p>
        {trend && (
          <p
            className={`mt-1 text-xs font-medium ${
              trend.positive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {trend.positive ? "+" : ""}
            {trend.value}
          </p>
        )}
      </div>
      <div className="rounded-xl bg-white/60 dark:bg-dark-700/60 p-3">
        {icon}
      </div>
    </div>
  </Card>
);

interface SkeletonProps {
  className?: string;
  variant?: "text" | "circle" | "rect";
  width?: string | number;
  height?: string | number;
  count?: number;
}

export const Skeleton: FC<SkeletonProps> = ({
  className = "",
  variant = "text",
  width,
  height,
  count = 1,
}) => {
  const base = "animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-dark-700 dark:via-dark-600 dark:to-dark-700 bg-[length:400%_100%]";
  const shapes = {
    text: "h-4 rounded",
    circle: "rounded-full",
    rect: "rounded-lg",
  };

  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === "number" ? `${width}px` : width;
  if (height) style.height = typeof height === "number" ? `${height}px` : height;

  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`${base} ${shapes[variant]} ${className}`} style={style} />
      ))}
    </>
  );
};

export const SkeletonCard: FC<{ lines?: number }> = ({ lines = 3 }) => (
  <Card className="space-y-3">
    <Skeleton variant="text" className="h-3 w-24" />
    <Skeleton variant="text" className="h-7 w-16" />
    {Array.from({ length: lines - 2 }).map((_, i) => (
      <Skeleton key={i} variant="text" className={`h-3 ${i % 2 === 0 ? "w-full" : "w-3/4"}`} />
    ))}
  </Card>
);

export const SkeletonTable: FC<{ rows?: number; cols?: number }> = ({ rows = 5, cols = 4 }) => (
  <div className="space-y-3">
    <div className="flex gap-4">
      {Array.from({ length: cols }).map((_, i) => (
        <Skeleton key={i} variant="text" className="h-3 flex-1" />
      ))}
    </div>
    {Array.from({ length: rows }).map((_, r) => (
      <div key={r} className="flex gap-4 items-center">
        <Skeleton variant="circle" className="h-8 w-8 shrink-0" />
        {Array.from({ length: cols - 1 }).map((_, c) => (
          <Skeleton key={c} variant="text" className="h-4 flex-1" />
        ))}
      </div>
    ))}
  </div>
);

interface TooltipProps {
  children: ReactNode;
  content: string;
  position?: "top" | "bottom" | "left" | "right";
}

export const Tooltip: FC<TooltipProps> = ({ children, content, position = "top" }) => {
  const posMap = {
    top:    "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left:   "right-full top-1/2 -translate-y-1/2 mr-2",
    right:  "left-full top-1/2 -translate-y-1/2 ml-2",
  };
  const arrowMap = {
    top:    "top-full left-1/2 -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent border-t-gray-900 dark:border-t-dark-600",
    bottom: "bottom-full left-1/2 -translate-x-1/2 border-l-transparent border-r-transparent border-t-transparent border-b-gray-900 dark:border-b-dark-600",
    left:   "left-full top-1/2 -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent border-l-gray-900 dark:border-l-dark-600",
    right:  "right-full top-1/2 -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent border-r-gray-900 dark:border-r-dark-600",
  };

  return (
    <div className="relative group inline-flex">
      {children}
      <div className={`absolute ${posMap[position]} z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150`}>
        <div className="relative">
          <div className="px-2.5 py-1.5 text-xs font-medium text-white bg-gray-900 dark:bg-dark-600 rounded-lg whitespace-nowrap shadow-lg">
            {content}
          </div>
          <div className={`absolute w-0 h-0 border-4 ${arrowMap[position]}`} />
        </div>
      </div>
    </div>
  );
};

interface MiniCalendarProps {
  selectedDate: string; // YYYY-MM-DD
  onDateSelect: (date: string) => void;
  highlightedDates?: Map<string, { color: string; label?: string }>;
  minDate?: string;
  maxDate?: string;
  className?: string;
}

export const MiniCalendar: FC<MiniCalendarProps> = ({
  selectedDate,
  onDateSelect,
  highlightedDates = new Map(),
  minDate,
  maxDate,
  className = "",
}) => {
  const [viewDate, setViewDate] = React.useState(() => {
    const d = selectedDate ? new Date(selectedDate + "T00:00:00") : new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });

  const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const formatDate = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  };

  const isToday = (dateStr: string) => {
    const today = new Date();
    return dateStr === formatDate(today.getFullYear(), today.getMonth(), today.getDate());
  };

  const isDisabled = (dateStr: string) => {
    if (minDate && dateStr < minDate) return true;
    if (maxDate && dateStr > maxDate) return true;
    return false;
  };

  const isWeekend = (dayOfWeek: number) => dayOfWeek === 0 || dayOfWeek === 6;

  const prevMonth = () => {
    setViewDate(prev => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const nextMonth = () => {
    setViewDate(prev => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  const goToToday = () => {
    const today = new Date();
    setViewDate({ year: today.getFullYear(), month: today.getMonth() });
    onDateSelect(formatDate(today.getFullYear(), today.getMonth(), today.getDate()));
  };

  const daysInMonth = getDaysInMonth(viewDate.year, viewDate.month);
  const firstDay = getFirstDayOfMonth(viewDate.year, viewDate.month);

  const prevMonthDays = getDaysInMonth(viewDate.year, viewDate.month - 1);
  const prevDays = Array.from({ length: firstDay }, (_, i) => prevMonthDays - firstDay + i + 1);

  const currentDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Fill the grid out to 6 rows * 7 days = 42 cells
  const totalCells = 42;
  const nextDaysCount = totalCells - firstDay - daysInMonth;
  const nextDays = Array.from({ length: nextDaysCount }, (_, i) => i + 1);

  return (
    <div className={`bg-white dark:bg-dark-800 rounded-xl border border-gray-100 dark:border-dark-700 p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prevMonth}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500 dark:text-gray-400 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="text-center">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
            {MONTHS[viewDate.month]} {viewDate.year}
          </h4>
          <button
            onClick={goToToday}
            className="text-[10px] font-medium text-primary-600 dark:text-primary-400 hover:underline"
          >
            Today
          </button>
        </div>
        <button
          onClick={nextMonth}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700 text-gray-500 dark:text-gray-400 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAYS.map((day, i) => (
          <div
            key={day}
            className={`text-center text-[10px] font-semibold py-1 ${
              isWeekend(i) ? "text-rose-400 dark:text-rose-500" : "text-gray-400 dark:text-gray-500"
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {prevDays.map((day) => (
          <div
            key={`prev-${day}`}
            className="h-8 flex items-center justify-center text-xs text-gray-300 dark:text-gray-600"
          >
            {day}
          </div>
        ))}

        {currentDays.map((day) => {
          const dateStr = formatDate(viewDate.year, viewDate.month, day);
          const dayOfWeek = new Date(viewDate.year, viewDate.month, day).getDay();
          const isSelected = dateStr === selectedDate;
          const todayHighlight = isToday(dateStr);
          const disabled = isDisabled(dateStr);
          const highlight = highlightedDates.get(dateStr);
          const weekend = isWeekend(dayOfWeek);

          return (
            <button
              key={day}
              onClick={() => !disabled && onDateSelect(dateStr)}
              disabled={disabled}
              className={`
                h-8 w-full rounded-lg text-xs font-medium transition-all relative
                ${disabled ? "opacity-30 cursor-not-allowed" : "cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-700"}
                ${isSelected
                  ? "bg-primary-600 text-white hover:bg-primary-700 shadow-sm"
                  : todayHighlight
                    ? "bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 ring-1 ring-primary-200 dark:ring-primary-800"
                    : weekend
                      ? "text-rose-500 dark:text-rose-400"
                      : "text-gray-700 dark:text-gray-300"
                }
              `}
              title={highlight?.label}
            >
              {day}
              {highlight && !isSelected && (
                <span
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                  style={{ backgroundColor: highlight.color }}
                />
              )}
            </button>
          );
        })}

        {nextDays.map((day) => (
          <div
            key={`next-${day}`}
            className="h-8 flex items-center justify-center text-xs text-gray-300 dark:text-gray-600"
          >
            {day}
          </div>
        ))}
      </div>
    </div>
  );
};

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export const Breadcrumb: FC<{ items: BreadcrumbItem[] }> = ({ items }) => (
  <nav className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 mb-4">
    {items.map((item, idx) => (
      <span key={idx} className="flex items-center gap-1.5">
        {idx > 0 && (
          <svg className="h-3 w-3 text-gray-300 dark:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        )}
        {item.href && idx < items.length - 1 ? (
          <a href={item.href} className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
            {item.label}
          </a>
        ) : (
          <span className={idx === items.length - 1 ? "text-gray-900 dark:text-white font-medium" : ""}>
            {item.label}
          </span>
        )}
      </span>
    ))}
  </nav>
);
