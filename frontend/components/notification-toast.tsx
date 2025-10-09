"use client";

import { useNotifications } from "@/components/notification-provider";

export function NotificationToast() {
  const { notifications, removeNotification } = useNotifications();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`
            min-w-80 p-4 rounded-lg shadow-lg border border-gray-600
            ${notification.type === "success" ? "bg-green-900 text-green-100" : ""}
            ${notification.type === "info" ? "bg-blue-900 text-blue-100" : ""}
            ${notification.type === "warning" ? "bg-orange-900 text-orange-100" : ""}
            ${notification.type === "error" ? "bg-red-900 text-red-100" : ""}
          `}
        >
          <div className="flex justify-between items-start">
            <p className="text-sm">{notification.message}</p>
            <button
              onClick={() => removeNotification(notification.id)}
              className="ml-4 text-gray-400 hover:text-gray-200"
            >
              ×
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}