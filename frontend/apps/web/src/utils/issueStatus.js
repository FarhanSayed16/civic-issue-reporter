/** Canonical status values and UI presentation for environmental reports. */

export const STATUS = {
  NEW: 'new',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  SPAM: 'spam',
};

export const STATUS_LABELS = {
  new: 'Reported',
  in_progress: 'In progress',
  resolved: 'Resolved',
  spam: 'Spam',
};

/** Soft badge styles — usable on white cards */
export const STATUS_BADGE = {
  new: 'bg-sky-50 text-sky-800 border border-sky-200',
  in_progress: 'bg-amber-50 text-amber-800 border border-amber-200',
  resolved: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  spam: 'bg-rose-50 text-rose-800 border border-rose-200',
};

export function getStatusLabel(status) {
  if (!status) return 'Unknown';
  return STATUS_LABELS[status] || String(status).replace(/_/g, ' ');
}

export function getStatusBadgeClass(status) {
  return STATUS_BADGE[status] || 'bg-neutral-100 text-neutral-700 border border-neutral-200';
}

export function countByStatus(issues = []) {
  const counts = { new: 0, in_progress: 0, resolved: 0, spam: 0, total: issues.length };
  for (const issue of issues) {
    if (counts[issue.status] !== undefined) counts[issue.status] += 1;
  }
  return counts;
}

/** Dashboard KPIs derived from the same issue list the user sees */
export function deriveDashboardKpis(issues = []) {
  const counts = countByStatus(issues);
  const open = counts.new + counts.in_progress;
  return {
    reported: counts.new,
    inProgress: counts.in_progress,
    resolved: counts.resolved,
    open,
    total: counts.total,
    wasteTons: Math.round(counts.total * 0.12 * 10) / 10,
    citizens: Math.min(Math.max(Math.floor(counts.total / 3), counts.total > 0 ? 1 : 0), 999),
  };
}

export const STATUS_FILTER_OPTIONS = [
  { label: 'All statuses', value: 'All Status' },
  { label: 'Reported', value: 'new' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Resolved', value: 'resolved' },
];
