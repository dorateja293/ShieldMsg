import { ArrowLeft, Camera, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ChatAvatar from "../components/ChatAvatar.jsx";
import UserCard from "../components/UserCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api.js";

function Profile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const fileInputRef = useRef(null);
  const [profile, setProfile] = useState(null);
  const [people, setPeople] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const isOwnProfile = !id || String(id) === String(user._id);
  const profileId = id ?? user._id;

  useEffect(() => {
    api.get(`/users/${profileId}`).then(({ data }) => setProfile(data.user));
    if (isOwnProfile) {
      api.get("/users").then(({ data }) => setPeople(data.users));
    } else {
      setPeople([]);
    }
  }, [profileId, isOwnProfile]);

  useEffect(() => {
    if (!isOwnProfile) {
      setIncomingRequests([]);
      return;
    }
    api
      .get("/friends/requests")
      .then(({ data }) => setIncomingRequests(data.requests ?? []))
      .catch(() => setIncomingRequests([]));
  }, [isOwnProfile, profile?._id]);

  async function addFriend(userId) {
    await api.post(`/friends/${userId}/request`);
  }

  async function respondToRequest(friendshipId, action) {
    setBusyId(friendshipId);
    try {
      await api.patch(`/friends/requests/${friendshipId}`, { action });
      setIncomingRequests((prev) => prev.filter((r) => r._id !== friendshipId));
      const { data } = await api.get(`/users/${user._id}`);
      setProfile(data.user);
    } finally {
      setBusyId(null);
    }
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !isOwnProfile) return;

    setPhotoError("");
    setPhotoBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/uploads", formData);

      if (data.blocked || !data.file?.fileUrl) {
        setPhotoError("This file was blocked by security scanning. Try a different image.");
        return;
      }

      const { data: updated } = await api.patch("/users/me/profile", {
        profilePicture: data.file.fileUrl
      });

      setProfile((prev) => (prev ? { ...prev, ...updated.user } : prev));
      setUser(updated.user);
      localStorage.setItem("sentinelchat_user", JSON.stringify(updated.user));
    } catch (err) {
      const msg =
        typeof err.response?.data?.message === "string"
          ? err.response.data.message
          : "Could not update photo. Use JPG or PNG under the size limit.";
      setPhotoError(msg);
    } finally {
      setPhotoBusy(false);
    }
  }

  function openMessage() {
    if (!profile?._id) return;
    navigate("/chat", { state: { openChatWith: profile._id } });
  }

  if (!profile) {
    return <div className="app-loading">Loading…</div>;
  }

  return (
    <div className="profile-page">
      <header className="app-header sticky top-0 z-10">
        <Link className="icon-btn" to="/chat" aria-label="Back">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="min-w-0 flex-1 text-center text-base font-semibold sm:text-left">
          {isOwnProfile ? "Your profile" : "Contact"}
        </h1>
        {isOwnProfile ? (
          <button
            className="icon-btn"
            type="button"
            title="Change photo"
            disabled={photoBusy}
            onClick={() => fileInputRef.current?.click()}
          >
            <Camera size={20} />
          </button>
        ) : (
          <span className="w-10" aria-hidden />
        )}
      </header>

      <input
        ref={fileInputRef}
        accept="image/jpeg,image/png,image/gif,image/webp"
        className="hidden"
        type="file"
        onChange={handlePhotoChange}
      />

      <section className="profile-hero">
        <div className="relative mx-auto w-fit">
          <ChatAvatar className="ring-4 ring-white shadow-md" imageUrl={profile.profilePicture} name={profile.username} size={128} />
          {isOwnProfile ? (
            <button
              className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-md hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
              type="button"
              disabled={photoBusy}
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera size={18} />
            </button>
          ) : null}
        </div>
        <h2 className="mt-4 text-2xl font-bold tracking-tight">{profile.username}</h2>
        {isOwnProfile && profile.email ? (
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">{profile.email}</p>
        ) : null}
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {profile.onlineStatus ? "Online" : "Offline"}
        </p>
        {photoError ? <p className="mt-3 text-sm text-red-600">{photoError}</p> : null}
        {photoBusy ? <p className="mt-2 text-sm text-[var(--color-text-muted)]">Updating photo…</p> : null}

        {!isOwnProfile ? (
          <button className="btn-primary-outline mt-6" type="button" onClick={openMessage}>
            <MessageCircle size={18} />
            Message
          </button>
        ) : null}
      </section>

      <section className="profile-section border-t border-[var(--color-border)] bg-[var(--color-surface)]">
        <p className="text-center text-[15px] leading-relaxed text-[var(--color-text-muted)]">
          {profile.bio?.trim() ? profile.bio : isOwnProfile ? "Add a bio from settings soon." : "No bio yet."}
        </p>
      </section>

      <section className="profile-stats">
        <Metric label="Friends" value={profile.friends?.length ?? 0} />
        <Metric label="Followers" value={profile.followers?.length ?? 0} />
        <Metric label="Following" value={profile.following?.length ?? 0} />
      </section>

      {isOwnProfile && incomingRequests.length > 0 ? (
        <section className="profile-section">
          <h3>Friend requests</h3>
          <ul className="grid gap-3">
            {incomingRequests.map((req) => {
              const from = req.requester;
              const name = from?.username ?? "Someone";
              const loading = busyId === req._id;
              return (
                <li className="card" key={req._id}>
                  <p className="font-semibold">{name}</p>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Wants to connect with you.</p>
                  <div className="mt-3 flex gap-2">
                    <button
                      className="btn-primary-outline"
                      disabled={loading}
                      type="button"
                      onClick={() => respondToRequest(req._id, "accept")}
                    >
                      Accept
                    </button>
                    <button
                      className="btn-secondary"
                      disabled={loading}
                      type="button"
                      onClick={() => respondToRequest(req._id, "reject")}
                    >
                      Decline
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {isOwnProfile ? (
        <section className="profile-section">
          <h3>Find people</h3>
          <p className="mb-4 text-sm text-[var(--color-text-muted)]">
            Send a friend request to start chatting securely.
          </p>
          <div className="grid max-w-lg gap-3">
            {people.slice(0, 12).map((person) => (
              <UserCard key={person._id} user={person} onAdd={addFriend} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="profile-stat">
      <div className="profile-stat-value">{value}</div>
      <div className="profile-stat-label">{label}</div>
    </div>
  );
}

export default Profile;
