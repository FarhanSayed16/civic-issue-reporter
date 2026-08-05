// File: E:/civic-reporter/apps/web/src/pages/DashboardPage.jsx
import React, { useState, useMemo, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { 
  LayoutDashboard, 
  Filter, 
  Calendar,
  ArrowUpDown,
  MapPin,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  ChevronDown,
  Search,
  RefreshCw,
  Info,
  X,
  Leaf,
  TrendingUp,
  Sparkles
} from 'lucide-react';

// Import the hooks from your API slice files
import { useGetIssuesQuery } from '@/features/api/issues.api';
import { useGetAnalyticsStatsQuery } from '@/features/api';

// Import the components
import { MapView } from '@/components/MapView';
import { IssueList } from '@/components';
import { IssueDetailsPanel } from '@/components/IssueDetailsPanel';
import { Loader } from '@/components';
import { QuickReportForm } from '@/components/QuickReportForm';
import {
  STATUS_FILTER_OPTIONS,
  deriveDashboardKpis,
} from '@/utils/issueStatus';

// Enhanced StatCard with count-up animation
function StatCard({ title, value, icon, color, bgColor, trend, delay = 0 }) {
  const [displayValue, setDisplayValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true);
          // Count-up animation
          const targetValue = typeof value === 'number' ? value : parseInt(value) || 0;
          const duration = 1000;
          const steps = 30;
          const increment = targetValue / steps;
          let current = 0;
          
          const timer = setInterval(() => {
            current += increment;
            if (current >= targetValue) {
              setDisplayValue(targetValue);
              clearInterval(timer);
            } else {
              setDisplayValue(Math.floor(current));
            }
          }, duration / steps);
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, [value, isVisible]);

  return (
    <div
      ref={cardRef}
      className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm hover:shadow-medium transition-all duration-300 transform hover:-translate-y-1 group"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="relative flex items-center">
        <div className={`p-3 rounded-xl ${bgColor} group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0 ml-4">
          <div className={`text-3xl font-bold tabular-nums ${color} tracking-tight`}>
            {isVisible ? displayValue : 0}
          </div>
          <div className="text-sm font-semibold text-neutral-600 mt-1">{title}</div>
          {trend && (
            <div className="text-[11px] font-medium text-neutral-400 mt-1">{trend}</div>
          )}
        </div>
      </div>
    </div>
  );
}

StatCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.node.isRequired,
  color: PropTypes.string.isRequired,
  bgColor: PropTypes.string.isRequired,
  trend: PropTypes.string,
  delay: PropTypes.number,
};

// Enhanced Filter button with chip style
function FilterButton({ active, onClick, children, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center justify-between gap-2 ${
        active
          ? 'bg-primary text-white shadow-md'
          : 'bg-white text-neutral-600 hover:bg-neutral-50 hover:text-primary border border-neutral-100'
      }`}
    >
      <span className="truncate text-left">{children}</span>
      {count !== undefined && (
        <span className={`text-[10px] px-2 py-0.5 rounded-full tabular-nums font-bold ${
          active ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-500'
        }`}>
          {count}
        </span>
      )}
    </button>
  );
}

FilterButton.propTypes = {
  active: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
  count: PropTypes.number,
};

