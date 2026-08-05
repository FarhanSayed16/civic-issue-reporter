import React from 'react';
import { useDispatch } from 'react-redux';
import { setSelectedIssue } from '@/store/slices/uiSlice';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, User } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { cleanIssueText, formatCategory } from '@/utils/textHelpers';

export function IssueList({ issues }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  if (!issues || issues.length === 0) {
    return (
      <div className="text-center py-12 px-4">
        <MapPin size={40} className="mx-auto text-neutral-300 mb-3" />
        <p className="text-neutral-700 font-medium">No reports match these filters</p>
        <p className="text-sm text-neutral-500 mt-1">
          Try clearing filters or file a new environmental report.
        </p>
      </div>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-4">
      {issues.map((issue) => (
        <button
          type="button"
          key={issue.id}
          onClick={() => {
            dispatch(setSelectedIssue(issue.id));
            navigate(`/issueDetailsPanel/${issue.id}`);
          }}
          className="w-full text-left group relative bg-white p-5 rounded-2xl border border-neutral-100 hover:border-primary/20 shadow-sm hover:shadow-medium transition-all duration-300 overflow-hidden"
        >
          {/* Subtle gradient hover effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-primary/[0.02] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          
          <div className="relative flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center flex-wrap gap-2.5 mb-2.5">
                <StatusBadge status={issue.status} className="px-3 py-1 bg-neutral-50 shadow-sm border border-neutral-100" />
                <span className="text-xs font-semibold text-primary/80 uppercase tracking-wider bg-primary/5 px-2.5 py-1 rounded-md">
                  {formatCategory(issue.category)}
                </span>
              </div>

              <h3 className="font-semibold text-neutral-800 text-[15px] leading-relaxed line-clamp-2 group-hover:text-primary transition-colors">
                {cleanIssueText(issue.description)}
              </h3>

              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-neutral-500 mt-4">
                <span className="flex items-center gap-1.5 bg-neutral-50 px-2 py-1 rounded-md border border-neutral-100">
                  <User size={13} className="text-neutral-400" />
                  {issue.reporter_name || 'Anonymous'}
                </span>
                {issue.assigned_department && (
                  <span className="flex items-center gap-1.5 bg-neutral-50 px-2 py-1 rounded-md border border-neutral-100 truncate max-w-[160px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent"></span>
                    {issue.assigned_department}
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-neutral-400 ml-auto">
                  <Clock size={13} />
                  {formatDate(issue.created_at)}
                </span>
              </div>
            </div>
            
            <div className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-neutral-50 text-neutral-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors mt-1">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
