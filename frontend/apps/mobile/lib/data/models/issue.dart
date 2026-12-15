import 'user.dart';

class Issue {
  final int id;
  final String description;
  final String status;
  final String category;
  final String priority;
  final double latitude;
  final double longitude;
  final String? imageUrl;
  final DateTime createdAt;
  final int upvoteCount;
  final int shareCount;
  final User user;
  final bool isAnonymous;

  Issue({
    required this.id,
    required this.description,
    required this.status,
    required this.category,
    this.priority = 'medium',
    required this.latitude,
    required this.longitude,
    this.imageUrl,
    required this.createdAt,
    required this.upvoteCount,
    required this.shareCount,
    required this.user,
    this.isAnonymous = false,
  });

  factory Issue.fromJson(Map<String, dynamic> json) {
    final lat = json['lat'] ?? json['latitude'];
    final lng = json['lng'] ?? json['longitude'];
    final isAnonymous = json['is_anonymous'] == true;

    User user;
    if (json['user'] is Map<String, dynamic>) {
      user = User.fromJson(json['user'] as Map<String, dynamic>);
    } else if (isAnonymous) {
      user = User.anonymous();
    } else {
      user = User(
        name: (json['reporter_name'] ?? 'Citizen').toString(),
        id: json['reporter_id'] is int ? json['reporter_id'] as int : null,
      );
    }

    String? imageUrl = json['image_url']?.toString();
    if ((imageUrl == null || imageUrl.isEmpty) &&
        json['media_urls'] is List &&
        (json['media_urls'] as List).isNotEmpty) {
      imageUrl = (json['media_urls'] as List).first.toString();
    }

    return Issue(
      id: json['id'] ?? 0,
      description: json['description'] ?? 'No description provided',
      status: json['status'] ?? 'unknown',
      category: json['category'] ?? 'Uncategorized',
      priority: (json['priority'] ?? 'medium').toString(),
      latitude: (lat as num?)?.toDouble() ?? 0.0,
      longitude: (lng as num?)?.toDouble() ?? 0.0,
      imageUrl: imageUrl,
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'])
          : DateTime.now(),
      upvoteCount: json['upvote_count'] ?? 0,
      shareCount: json['share_count'] ?? 0,
      user: user,
      isAnonymous: isAnonymous,
    );
  }

  int get priorityRank {
    switch (priority.toLowerCase()) {
      case 'high':
      case 'critical':
        return 0;
      case 'medium':
        return 1;
      default:
        return 2;
    }
  }
}
