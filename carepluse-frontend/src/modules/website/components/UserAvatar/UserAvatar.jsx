import { useState } from 'react';
import { getInitials } from '../../../../utils/image';
import './UserAvatar.css';

/** Round profile photo, or the person's initials when they have no photo */
export function UserAvatar({ user, size = 36 }) {
  const name = user?.name || user?.fullName || '';
  const [brokenSrc, setBrokenSrc] = useState(null);

  if (user?.avatar && brokenSrc !== user.avatar) {
    return (
      <img
        className="navbar__avatar"
        src={user.avatar}
        alt=""
        width={size}
        height={size}
        onError={() => setBrokenSrc(user.avatar)}
      />
    );
  }

  return (
    <span className="navbar__avatar navbar__avatar--initials" style={{ width: size, height: size }} aria-hidden="true">
      {getInitials(name)}
    </span>
  );
}

export default UserAvatar;
