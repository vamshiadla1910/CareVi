import React from 'react';
import Card from '../../../../../components/Shared/Card/Card';
import Button from '../../../../../components/Button/Button';
import { Edit3, User, Mail, Phone, MapPin } from 'lucide-react';
import ChangePasswordCard from '../../../../../components/ChangePasswordCard/ChangePasswordCard';
import './UserProfileDetails.css';

/** Contact and account details, change password. */
export function UserProfileDetails({ handleOpenEdit, user }) {
  return (
    <div className="user-details-col">
      <Card className="details-info-card">
        <div className="card-top-bar">
          <h3>Contact & Residence Information</h3>
          <Button variant="ghost" size="sm" onClick={handleOpenEdit} icon={Edit3}>
            Edit
          </Button>
        </div>
    
        <div className="info-fields-grid">
          <div className="info-field">
            <div className="icon-wrap">
              <User size={18} />
            </div>
            <div>
              <label>Full Name</label>
              <strong>{user?.name || user?.fullName || ''}</strong>
            </div>
          </div>
    
          <div className="info-field">
            <div className="icon-wrap">
              <Mail size={18} />
            </div>
            <div>
              <label>Email Address</label>
              <strong>{user?.email || ''}</strong>
            </div>
          </div>
    
          <div className="info-field">
            <div className="icon-wrap">
              <Phone size={18} />
            </div>
            <div>
              <label>Contact Phone</label>
              <strong>{user?.phone || ''}</strong>
            </div>
          </div>
    
          <div className="info-field info-field-full">
            <div className="icon-wrap">
              <MapPin size={18} />
            </div>
            <div>
              <label>Registered Nurse Dispatch Address</label>
              <p className="address-text">
                {user?.address || 'Not added yet. Click Edit to add your address.'}
              </p>
            </div>
          </div>
        </div>
      </Card>
    
      <ChangePasswordCard />
    </div>
  );
}

export default UserProfileDetails;
