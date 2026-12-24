/* Helper functions shared by more than one module. */

// Used by contact (ReviewCard.jsx) and jobs (JobCard.jsx)
export const formatDate = (value) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};