// Enhanced Collapsible Filter Section with smooth animation
function FilterSection({ title, children, icon, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left mb-2 px-1 py-1 hover:opacity-80 transition-opacity"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-xs font-bold text-neutral-800 uppercase tracking-wider">{title}</span>
        </div>
        <ChevronDown 
          size={14} 
          className={`text-neutral-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>
      <div 
        className={`overflow-hidden transition-all duration-300 ease-in-out origin-top ${
          isOpen ? 'max-h-[800px] opacity-100 scale-y-100' : 'max-h-0 opacity-0 scale-y-0'
        }`}
      >
        <div className="pt-1 pb-2">
          {children}
        </div>
      </div>
    </div>
  );
}

FilterSection.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  icon: PropTypes.node,
  defaultOpen: PropTypes.bool,
};

export default function HomePage() {
  const { user } = useSelector((s) => s.auth);
  const [showOnboardingTooltip, setShowOnboardingTooltip] = useState(() => {
    const hasSeenTooltip = localStorage.getItem('swachhcity_onboarding_seen');
    return !hasSeenTooltip;
  });
  const [quickReportOpen, setQuickReportOpen] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  const [filters, setFilters] = useState({
    status: 'All statuses',
    category: 'All Categories',
    sortBy: 'date',
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch data
  const { data: issues, isLoading: issuesLoading, isError: issuesError, refetch } = useGetIssuesQuery();
  const { data: stats, isLoading: statsLoading, isError: statsError } = useGetAnalyticsStatsQuery();
  
  // Filter options
  const statusOptions = STATUS_FILTER_OPTIONS;
  const categoryOptions = ['All Categories', 'Open Garbage Dump', 'Plastic Pollution', 'Open Burning', 'Water Body Pollution', 'Construction Waste', 'Electronic Waste (E-Waste)', 'Biomedical Waste', 'Green Space Degradation', 'Drainage Blockage', 'Water Pollution / Contaminated Water', 'Garbage Overflow', 'Illegal Dumping / Litter', 'Other Environmental Issues'];
  const sortOptions = [
    { value: 'date', label: 'Date' },
    { value: 'priority', label: 'Priority' },
    { value: 'status', label: 'Status' }
  ];

  // Normalize lat/lng (API uses lat/lng; older map code used latitude/longitude)
  const processIssuesForMap = (issueList) => {
    if (!issueList) return [];

    const locationMap = new Map();

    return issueList.map((issue) => {
      const lat = parseFloat(issue.lat ?? issue.latitude);
      const lng = parseFloat(issue.lng ?? issue.longitude);
      if (Number.isNaN(lat) || Number.isNaN(lng)) {
        return { ...issue, lat: 19.076, lng: 72.8777, hasOffset: false };
      }

      const locationKey = `${lat.toFixed(4)}_${lng.toFixed(4)}`;

      if (locationMap.has(locationKey)) {
        const count = locationMap.get(locationKey);
        locationMap.set(locationKey, count + 1);
        const offset = count * 0.00012;
        const angle = count * 50 * (Math.PI / 180);
        return {
          ...issue,
          lat: lat + Math.cos(angle) * offset,
          lng: lng + Math.sin(angle) * offset,
          latitude: lat + Math.cos(angle) * offset,
          longitude: lng + Math.sin(angle) * offset,
          hasOffset: true,
        };
      }

      locationMap.set(locationKey, 1);
      return {
        ...issue,
        lat,
        lng,
        latitude: lat,
        longitude: lng,
        hasOffset: false,
      };
    });
  };

  // Filtered and sorted issues
  const filteredIssues = useMemo(() => {
    if (!issues) return [];
    
    let filtered = [...issues];
    
    if (filters.status !== 'All statuses') {
      filtered = filtered.filter(issue => issue.status === filters.status);
    }
    
    if (filters.category !== 'All Categories') {
      filtered = filtered.filter(issue => issue.category === filters.category);
    }
    
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'date':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'priority':
          const priorityOrder = { 'High': 3, 'Medium': 2, 'Low': 1 };
          return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
        case 'status':
          const statusOrder = { 'new': 3, 'in_progress': 2, 'resolved': 1 };
          return (statusOrder[b.status] || 0) - (statusOrder[a.status] || 0);
        default:
          return 0;
      }
    });
    
    return processIssuesForMap(filtered);
  }, [issues, filters]);

  // Paginated issues for display
  const paginatedIssues = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredIssues.slice(startIndex, endIndex);
  }, [filteredIssues, currentPage, itemsPerPage]);

  // Pagination info
  const totalPages = Math.ceil(filteredIssues.length / itemsPerPage);
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, filteredIssues.length);

  // Reset to first page when filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  // Dashboard KPIs from the same issue list (avoids wrong API field names)
  const kpis = useMemo(() => deriveDashboardKpis(issues || []), [issues]);

  // Count issues for each filter
  const getStatusCount = (statusValue) => {
    if (!issues) return 0;
    if (statusValue === 'All statuses') return issues.length;
    return issues.filter(issue => issue.status === statusValue).length;
  };

  const getCategoryCount = (category) => {
    if (!issues) return 0;
    if (category === 'All Categories') return issues.length;
    return issues.filter(issue => issue.category === category).length;
  };

  // Map load animation
  useEffect(() => {
    const timer = setTimeout(() => setMapLoaded(true), 300);
    return () => clearTimeout(timer);
  }, []);

  // Loading state — only wait on issues; stats can load soft
  if (issuesLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-0 flex flex-col bg-mainBg -m-6 animate-fade-in"> 
      
      {/* Welcome */}
      {showOnboardingTooltip && (
        <div className="bg-primary/5 border-b border-primary/10 px-5 py-3 flex items-center justify-between">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-neutral-800">
                Welcome to SwachhCity
              </p>
              <p className="text-xs text-neutral-600 mt-0.5">
                Report environmental issues, track cleanups, and monitor your city&apos;s progress.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowOnboardingTooltip(false);
              localStorage.setItem('swachhcity_onboarding_seen', 'true');
            }}
            className="text-neutral-500 hover:text-neutral-700 p-1"
            aria-label="Dismiss welcome"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Top bar */}
      <div className="h-14 bg-white border-b border-neutral-200 flex items-center justify-between px-5 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 bg-primary rounded-lg shrink-0">
            <LayoutDashboard className="text-white" size={16} />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-semibold text-primary truncate">
              City environmental dashboard
            </h1>
            <p className="text-xs text-neutral-500">Live reports and hotspot map</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button 
            type="button"
            onClick={() => setQuickReportOpen(true)}
            className="px-3.5 py-2 bg-accent hover:bg-accent-dark text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Sparkles size={14} />
            Quick report
          </button>
          <button 
            type="button"
            onClick={() => refetch()}
            className="p-2 text-neutral-500 hover:text-primary hover:bg-neutral-100 rounded-lg transition-colors"
            title="Refresh data"
          >
            <RefreshCw size={16} />
          </button>
          <div className="hidden sm:block text-xs text-neutral-600 font-medium px-2.5 py-1.5 bg-neutral-100 rounded-md tabular-nums">
            {filteredIssues.length} of {issues?.length || 0}
          </div>
        </div>
      </div>

      {/* Impact strip — brand navy/teal, not neon rainbow */}
      <div className="bg-primary px-5 py-4 border-b border-primary-dark">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-lg">
              <Leaf className="h-5 w-5 text-accent-light" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm tracking-tight">Community impact</h3>
              <p className="text-white/65 text-xs">Based on reports in this city feed</p>
            </div>
          </div>
          <div className="flex items-center gap-6 sm:gap-10">
            <div className="text-center sm:text-left">
              <div className="text-white text-xl font-semibold tabular-nums">{kpis.wasteTons}</div>
              <div className="text-white/60 text-[11px]">Est. waste (tons)</div>
            </div>
            <div className="h-8 w-px bg-white/15" />
            <div className="text-center sm:text-left">
              <div className="text-white text-xl font-semibold tabular-nums">{kpis.resolved}</div>
              <div className="text-white/60 text-[11px]">Resolved reports</div>
            </div>
            <div className="h-8 w-px bg-white/15" />
            <div className="text-center sm:text-left">
              <div className="text-white text-xl font-semibold tabular-nums">{kpis.total}</div>
              <div className="text-white/60 text-[11px]">Total reports</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats from list (matches filters) */}
      <div className="bg-white border-b border-neutral-200 p-4 flex-shrink-0">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard 
            title="Reported" 
            value={kpis.reported} 
            icon={<AlertTriangle size={18} className="text-sky-600" />} 
            color="text-sky-700" 
            bgColor="bg-sky-50" 
            trend="Awaiting action"
          />
          <StatCard 
            title="In progress" 
            value={kpis.inProgress} 
            icon={<Clock size={18} className="text-amber-600" />} 
            color="text-amber-700" 
            bgColor="bg-amber-50"
            trend="Cleanup underway"
          />
          <StatCard 
            title="Resolved" 
            value={kpis.resolved} 
            icon={<CheckCircle size={18} className="text-emerald-600" />} 
            color="text-emerald-700" 
            bgColor="bg-emerald-50"
            trend="Cleanup complete"
          />
          <StatCard 
            title="Open total" 
            value={kpis.open} 
            icon={<Users size={18} className="text-primary" />} 
            color="text-primary" 
            bgColor="bg-primary/10"
            trend="Reported + in progress"
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-[420px]">
        
        {/* Map */}
        <div className="w-full lg:w-2/5 p-4 min-h-[280px]">
          <div 
            className={`h-full min-h-[260px] bg-white rounded-xl border border-neutral-200 shadow-soft overflow-hidden transition-opacity duration-300 ${
              mapLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="h-11 bg-primary flex items-center px-4">
              <div className="flex items-center gap-2.5 flex-1 min-w-0">
                <MapPin className="text-white/90 w-4 h-4 shrink-0" />
                <div className="min-w-0">
                  <span className="text-white text-sm font-medium">Hotspots</span>
                  <p className="text-white/60 text-[11px] truncate">Map of current reports</p>
                </div>
              </div>
              <span className="text-white/80 text-[11px] bg-white/10 px-2 py-0.5 rounded-full tabular-nums">
                {filteredIssues.length} pins
              </span>
            </div>
            <div className="h-[calc(100%-2.75rem)] relative">
              <MapView issues={filteredIssues} />
            </div>
          </div>
        </div>

        {/* Right - Content */}
        <div className="w-full lg:w-3/5 p-4 lg:pl-0 flex min-h-0">
          
          <div className="w-40 lg:w-48 bg-white rounded-l-xl border border-r-0 border-neutral-200 p-3 overflow-y-auto shrink-0">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-neutral-100">
              <Filter size={14} className="text-primary" />
              <span className="text-xs font-semibold text-neutral-700 uppercase tracking-wide">Filters</span>
            </div>
            
            <FilterSection 
              title="Status" 
              icon={<AlertTriangle size={12} className="text-sky-600" />}
              defaultOpen={true}
            >
              <div className="space-y-1.5">
                {statusOptions.map((statusOption) => (
                  <FilterButton
                    key={statusOption.value}
                    active={filters.status === statusOption.value}
                    onClick={() => setFilters({ ...filters, status: statusOption.value })}
                    count={getStatusCount(statusOption.value)}
                  >
                    {statusOption.label}
                  </FilterButton>
                ))}
              </div>
            </FilterSection>

            <FilterSection 
              title="Categories" 
              icon={<LayoutDashboard size={12} className="text-primary" />}
            >
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {categoryOptions.map((category) => (
                  <FilterButton
                    key={category}
                    active={filters.category === category}
                    onClick={() => setFilters({ ...filters, category })}
                    count={getCategoryCount(category)}
                  >
                    {category === 'All Categories' ? 'All categories' : category}
                  </FilterButton>
                ))}
              </div>
            </FilterSection>

            <div className="pt-2 mt-2 border-t border-neutral-100">
              <div className="flex items-center gap-1.5 mb-1.5">
                <ArrowUpDown size={12} className="text-neutral-500" />
                <span className="text-[11px] font-semibold text-neutral-500 uppercase">Sort</span>
              </div>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                className="w-full text-xs border border-neutral-200 rounded-md px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary/40 bg-white"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex-1 bg-white rounded-r-xl border border-neutral-200 p-4 overflow-y-auto min-w-0">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-neutral-800">Recent reports</h2>
                <p className="text-xs text-neutral-500">
                  {startItem}–{endItem} of {filteredIssues.length}
                </p>
              </div>
              <span className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full font-medium">
                Live feed
              </span>
            </div>

            <IssueList issues={paginatedIssues} />

            {totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between pt-3 border-t border-neutral-100">
                <div className="text-xs text-neutral-500">
                  Page {currentPage} of {totalPages}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 text-xs font-medium border border-neutral-200 rounded-md hover:bg-neutral-50 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 text-xs font-medium border border-neutral-200 rounded-md hover:bg-neutral-50 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <QuickReportForm open={quickReportOpen} onOpenChange={setQuickReportOpen} />
    </div>
  );
}
