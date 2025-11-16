import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import '../models/user_model.dart';
import 'api_config.dart';

class AuthApi {
  /// Login with email and password
  /// Returns LoginResponse with accessToken, refreshToken, and user
  Future<LoginResponse> login(String email, String password) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/login');
    final response = await http.post(
      url,
      headers: ApiConfig.headers,
      body: json.encode({'email': email, 'password': password}),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      if (kDebugMode) {
        debugPrint('Login response: ${response.body}');
      }
      return LoginResponse.fromJson(data);
    } else {
      if (kDebugMode) {
        debugPrint(
          'Login failed with status ${response.statusCode}: ${response.body}',
        );
      }
      try {
        final error = json.decode(response.body);
        throw Exception(error['error'] ?? 'Login failed');
      } catch (e) {
        throw Exception(
          'Login failed: ${response.statusCode} - ${response.body}',
        );
      }
    }
  }

  /// Refresh access token using refresh token
  Future<RefreshResponse> refreshToken(String refreshToken) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/refresh');
    final response = await http.post(
      url,
      headers: ApiConfig.headers,
      body: json.encode({'refreshToken': refreshToken}),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      return RefreshResponse.fromJson(data);
    } else {
      // Include status code in exception for error detection
      final error = json.decode(response.body);
      throw Exception('${response.statusCode}: ${error['error'] ?? 'Token refresh failed'}');
    }
  }

  /// Get user profile
  Future<User> getProfile(String accessToken) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/profile');
    final response = await http.get(
      url,
      headers: ApiConfig.getAuthHeaders(accessToken),
    );

    if (response.statusCode == 200) {
      final data = json.decode(response.body) as Map<String, dynamic>;
      // The profile endpoint now returns the full user object
      return User.fromJson(data);
    } else {
      // Include status code in exception for error detection
      final error = json.decode(response.body);
      throw Exception('${response.statusCode}: ${error['error'] ?? 'Failed to get profile'}');
    }
  }

  /// Logout - invalidates the access token
  Future<void> logout(String accessToken) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/logout');
    final response = await http.post(
      url,
      headers: ApiConfig.getAuthHeaders(accessToken),
    );

    if (response.statusCode != 200) {
      final error = json.decode(response.body);
      throw Exception(error['error'] ?? 'Logout failed');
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
