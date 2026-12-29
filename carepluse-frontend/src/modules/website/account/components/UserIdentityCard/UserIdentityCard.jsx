import React from 'react';
import Card from '../../../../../components/Shared/Card/Card';
import { getInitials } from '../../../../../utils/image';
import Button from '../../../../../components/Button/Button';
import { Edit3, LogOut } from 'lucide-react';
import './UserIdentityCard.css';

/** Photo, name and account summary. */
export function UserIdentityCard({ handleLogout, handleOpenEdit, role, user }) {
  return (
    <Card className="user-identity-card">
      <div className="avatar-box">
        {user?.avatar ? (
          <img
            src={user.avatar}
            alt={user?.name || user?.fullName || 'User'}
            className="user-profile-avatar"
          />
        ) : (
          <span
            className="user-profile-avatar user-profile-avatar--initials"
            role="img"
            aria-label={user?.name || user?.fullName || 'User'}
          >
            {getInitials(user?.name || user?.fullName)}
          </span>
        )}
        <span className="status-dot-online" title="Account Active" />
      </div>
    
      <h2 className="user-display-name">{user?.name || user?.fullName || ''}</h2>
      <span className="user-role-pill">{role ? role.toUpperCase() : 'PATIENT'}</span>
      <p className="user-member-since">CareVi Member since {user?.joinedDate || ''}</p>
    
      <div className="user-id-actions">
        <Button
          variant="outline"
          size="sm"
          fullWidth
          onClick={handleOpenEdit}
          icon={Edit3}
          iconPosition="left"
        >
          Edit Profile
        </Button>
        <Button
          variant="outline"
          size="sm"
          fullWidth
          onClick={handleLogout}
          icon={LogOut}
          iconPosition="left"
          className="user-logout-btn"
        >
          Log Out
        </Button>
      </div>
    </Card>
  );
}

export default UserIdentityCard;
