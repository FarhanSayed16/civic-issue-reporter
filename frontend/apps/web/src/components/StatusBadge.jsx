import React from 'react';
import { getStatusBadgeClass, getStatusLabel } from '@/utils/issueStatus';

export function StatusBadge({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full ${getStatusBadgeClass(
        status
      )} ${className}`}
    >
      {getStatusLabel(status)}
    </span>
  );
}

export default StatusBadge;
