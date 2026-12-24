import React from "react";
import NewNurseHeader from '../components/NewNurseHeader/NewNurseHeader';
import NewNurseStats from '../components/NewNurseStats/NewNurseStats';
import NewNurseForm from '../components/NewNurseForm/NewNurseForm';
import "./NewNurse.css";
import { useNewNurse } from '../data/useNewNurse';

export default function NewNurse() {
  const {
    errors,
    form,
    handleAdd,
    handleReset,
    nurseCount,
    saveError,
    saving,
    set,
    success,
  } = useNewNurse();

  return (
    <div className="nn-page">
      <NewNurseHeader handleAdd={handleAdd} handleReset={handleReset} />

      {/* STATS - real numbers from the backend */}
      <NewNurseStats nurseCount={nurseCount} />

      {/* FORM - SAME AS BEFORE */}
      <NewNurseForm errors={errors} form={form} handleAdd={handleAdd} handleReset={handleReset} saveError={saveError} saving={saving} set={set} success={success} />

      {/* REGISTERED NURSES TABLE REMOVED - NOTHING BELOW THIS */}
    </div>
  );
}
