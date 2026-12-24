import { apiClient, isBackendConnected } from './api';
import { SAMPLE_JOBS } from './mockData';
import { loadList, saveList, onOtherTabChange, nextIdNumber } from './sharedStore';
import { saveFile } from './fileStore';
import { STORAGE_KEYS, APP_EVENTS } from '../app/config/storageKeys';
import { APPLICATION_STATUS_LABELS } from '../app/config/statuses';

// Saved in this browser so job applications reach the admin dashboard
const STORAGE_KEY = STORAGE_KEYS.JOB_APPLICATIONS_DB;

let memoryJobs = [...SAMPLE_JOBS];
let memoryApplications = loadList(STORAGE_KEY, []);
let applicationIdCounter = nextIdNumber(memoryApplications, 504);

onOtherTabChange(STORAGE_KEY, () => {
  memoryApplications = loadList(STORAGE_KEY, []);
  applicationIdCounter = nextIdNumber(memoryApplications, 504);
  window.dispatchEvent(new CustomEvent(APP_EVENTS.JOBS_UPDATED));
});

const notifyJobListeners = () => {
  saveList(STORAGE_KEY, memoryApplications);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(APP_EVENTS.JOBS_UPDATED));
  }
};

/**
 * Get all available nursing jobs
 */
export async function getJobs(filter = {}) {
  if (isBackendConnected()) {
    const query = new URLSearchParams(filter).toString();
    return await apiClient(`/api/jobs${query ? `?${query}` : ''}`);
  }

  await new Promise((resolve) => setTimeout(resolve, 200));
  let jobs = [...memoryJobs];

  if (filter.search) {
    const q = filter.search.toLowerCase();
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(q) ||
        j.organization.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q)
    );
  }

  if (filter.type && filter.type !== 'All') {
    jobs = jobs.filter((j) => j.type.toLowerCase().includes(filter.type.toLowerCase()));
  }

  if (filter.location && filter.location !== 'All') {
    jobs = jobs.filter((j) => j.location.toLowerCase().includes(filter.location.toLowerCase()));
  }

  if (filter.qualification && filter.qualification !== 'All') {
    jobs = jobs.filter((j) => j.qualification.toLowerCase().includes(filter.qualification.toLowerCase()));
  }

  return jobs;
}

/**
 * Get job by ID
 */
export async function getJobById(id) {
  if (isBackendConnected()) {
    return await apiClient(`/api/jobs/${id}`);
  }

  const job = memoryJobs.find((j) => j.id === id);
  if (!job) throw new Error('Job not found');
  return { ...job };
}

/**
 * Submit candidate job application
 */
export async function submitJobApplication(applicationData) {
  if (isBackendConnected()) {
    return await apiClient('/api/job-applications', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 800));

  const now = new Date();
  const formattedDate = `${now.toISOString().split('T')[0]} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  const newApplication = {
    id: `APP-${applicationIdCounter++}`,
    jobId: applicationData.jobId || 'general',
    jobTitle: applicationData.jobTitle || 'General Nursing Application',
    candidateName: applicationData.fullName.trim(),
    phone: applicationData.phone.trim(),
    email: applicationData.email.trim(),
    qualification: applicationData.qualification.trim(),
    experience: applicationData.experience.trim(),
    location: applicationData.location.trim(),
    resumeFileName: applicationData.resumeFileName || 'Candidate_Resume.pdf',
    hasResumeFile: false,
    applicationDate: formattedDate,
    createdAt: now.toISOString(),
    status: APPLICATION_STATUS_LABELS.SUBMITTED,
  };

  // Keep the uploaded resume itself, so the admin can open the same file
  const file = applicationData.resumeFile;
  if (file) {
    await saveFile(newApplication.id, file);
    newApplication.hasResumeFile = true;
    newApplication.resumeFileName = file.name;
    newApplication.resumeFileType = file.type || '';
    newApplication.resumeFileSize = file.size || 0;
  }

  memoryApplications.unshift(newApplication);
  notifyJobListeners();
  return { success: true, application: newApplication };
}

/**
 * Get all job applications for the Admin Dashboard
 */
export async function getJobApplications(filter = {}) {
  if (isBackendConnected()) {
    const query = new URLSearchParams(filter).toString();
    return await apiClient(`/api/job-applications${query ? `?${query}` : ''}`);
  }

  await new Promise((resolve) => setTimeout(resolve, 300));
  let applications = [...memoryApplications];

  if (filter.status && filter.status !== 'All') {
    applications = applications.filter((app) => app.status === filter.status);
  }

  if (filter.search) {
    const q = filter.search.toLowerCase();
    applications = applications.filter(
      (app) =>
        app.candidateName.toLowerCase().includes(q) ||
        app.jobTitle.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q) ||
        app.id.toLowerCase().includes(q)
    );
  }

  return applications;
}

/**
 * Update application status (Shortlist, Reject, Under Review, etc.)
 */
export async function updateJobApplicationStatus(id, newStatus) {
  if (isBackendConnected()) {
    return await apiClient(`/api/job-applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: newStatus }),
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 350));
  const index = memoryApplications.findIndex((app) => app.id === id);
  if (index === -1) throw new Error('Application not found');

  memoryApplications[index] = {
    ...memoryApplications[index],
    status: newStatus,
  };

  notifyJobListeners();
  return memoryApplications[index];
}

export default {
  getJobs,
  getJobById,
  submitJobApplication,
  getJobApplications,
  updateJobApplicationStatus,
};
