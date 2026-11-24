'use strict';

function normalizeJobTitle(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[_/,.-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizePersonName(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function jobTitleOf(user) {
  return String(
    user?.employeeProfile?.jobRole
    || user?.jobRole
    || user?.jobTitle
    || '',
  ).trim();
}

function departmentOf(user) {
  return String(user?.employeeProfile?.department || user?.department || '').trim();
}

function isDirectorTitle(value) {
  return /\bdirector\b/.test(normalizeJobTitle(value));
}

function isSeniorManagerTitle(value) {
  return /\bsenior manager\b/.test(normalizeJobTitle(value));
}

function isManagerTitle(value) {
  return /\bmanager\b/.test(normalizeJobTitle(value));
}

/** Only Adam B sees every member of staff. Other training admins do not. */
const FULL_DIRECTORY_UIDS = new Set(['NQVWRZjDoCRzwf9vpmS5F60T9T22']);
const FULL_DIRECTORY_EMAILS = new Set(['adamb@countrylion.co.uk']);

const HIDDEN_DIRECTORY_NAMES = new Set(['driver', 'test driver', 'test office']);
const HIDDEN_DIRECTORY_EMAILS = new Set([
  'driver@countrylion.co.uk',
  'testdriver@countrylion.co.uk',
  'test.driver@countrylion.co.uk',
  'testoffice@countrylion.co.uk',
  'test.office@countrylion.co.uk',
]);

function isHiddenDirectoryAccount(person) {
  const name = normalizePersonName(person?.fullName);
  const email = String(person?.email || '').trim().toLowerCase();
  return HIDDEN_DIRECTORY_NAMES.has(name) || HIDDEN_DIRECTORY_EMAILS.has(email);
}

function canSeeAllStaff(user) {
  const uid = String(user?.uid || user?.id || '').trim();
  const email = String(user?.email || '').trim().toLowerCase();
  return FULL_DIRECTORY_UIDS.has(uid) || FULL_DIRECTORY_EMAILS.has(email);
}

function isDirectorProfile(user) {
  const department = normalizeJobTitle(departmentOf(user));
  return isDirectorTitle(jobTitleOf(user)) || department === 'director' || department === 'directors';
}

function canUseTrainingRequests(user) {
  if (canSeeAllStaff(user)) return true;
  if (isDirectorProfile(user)) return true;
  return isSeniorManagerTitle(jobTitleOf(user));
}

function viewerRecordScope(user) {
  if (canSeeAllStaff(user)) return 'all';
  if (isDirectorProfile(user)) return 'director';
  if (isManagerTitle(jobTitleOf(user))) return 'manager';
  return '';
}

function portalPerson(user) {
  const profile = user?.employeeProfile || {};
  return {
    uid: String(user?.uid || user?.id || '').trim(),
    fullName: String(user?.fullName || '').trim(),
    email: String(user?.email || '').trim(),
    jobRole: jobTitleOf(user),
    department: departmentOf(user),
    lineManagerId: String(
      user?.lineManagerId
      || profile.lineManagerId
      || user?.managerUid
      || profile.managerUid
      || '',
    ).trim(),
    lineManagerName: String(
      user?.lineManagerName
      || profile.lineManagerName
      || user?.managerName
      || profile.managerName
      || profile.manager
      || '',
    ).trim(),
    isActive: user?.isActive !== false && user?.active !== false && user?.disabled !== true,
  };
}

function selectVisibleStaff(viewer, users) {
  const scope = viewerRecordScope(viewer);
  if (!scope) return { scope: '', people: [] };

  const viewerUid = String(viewer?.uid || '').trim();
  const viewerName = normalizePersonName(viewer?.fullName || '');
  const people = (Array.isArray(users) ? users : [])
    .map(portalPerson)
    .filter((person) => person.isActive && person.uid && person.uid !== viewerUid && person.fullName)
    .filter((person) => !isHiddenDirectoryAccount(person))
    .filter((person) => {
      if (scope === 'all') return true;
      if (scope === 'director') return isSeniorManagerTitle(person.jobRole);
      if (person.lineManagerId && person.lineManagerId === viewerUid) return true;
      const managerName = normalizePersonName(person.lineManagerName);
      return Boolean(viewerName && managerName && managerName === viewerName);
    })
    .sort((left, right) => left.fullName.localeCompare(right.fullName, 'en', { sensitivity: 'base' }))
    .map(({ lineManagerId, lineManagerName, isActive, ...person }) => person);

  return { scope, people };
}

module.exports = {
  canSeeAllStaff,
  canUseTrainingRequests,
  selectVisibleStaff,
  viewerRecordScope,
};
