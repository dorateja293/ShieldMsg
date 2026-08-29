import { UserPlus } from "lucide-react";
import { Link } from "react-router-dom";
import ChatAvatar from "./ChatAvatar.jsx";

function UserCard({ user, onAdd }) {
  return (
    <article className="card flex items-center justify-between gap-3 !p-3">
      <Link className="flex min-w-0 flex-1 items-center gap-3" to={`/profile/${user._id}`}>
        <ChatAvatar imageUrl={user.profilePicture} name={user.username} size={44} />
        <div className="min-w-0">
          <h3 className="truncate font-semibold">{user.username}</h3>
          <p className="truncate text-sm text-[var(--color-text-muted)]">{user.bio || "SentinelChat user"}</p>
        </div>
      </Link>
      <button className="icon-btn shrink-0" onClick={() => onAdd?.(user._id)} type="button" title="Add friend">
        <UserPlus size={18} />
      </button>
    </article>
  );
}

export default UserCard;
