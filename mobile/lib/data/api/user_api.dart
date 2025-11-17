// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/user_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class UserApi {
  /// Get all users
  Future<List<User>> getUsers({String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/users',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => User.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load users: ${response.statusCode}');
    }
  }

  /// Get user by ID
  Future<User> getUserById(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/users/$id',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return User.fromJson(response.data);
    } else {
      throw Exception('Failed to load user: ${response.statusCode}');
    }
  }

  /// Create a new user
  Future<User> createUser(User user, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.post(
      '/users',
      options: Options(headers: headers),
      data: user.toCreateJson(),
    );

    if (response.statusCode == 200 || response.statusCode == 201) {
      return User.fromJson(response.data);
    } else {
      throw Exception('Failed to create user: ${response.statusCode}');
    }
  }

  /// Update an existing user
  Future<User> updateUser(int id, User user, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.put(
      '/users/$id',
      options: Options(headers: headers),
      data: user.toJson(),
    );

    if (response.statusCode == 200) {
      return User.fromJson(response.data);
    } else {
      throw Exception('Failed to update user: ${response.statusCode}');
    }
  }

  /// Delete a user
  Future<void> deleteUser(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.delete(
      '/users/$id',
      options: Options(headers: headers),
    );

    if (response.statusCode != 200 && response.statusCode != 204) {
      throw Exception('Failed to delete user: ${response.statusCode}');
    }
  }
}
