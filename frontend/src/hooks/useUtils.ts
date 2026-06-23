import { useCallback } from "react";
import { useToastStore } from "@/store/toastStore";
import { useNotificationStore } from "@/store/notificationStore";
import { FieldValues, UseFormSetError } from "react-hook-form";

type ApiErrorShape = {
  message?: string;
  response?: {
    data?: {
      message?: string;
      fieldErrors?: Record<string, unknown>;
    };
  };
};

// Toast Hook
export const useToast = () => {
  const addToast = useToastStore((state) => state.addToast);
  const removeToast = useToastStore((state) => state.removeToast);

  const toast = useCallback(
    (
      message: string,
      type: "success" | "error" | "warning" | "info" = "info",
      duration?: number
    ) => {
      addToast({ message, type, duration });
    },
    [addToast]
  );

  return { toast, removeToast };
};

// Notification Hook
export const useNotification = () => {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const markAsRead = useNotificationStore((state) => state.markAsRead);
  const removeNotification = useNotificationStore((state) => state.removeNotification);
  const unreadCount = useNotificationStore((state) => state.getUnreadCount());

  return {
    addNotification,
    markAsRead,
    removeNotification,
    unreadCount,
  };
};

// API Error Handler Hook
export const useApiErrorHandler = () => {
  const { toast } = useToast();

  const handleError = useCallback(
    (
      error: unknown,
      fallbackMessage = "An error occurred",
      setError?: UseFormSetError<FieldValues>
    ) => {
      const apiError = error as ApiErrorShape;

      if (apiError.response?.data?.message) {
        toast(apiError.response.data.message, "error");
      } else if (apiError.message) {
        toast(apiError.message, "error");
      } else {
        toast(fallbackMessage, "error");
      }

      if (setError && apiError.response?.data?.fieldErrors) {
        Object.entries(apiError.response.data.fieldErrors).forEach(
          ([field, message]: [string, unknown]) => {
            setError(field as any, { message: String(message) });
          }
        );
      }
    },
    [toast]
  );

  return { handleError };
};

// Form Helper Hook
export const useFormHelper = (onSuccess?: () => void, onError?: (error: unknown) => void) => {
  const { toast } = useToast();
  const { handleError } = useApiErrorHandler();

  const handleSubmit = useCallback(
    async (
      submitFn: () => Promise<unknown>,
      successMessage = "Success!",
      errorMessage = "Failed to complete action"
    ) => {
      try {
        await submitFn();
        toast(successMessage, "success");
        onSuccess?.();
      } catch (error) {
        handleError(error, errorMessage);
        onError?.(error);
      }
    },
    [toast, handleError, onSuccess, onError]
  );

  return { handleSubmit };
};

// Date Helper Utilities
export const useDateUtils = () => {
  const formatDate = (date: Date | string, format: string = "YYYY-MM-DD"): string => {
    const d = typeof date === "string" ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return format
      .replace("YYYY", String(year))
      .replace("MM", month)
      .replace("DD", day);
  };

  const getBusinessDays = (startDate: Date, endDate: Date): number => {
    let count = 0;
    const current = new Date(startDate);

    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        count++;
      }
      current.setDate(current.getDate() + 1);
    }

    return count;
  };

  const getDaysDifference = (startDate: Date, endDate: Date): number => {
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.floor((endDate.getTime() - startDate.getTime()) / msPerDay);
  };

  const isToday = (date: Date | string): boolean => {
    const d = typeof date === "string" ? new Date(date) : date;
    const today = new Date();
    return (
      d.getFullYear() === today.getFullYear() &&
      d.getMonth() === today.getMonth() &&
      d.getDate() === today.getDate()
    );
  };

  const isInPast = (date: Date | string): boolean => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d < new Date();
  };

  return {
    formatDate,
    getBusinessDays,
    getDaysDifference,
    isToday,
    isInPast,
  };
};

// Array/List Helper Utilities
export const useListUtils = () => {
  const groupBy = <T, K extends keyof T>(items: T[], key: K): Record<string, T[]> => {
    return items.reduce(
      (acc, item) => {
        const groupKey = String(item[key]);
        if (!acc[groupKey]) acc[groupKey] = [];
        acc[groupKey].push(item);
        return acc;
      },
      {} as Record<string, T[]>
    );
  };

  const filterByStatus = <T extends { status: string }>(
    items: T[],
    status: string | string[]
  ): T[] => {
    const statuses = Array.isArray(status) ? status : [status];
    return items.filter((item) => statuses.includes(item.status));
  };

  const sortByDate = <T extends { date?: string; createdDate?: string }>(
    items: T[],
    order: "asc" | "desc" = "desc",
    dateKey: "date" | "createdDate" = "createdDate"
  ): T[] => {
    return [...items].sort((a, b) => {
      const dateA = a[dateKey] ? new Date(a[dateKey]).getTime() : 0;
      const dateB = b[dateKey] ? new Date(b[dateKey]).getTime() : 0;
      return order === "asc" ? dateA - dateB : dateB - dateA;
    });
  };

  return {
    groupBy,
    filterByStatus,
    sortByDate,
  };
};

// Export Utilities
export const useExportUtils = () => {
  const exportToCSV = (data: unknown[], filename: string = "export.csv") => {
    if (data.length === 0) return;

    const rows = data as Array<Record<string, unknown>>;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        headers.map((header) => JSON.stringify(row[header] || "")).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToJSON = (data: unknown[], filename: string = "export.json") => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  const printTable = (tableId: string, title?: string) => {
    const element = document.getElementById(tableId);
    if (!element) return;

    const printWindow = window.open("", "", "width=900,height=600");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>${title || "Print"}</title>
          <style>
            body { font-family: Arial, sans-serif; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            h1 { text-align: center; }
          </style>
        </head>
        <body>
          ${title ? `<h1>${title}</h1>` : ""}
          ${element.outerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  return {
    exportToCSV,
    exportToJSON,
    printTable,
  };
};
