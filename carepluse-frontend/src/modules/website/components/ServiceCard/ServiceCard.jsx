import React from 'react';
import Card from '../../../../components/Shared/Card/Card';
import Button from '../../../../components/Button/Button';
import {
  Activity,
  HeartPulse,
  Users,
  ShieldAlert,
  Baby,
  Syringe,
  CheckCircle,
  UserCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import './ServiceCard.css';

const ICON_MAP = {
  Activity,
  HeartPulse,
  Users,
  ShieldAlert,
  Baby,
  Syringe,
  CheckCircle,
  UserCheck,
};

export function ServiceCard({ service, onSelectService }) {
  const IconComponent = ICON_MAP[service.icon] || Activity;

  return (
    <Card className="service-card" hoverable>
      <div className="service-card-top">
        <div className="service-icon-box">
          <IconComponent size={26} className="service-icon" />
        </div>
        <span className="service-category-tag">{service.category}</span>
      </div>

      <div className="service-card-content">
        <h3 className="service-title">{service.name}</h3>
        <p className="service-desc">{service.shortDescription}</p>

        {service.features && service.features.length > 0 && (
          <div className="service-feature-preview">
            <Sparkles size={14} className="feature-sparkle" />
            <span>{service.features[0]}</span>
          </div>
        )}
      </div>

      <div className="service-card-bottom">
        <Button
          variant="outline"
          size="sm"
          fullWidth
          onClick={() => onSelectService(service)}
          icon={ChevronRight}
          iconPosition="right"
        >
          Learn More
        </Button>
      </div>
    </Card>
  );
}

export default ServiceCard;
