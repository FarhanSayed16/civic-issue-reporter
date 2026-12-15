import 'package:flutter/material.dart';
import 'package:lucide_flutter/lucide_flutter.dart';
import 'package:share_plus/share_plus.dart';
import 'package:timeago/timeago.dart' as timeago;
import '../../../../data/models/issue.dart';
import '../../../../core/theme/app_colors.dart';
import '../../../../core/widgets/safe_image_widget.dart';
import '../../../../core/widgets/status_chip.dart';
import '../../../issues/presentation/issue_detail_screen.dart';

class IssueCard extends StatelessWidget {
  final Issue issue;
  const IssueCard({super.key, required this.issue});

  IconData _getCategoryIcon(String category) {
    final cat = category.toLowerCase();
    if (cat.contains('garbage') || cat.contains('dump') || cat.contains('litter')) {
      return LucideIcons.trash2;
    }
    if (cat.contains('water') || cat.contains('drain')) {
      return LucideIcons.droplets;
    }
    if (cat.contains('plastic')) return LucideIcons.package;
    if (cat.contains('burn')) return LucideIcons.flame;
    if (cat.contains('green') || cat.contains('tree')) {
      return LucideIcons.treePine;
    }
    return LucideIcons.circleAlert;
  }

  @override
  Widget build(BuildContext context) {
    final displayName = issue.isAnonymous ? 'Anonymous' : issue.user.name;

    return InkWell(
      onTap: () {
        Navigator.of(context).push(
          MaterialPageRoute(
            builder: (_) => IssueDetailScreen(issue: issue),
          ),
        );
      },
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: const BoxDecoration(
          color: AppColors.surface,
          border: Border(bottom: BorderSide(color: AppColors.border)),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                CircleAvatar(
                  radius: 18,
                  backgroundColor: AppColors.primary.withValues(alpha: 0.12),
                  backgroundImage: (!issue.isAnonymous &&
                          issue.user.avatarUrl != null &&
                          issue.user.avatarUrl!.startsWith('http'))
                      ? NetworkImage(issue.user.avatarUrl!)
                      : null,
                  child: (issue.isAnonymous ||
                          issue.user.avatarUrl == null ||
                          !issue.user.avatarUrl!.startsWith('http'))
                      ? Icon(
                          issue.isAnonymous
                              ? LucideIcons.userRound
                              : LucideIcons.user,
                          size: 18,
                          color: AppColors.primary,
                        )
                      : null,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        displayName,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontWeight: FontWeight.w600,
                          fontSize: 14,
                        ),
                      ),
                      Text(
                        timeago.format(issue.createdAt),
                        style: const TextStyle(
                          fontSize: 12,
                          color: AppColors.textLight,
                        ),
                      ),
                    ],
                  ),
                ),
                StatusChip(status: issue.status),
              ],
            ),
            const SizedBox(height: 12),
            Text(
              issue.description,
              style: const TextStyle(fontSize: 15, height: 1.4),
              maxLines: 4,
              overflow: TextOverflow.ellipsis,
            ),
            const SizedBox(height: 12),
            if (issue.imageUrl != null && issue.imageUrl!.isNotEmpty)
              ClipRRect(
                borderRadius: BorderRadius.circular(12),
                child: SafeImageWidget(
                  imageUrl: issue.imageUrl!,
                  fit: BoxFit.cover,
                  height: 200,
                  placeholder: const SizedBox(
                    height: 200,
                    child: Center(child: CircularProgressIndicator()),
                  ),
                  errorWidget: const SizedBox(
                    height: 120,
                    child: Center(
                      child: Icon(Icons.broken_image, color: Colors.grey),
                    ),
                  ),
                ),
              ),
            if (issue.imageUrl != null && issue.imageUrl!.isNotEmpty)
              const SizedBox(height: 12),
            Row(
              children: [
                _StatIcon(
                  icon: LucideIcons.trendingUp,
                  text: issue.upvoteCount.toString(),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: _StatIcon(
                    icon: _getCategoryIcon(issue.category),
                    text: issue.category,
                  ),
                ),
                IconButton(
                  tooltip: 'Share',
                  visualDensity: VisualDensity.compact,
                  padding: EdgeInsets.zero,
                  constraints: const BoxConstraints(minWidth: 44, minHeight: 44),
                  icon: const Icon(
                    LucideIcons.share2,
                    color: AppColors.textLight,
                    size: 20,
                  ),
                  onPressed: () async {
                    try {
                      await Share.share(
                        'Environmental Report #${issue.id}\n\n${issue.description}\n\n'
                        'Category: ${issue.category}\n'
                        'Status: ${AppColors.statusLabel(issue.status)}\n\n'
                        'Shared via SwachhCity',
                        subject: 'Environmental Report - ${issue.category}',
                      );
                    } catch (_) {
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(content: Text('Failed to share report')),
                        );
                      }
                    }
                  },
                ),
              ],
            ),
            if (issue.status == 'resolved') ...[
              const SizedBox(height: 8),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: AppColors.success.withValues(alpha: 0.08),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Row(
                  children: [
                    Icon(Icons.check_circle, size: 16, color: AppColors.success),
                    SizedBox(width: 8),
                    Text(
                      'This area has been cleaned up',
                      style: TextStyle(
                        fontSize: 12,
                        color: AppColors.success,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _StatIcon extends StatelessWidget {
  final IconData icon;
  final String text;

  const _StatIcon({required this.icon, required this.text});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 16, color: AppColors.textLight),
        const SizedBox(width: 6),
        Flexible(
          child: Text(
            text,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              color: AppColors.textLight,
              fontWeight: FontWeight.w500,
              fontSize: 13,
            ),
          ),
        ),
      ],
    );
  }
}
