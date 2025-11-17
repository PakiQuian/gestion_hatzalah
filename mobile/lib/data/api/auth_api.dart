// Flutter imports:
import 'package:flutter/foundation.dart';

// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/user_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class AuthApi {
  /// Login with email and password
  /// Returns LoginResponse with accessToken, refreshToken, and user
  Future<LoginResponse> login(String email, String password) async {
    final dio = ApiClient.I.dio;
    try {
      final response = await dio.post(
        '/login',
        data: {'email': email, 'password': password},
        options: Options(headers: ApiConfig.headers),
      );
      if (response.statusCode == 200) {
        final data = response.data;
        if (kDebugMode) {
          debugPrint('Login response: ${response.data}');
        }
        return LoginResponse.fromJson(data);
      } else {
        final body = response.data;
        throw Exception(
          body is Map<String, dynamic>
              ? (body['error'] ?? 'Login failed')
              : 'Login failed',
        );
      }
    } on DioException catch (e) {
      final res = e.response;
      if (res != null) {
        try {
          final body = res.data;
          throw Exception(
            body is Map<String, dynamic>
                ? (body['error'] ?? 'Login failed')
                : 'Login failed',
          );
        } catch (_) {
          throw Exception('Login failed: ${res.statusCode}');
        }
      }
      rethrow;
    }
  }

  /// Refresh access token using refresh token
  Future<RefreshResponse> refreshToken(String refreshToken) async {
    final dio = ApiClient.I.dio;
    try {
      final response = await dio.post(
        '/refresh',
        data: {'refreshToken': refreshToken},
        options: Options(headers: ApiConfig.headers),
      );
      if (response.statusCode == 200) {
        return RefreshResponse.fromJson(response.data);
      } else {
        final body = response.data;
        throw Exception(
          '${response.statusCode}: ${body is Map<String, dynamic> ? (body['error'] ?? 'Token refresh failed') : 'Token refresh failed'}',
        );
      }
    } on DioException catch (e) {
      final res = e.response;
      if (res != null) {
        final body = res.data;
        throw Exception(
          '${res.statusCode}: ${body is Map<String, dynamic> ? (body['error'] ?? 'Token refresh failed') : 'Token refresh failed'}',
        );
      }
      rethrow;
    }
  }

  /// Get user profile
  Future<User> getProfile(String accessToken) async {
    final dio = ApiClient.I.dio;
    try {
      final response = await dio.get(
        '/profile',
        options: Options(headers: ApiConfig.getAuthHeaders(accessToken)),
      );
      if (response.statusCode == 200) {
        final data = response.data as Map<String, dynamic>;
        return User.fromJson(data);
      } else {
        final body = response.data;
        throw Exception(
          '${response.statusCode}: ${body is Map<String, dynamic> ? (body['error'] ?? 'Failed to get profile') : 'Failed to get profile'}',
        );
      }
    } on DioException catch (e) {
      final res = e.response;
      if (res != null) {
        final body = res.data;
        throw Exception(
          '${res.statusCode}: ${body is Map<String, dynamic> ? (body['error'] ?? 'Failed to get profile') : 'Failed to get profile'}',
        );
      }
      rethrow;
    }
  }

  /// Logout - invalidates the access token
  Future<void> logout(String accessToken) async {
    final dio = ApiClient.I.dio;
    final response = await dio.post(
      '/logout',
      options: Options(headers: ApiConfig.getAuthHeaders(accessToken)),
    );

    if (response.statusCode != 200) {
      final body = response.data;
      throw Exception(
        body is Map<String, dynamic>
            ? (body['error'] ?? 'Logout failed')
            : 'Logout failed',
      );
    }
  }
}

class LoginResponse {
  final String accessToken;
  final String refreshToken;
  final User user;

  LoginResponse({
    required this.accessToken,
    required this.refreshToken,
    required this.user,
  });

  factory LoginResponse.fromJson(Map<String, dynamic> json) {
    final accessToken = json['accessToken'] ?? json['access_token'] ?? '';
    final refreshToken = json['refreshToken'] ?? json['refresh_token'] ?? '';

    if (accessToken.isEmpty) {
      throw Exception('No access token in response');
    }
    if (refreshToken.isEmpty) {
      throw Exception('No refresh token in response');
    }

    final userData = json['user'] ?? json;

    return LoginResponse(
      accessToken: accessToken,
      refreshToken: refreshToken,
      user: User.fromJson(userData),
    );
  }
}

class RefreshResponse {
  final String accessToken;
  final String refreshToken;

  RefreshResponse({required this.accessToken, required this.refreshToken});

  factory RefreshResponse.fromJson(Map<String, dynamic> json) {
    return RefreshResponse(
      accessToken: json['accessToken'] ?? '',
      refreshToken: json['refreshToken'] ?? '',
    );
  }
}
