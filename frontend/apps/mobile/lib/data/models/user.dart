class User {
  final int? id;
  final String name;
  final String? phoneNumber;
  final String? role;
  final String? ward;
  final String? department;
  final double? trustScore;
  final String? avatarUrl;
  final String? handle;

  User({
    this.id,
    required this.name,
    this.phoneNumber,
    this.role,
    this.ward,
    this.department,
    this.trustScore,
    this.avatarUrl,
    this.handle,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    final name = json['full_name'] ??
        json['name'] ??
        json['reporter_name'] ??
        'Anonymous';
    return User(
      id: json['id'] is int ? json['id'] as int : int.tryParse('${json['id'] ?? ''}'),
      name: name.toString(),
      phoneNumber: json['phone_number']?.toString(),
      role: json['role']?.toString(),
      ward: json['ward']?.toString(),
      department: json['department']?.toString(),
      trustScore: (json['trust_score'] as num?)?.toDouble(),
      avatarUrl: json['profile_picture_url']?.toString() ??
          json['avatar_url']?.toString(),
      handle: json['handle']?.toString(),
    );
  }

  factory User.anonymous() => User(name: 'Anonymous');
}
