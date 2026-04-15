"use client";

import { AppLayout } from "@/components/layout/AppLayout";
import { Bell, Heart, MessageCircle, UserPlus, CheckCheck } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface NotificationItem {
  id: string;
  type: "like" | "comment" | "follow";
  is_read: boolean;
  created_at: string;
  actor: {
    id: string;
    username: string;
    first_name: string;
    last_name: string;
    avatar_url: string | null;
  };
  post: {
    id: string;
    content: string;
  } | null;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    try {
      await fetch("/api/notifications", { method: "PUT" });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "like":
        return <Heart className="w-5 h-5 text-rose-500" fill="currentColor" />;
      case "comment":
        return <MessageCircle className="w-5 h-5 text-blue-500" fill="currentColor" />;
      case "follow":
        return <UserPlus className="w-5 h-5 text-emerald-500" />;
      default:
        return <Bell className="w-5 h-5 text-slate-400" />;
    }
  };

  const getMessage = (notif: NotificationItem) => {
    const name = `${notif.actor.first_name} ${notif.actor.last_name}`;
    switch (notif.type) {
      case "like":
        return (
          <span>
            <strong className="text-slate-900 dark:text-white">{name}</strong>{" "}
            liked your post
          </span>
        );
      case "comment":
        return (
          <span>
            <strong className="text-slate-900 dark:text-white">{name}</strong>{" "}
            commented on your post
          </span>
        );
      case "follow":
        return (
          <span>
            <strong className="text-slate-900 dark:text-white">{name}</strong>{" "}
            started following you
          </span>
        );
      default:
        return <span>{name} interacted with you</span>;
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <AppLayout>
      <div className="flex flex-col h-full bg-slate-50/0 dark:bg-slate-950/0">
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
              Notifications
            </h2>
            {unreadCount > 0 && (
              <span className="bg-indigo-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1.5 text-sm font-medium text-indigo-500 hover:text-indigo-600 transition-colors"
            >
              <CheckCheck className="w-4 h-4" />
              Mark all read
            </button>
          )}
        </div>

        <div className="flex-1">
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className="w-8 h-8 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-500 min-h-[400px]">
              <Bell className="w-16 h-16 mb-4 text-slate-300 dark:text-slate-700" />
              <h3 className="text-xl font-bold mb-2 text-slate-700 dark:text-slate-200">
                You&apos;re all caught up!
              </h3>
              <p className="text-center max-w-md">
                When you get notifications for likes, comments, and follows, they
                will show up here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {notifications.map((notif) => {
                const href =
                  notif.type === "follow"
                    ? `/profile/${notif.actor.username}`
                    : notif.post
                    ? `/post/${notif.post.id}`
                    : "#";

                return (
                  <Link
                    key={notif.id}
                    href={href}
                    className={`flex items-start gap-3 p-4 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors ${
                      !notif.is_read
                        ? "bg-indigo-50/50 dark:bg-indigo-950/20"
                        : ""
                    }`}
                  >
                    {/* Actor avatar */}
                    <div className="relative shrink-0">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold overflow-hidden">
                        {notif.actor.avatar_url ? (
                          <img
                            src={notif.actor.avatar_url}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          notif.actor.first_name?.[0] || "U"
                        )}
                      </div>
                      {/* Icon badge */}
                      <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white dark:bg-slate-900 flex items-center justify-center shadow-sm">
                        {getIcon(notif.type)}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {getMessage(notif)}
                      </p>
                      {notif.post && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 truncate">
                          &ldquo;{notif.post.content}&rdquo;
                        </p>
                      )}
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                        {formatDistanceToNow(new Date(notif.created_at), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>

                    {/* Unread dot */}
                    {!notif.is_read && (
                      <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shrink-0 mt-2" />
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
