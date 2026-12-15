import 'package:flutter/material.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/widgets/empty_state.dart';
import '../../../core/widgets/error_state.dart';
import '../../../core/widgets/skeleton_box.dart';
import '../../../data/models/issue.dart';
import '../../issues/data/issue_repository.dart';
import '../../profile/presentation/profile_screen.dart';
import 'widgets/issue_card.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});
  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final IssueRepository _issueRepository = IssueRepository();
  final TextEditingController _searchController = TextEditingController();
  List<Issue> _allIssues = [];
  bool _loading = true;
  String? _error;
  String _activeFilter = 'All';
  String _query = '';

  static const _filters = ['All', 'Most Urgent', 'Recently Cleaned'];

  @override
  void initState() {
    super.initState();
    _load();
    _searchController.addListener(() {
      setState(() => _query = _searchController.text.trim().toLowerCase());
    });
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Future<void> _load({bool useCache = true}) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final issues =
          await _issueRepository.getPublicIssues(useCache: useCache);
      if (!mounted) return;
      setState(() {
        _allIssues = issues;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  List<Issue> get _visibleIssues {
    var list = List<Issue>.from(_allIssues);
    if (_query.isNotEmpty) {
      list = list
          .where((i) =>
              i.description.toLowerCase().contains(_query) ||
              i.category.toLowerCase().contains(_query) ||
              i.user.name.toLowerCase().contains(_query))
          .toList();
    }
    switch (_activeFilter) {
      case 'Most Urgent':
        list.sort((a, b) {
          final p = a.priorityRank.compareTo(b.priorityRank);
          if (p != 0) return p;
          return b.createdAt.compareTo(a.createdAt);
        });
        break;
      case 'Recently Cleaned':
        list = list.where((i) => i.status == 'resolved').toList()
          ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
        break;
      default:
        list.sort((a, b) => b.createdAt.compareTo(a.createdAt));
    }
    return list;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.surface,
      body: SafeArea(
        child: Column(
          children: [
            _buildHeader(),
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              child: Row(
                children: _filters.map((filter) {
                  final active = filter == _activeFilter;
                  return Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 8),
                    child: GestureDetector(
                      onTap: () => setState(() => _activeFilter = filter),
                      child: Column(
                        children: [
                          Text(
                            filter,
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight:
                                  active ? FontWeight.w700 : FontWeight.w500,
                              color: active
                                  ? AppColors.primary
                                  : AppColors.textLight,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Container(
                            height: 2,
                            width: 28,
                            color: active
                                ? AppColors.primary
                                : Colors.transparent,
                          ),
                        ],
                      ),
                    ),
                  );
                }).toList(),
              ),
            ),
            Expanded(child: _buildBody()),
          ],
        ),
      ),
    );
  }

  Widget _buildBody() {
    if (_loading && _allIssues.isEmpty) {
      return const FeedSkeletonList();
    }
    if (_error != null && _allIssues.isEmpty) {
      return ErrorState(message: _error!, onRetry: () => _load(useCache: false));
    }
    final issues = _visibleIssues;
    if (issues.isEmpty) {
      return EmptyState(
        icon: Icons.inbox_outlined,
        title: _query.isNotEmpty
            ? 'No matching reports'
            : 'No environmental reports yet',
        subtitle: _query.isNotEmpty
            ? 'Try a different search or filter'
            : 'Be the first to report an issue in your area',
        actionLabel: 'Refresh',
        onAction: () => _load(useCache: false),
      );
    }
    return RefreshIndicator(
      onRefresh: () => _load(useCache: false),
      child: ListView.builder(
        physics: const AlwaysScrollableScrollPhysics(),
        itemCount: issues.length,
        itemBuilder: (_, i) => IssueCard(issue: issues[i]),
      ),
    );
  }

  Widget _buildHeader() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      decoration: const BoxDecoration(
        color: AppColors.surface,
        border: Border(bottom: BorderSide(color: AppColors.border)),
      ),
      child: Row(
        children: [
          Semantics(
            button: true,
            label: 'Open profile',
            child: GestureDetector(
              onTap: () {
                Navigator.of(context).push(
                  MaterialPageRoute(builder: (_) => const ProfileScreen()),
                );
              },
              child: const CircleAvatar(
                backgroundColor: AppColors.primary,
                child: Icon(Icons.person, color: Colors.white, size: 20),
              ),
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: TextField(
              controller: _searchController,
              textInputAction: TextInputAction.search,
              decoration: InputDecoration(
                hintText: 'Search reports...',
                prefixIcon: const Icon(
                  Icons.search,
                  color: AppColors.textLight,
                  size: 20,
                ),
                filled: true,
                fillColor: AppColors.background,
                contentPadding: EdgeInsets.zero,
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(30),
                  borderSide: BorderSide.none,
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(30),
                  borderSide: BorderSide.none,
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(30),
                  borderSide: BorderSide.none,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
