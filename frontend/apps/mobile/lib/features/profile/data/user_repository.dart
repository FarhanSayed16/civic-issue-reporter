import 'package:dio/dio.dart';
import '../../../core/api/api_client.dart';
import '../../../core/services/storage_service.dart';
import '../../../data/models/user.dart';

class UserRepository {
  final _storage = StorageService();

  Future<User> getMe() async {
    final token = await _storage.getToken();
    if (token == null) {
      throw Exception('Not authenticated');
    }
    final response = await dio.get(
      '/users/me',
      options: Options(headers: {'Authorization': 'Bearer $token'}),
    );
    return User.fromJson(Map<String, dynamic>.from(response.data as Map));
  }
}
