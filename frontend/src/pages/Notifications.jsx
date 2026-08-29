import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";

function Notifications() {
  const [notifications, setNotifications] = useState([]);

  async function load() {
    const { data } = await api.get("/notifications");
    setNotifications(data.notifications ?? []);
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(id) {
    await api.patch(`/notifications/${id}/read`);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
  }

  return (
    <section className="page-shell">
      <h1 className="page-title">Notifications</h1>
      <p className="page-subtitle">
        Friend requests, messages, and security alerts. Manage requests in{" "}
        <Link className="link-accent" to="/profile">
          Contacts
        </Link>
        .
      </p>
      <div className="grid gap-3">
        {notifications.map((notification) => (
          <article className={`card ${notification.read ? "" : "card--unread"}`} key={notification._id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-[var(--color-text)]">{notification.title}</div>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">{notification.body}</p>
                {notification.actorId?.username ? (
                  <p className="mt-1 text-xs text-[var(--color-text-faint)]">From @{notification.actorId.username}</p>
                ) : null}
              </div>
              {!notification.read ? (
                <button className="btn-sm" type="button" onClick={() => markRead(notification._id)}>
                  Mark read
                </button>
              ) : (
                <span className="text-xs text-[var(--color-text-faint)]">Read</span>
              )}
            </div>
          </article>
        ))}
        {!notifications.length ? <p className="text-[var(--color-text-muted)]">No notifications yet.</p> : null}
      </div>
    </section>
  );
}

export default Notifications;
