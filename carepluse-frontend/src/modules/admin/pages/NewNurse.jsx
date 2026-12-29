import React from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import NewNurseHeader from '../components/NewNurseHeader/NewNurseHeader';
import NewNurseStats from '../components/NewNurseStats/NewNurseStats';
import NewNurseForm from '../components/NewNurseForm/NewNurseForm';
import CreateNurseCredentialsModal from '../components/CreateNurseCredentialsModal/CreateNurseCredentialsModal';
import { ROUTES } from '../../../app/config/routes';
import { storeCredentialHandoff } from '../data/credentialHandoff';
import "./NewNurse.css";
import { useNewNurse } from '../data/useNewNurse';

export default function NewNurse() {
  const location = useLocation();
  const navigate = useNavigate();
  const application = location.state?.application || null;
  const [credentialsOpen, setCredentialsOpen] = React.useState(false);
  const {
    errors,
    form,
    handleReset,
    nurseCount,
    saveError,
    saving,
    saveManualNurse,
    saveApplicationCredentials,
    set,
    success,
    validateManualForm,
  } = useNewNurse(application);

  const handleSave = () => {
    if (application || validateManualForm()) setCredentialsOpen(true);
  };

  const handleResetOrBack = () => {
    if (application) navigate(ROUTES.ADMIN_JOB_APPLICATIONS);
    else handleReset();
  };

  const createCredentialsAndOpenNurseDetails = async (email, password) => {
    const created = application
      ? await saveApplicationCredentials(email, password)
      : await saveManualNurse(email, password);
    if (created) {
      storeCredentialHandoff({
        email,
        name: application?.name || form.name.trim(),
        password,
      });
      navigate(ROUTES.ADMIN_NURSE_DETAILS, { replace: true });
    }
    return false;
  };

  return (
    <div className="nn-page">
      <NewNurseHeader handleAdd={handleSave} handleReset={handleResetOrBack} applicationMode={Boolean(application)} />

      {/* STATS - real numbers from the backend */}
      <NewNurseStats nurseCount={nurseCount} />

      {/* FORM - SAME AS BEFORE */}
      <NewNurseForm errors={errors} form={form} handleAdd={handleSave} handleReset={handleResetOrBack} saveError={saveError} saving={saving} set={set} success={success} applicationMode={Boolean(application)} />

      {credentialsOpen && (
        <CreateNurseCredentialsModal
          email={application?.email || form.email}
          name={application?.name || form.name}
          busy={saving}
          onClose={() => setCredentialsOpen(false)}
          onSubmit={createCredentialsAndOpenNurseDetails}
        />
      )}
    </div>
  );
}
