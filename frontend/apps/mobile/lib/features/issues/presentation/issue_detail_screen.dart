import 'package:flutter/material.dart';
import 'package:lucide_flutter/lucide_flutter.dart';
import 'package:share_plus/share_plus.dart';
import 'package:timeago/timeago.dart' as timeago;
import '../../../core/theme/app_colors.dart';
import '../../../core/widgets/safe_image_widget.dart';
import '../../../core/widgets/status_chip.dart';
import '../../../core/widgets/error_state.dart';
import '../../../data/models/issue.dart';
import '../data/issue_repository.dart';

class IssueDetailScreen extends StatefulWidget {
  final Issue? issue;
  final int? issueId;

  const IssueDetailScreen({super.key, this.issue, this.issueId})
      : assert(issue != null || issueId != null);

  @override
  State<IssueDetailScreen> createState() => _IssueDetailScreenState();
}

class _IssueDetailScreenState extends State<IssueDetailScreen> {
  final _repo = IssueRepository();
  late Future<Issue> _future;

  @override
  void initState() {
    super.initState();
    if (widget.issue != null) {
      _future = Future.value(widget.issue!);
    } else {
      _future = _repo.getIssueById(widget.issueId!);
    }
  }

  Future<void> _share(Issue issue) async {
    await Share.share(
      'Environmental Report #${issue.id}\n\n${issue.description}\n\n'
      'Category: ${issue.category}\n'
      'Status: ${AppColors.statusLabel(issue.status)}\n\n'
      'Shared via SwachhCity',
      subject: 'Environmental Report - ${issue.category}',
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Report details'),
        actions: [
          FutureBuilder<Issue>(
            future: _future,
            builder: (context, snap) {
              if (!snap.hasData) return const SizedBox.shrink();
              return IconButton(
                tooltip: 'Share',
                icon: const Icon(LucideIcons.share2),
                onPressed: () => _share(snap.data!),
              );
            },
          ),
        ],
      ),
      body: FutureBuilder<Issue>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError || !snapshot.hasData) {
            return ErrorState(
              message: snapshot.error?.toString() ?? 'Could not load report',
              onRetry: () {
                setState(() {
                  _future = _repo.getIssueById(
                    widget.issueId ?? widget.issue!.id,
                  );
                });
              },
            );
          }
          final issue = snapshot.data!;
          final displayName =
              issue.isAnonymous ? 'Anonymous' : issue.user.name;

          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Row(
                children: [
                  CircleAvatar(
                    backgroundColor: AppColors.primary.withValues(alpha: 0.15),
                    child: Icon(
                      issue.isAnonymous
                          ? LucideIcons.userRound
                          : LucideIcons.user,
                      color: AppColors.primary,
                      size: 20,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          displayName,
                          style: const TextStyle(
                            fontWeight: FontWeight.w600,
                            fontSize: 16,
                          ),
                        ),
                        Text(
                          timeago.format(issue.createdAt),
                          style: const TextStyle(
                            color: AppColors.textLight,
                            fontSize: 13,
                          ),
                        ),
                      ],
                    ),
                  ),
                  StatusChip(status: issue.status),
                ],
              ),
              const SizedBox(height: 16),
              Text(
                issue.description,
                style: const TextStyle(fontSize: 16, height: 1.45),
              ),
              const SizedBox(height: 16),
              if (issue.imageUrl != null && issue.imageUrl!.isNotEmpty)
                ClipRRect(
                  borderRadius: BorderRadius.circular(12),
                  child: SafeImageWidget(
                    imageUrl: issue.imageUrl!,
                    height: 240,
                    fit: BoxFit.cover,
                    placeholder: const SizedBox(
                      height: 240,
                      child: Center(child: CircularProgressIndicator()),
                    ),
                    errorWidget: const SizedBox(
                      height: 240,
                      child: Center(
                        child: Icon(Icons.broken_image, color: Colors.grey),
                      ),
                    ),
                  ),
                ),
              const SizedBox(height: 16),
              _InfoTile(
                icon: LucideIcons.tag,
                label: 'Category',
                value: issue.category,
              ),
              _InfoTile(
                icon: LucideIcons.flag,
                label: 'Priority',
                value: issue.priority,
              ),
              _InfoTile(
                icon: LucideIcons.mapPin,
                label: 'Location',
                value:
                    '${issue.latitude.toStringAsFixed(5)}, ${issue.longitude.toStringAsFixed(5)}',
              ),
              _InfoTile(
                icon: LucideIcons.trendingUp,
                label: 'Community support',
                value: '${issue.upvoteCount} upvotes',
              ),
            ],
          );
        },
      ),
    );
  }
}

class _InfoTile extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;

  const _InfoTile({
    required this.icon,
    required this.label,
    required this.value,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(
        children: [
          Icon(icon, size: 18, color: AppColors.primary),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: 12,
                    color: AppColors.textLight,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  value,
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
