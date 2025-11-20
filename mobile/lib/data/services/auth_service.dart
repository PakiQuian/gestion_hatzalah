// Flutter imports:
import 'package:flutter/foundation.dart';

// Package imports:
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

// Project imports:
import '../api/auth_api.dart';
import '../models/user_model.dart';

class AuthService {
  final AuthApi _authApi = AuthApi();
  final _storage = const FlutterSecureStorage();

  static const String _accessTokenKey = 'access_token';
  static const String _refreshTokenKey = 'refresh_token';

  /// Login with email and password
  /// Stores both access and refresh tokens securely
  Future<LoginResult> login(String email, String password) async {
    try {
      final response = await _authApi.login(email, password);

      // Store tokens securely
      await _storage.write(key: _accessTokenKey, value: response.accessToken);
      await _storage.write(key: _refreshTokenKey, value: response.refreshToken);

      return LoginResult(
        accessToken: response.accessToken,
        refreshToken: response.refreshToken,
        user: response.user,
      );
    } catch (e) {
      throw Exception('Login failed: ${e.toString()}');
    }
  }

  /// Get the stored access token (no expiration check)
  /// Returns null if no token is available
  Future<String?> getAccessToken() async {
    return await _storage.read(key: _accessTokenKey);
  }

  /// Refresh the access token using the stored refresh token
  /// Throws exception if refresh token is expired or invalid
  /// Automatically clears tokens if refresh fails
  Future<String> refreshAccessToken() async {
    final refreshToken = await _storage.read(key: _refreshTokenKey);

    if (refreshToken == null) {
      await clearTokens();
      throw Exception('No refresh token available');
    }

    try {
      final response = await _authApi.refreshToken(refreshToken);

      // Store new tokens
      await _storage.write(key: _accessTokenKey, value: response.accessToken);
      await _storage.write(key: _refreshTokenKey, value: response.refreshToken);

      return response.accessToken;
    } catch (e) {
      // If refresh fails (401 = expired, or any other error), clear tokens
      await clearTokens();

      // Check if it's a 401 (expired refresh token)
      if (_isUnauthorizedError(e)) {
        throw Exception('Refresh token expired - please login again');
      }

      throw Exception('Token refresh failed: ${e.toString()}');
    }
  }

  /// Get user profile
  /// Automatically handles token refresh on 401 errors
  Future<User> getMyProfile() async {
    return await _makeAuthenticatedRequest<User>(
      (token) => _authApi.getProfile(token),
    );
  }

  /// Execute an authenticated API call with automatic token refresh on 401
  /// This method handles the pattern: try with current token, if 401 then refresh and retry
  /// Can be used by other services to make authenticated API calls
  Future<T> makeAuthenticatedRequest<T>(
    Future<T> Function(String accessToken) apiCall,
  ) async {
    var accessToken = await getAccessToken();

    if (accessToken == null) {
      throw Exception('Not authenticated');
    }

    try {
      // Try the API call with current token
      return await apiCall(accessToken);
    } catch (e) {
      // Check if it's a 401 Unauthorized error
      if (_isUnauthorizedError(e)) {
        try {
          // Refresh token and retry
          accessToken = await refreshAccessToken();
          return await apiCall(accessToken);
        } catch (refreshError) {
          await clearTokens();
          throw Exception('Authentication failed');
        }
      }
      // Re-throw other errors
      rethrow;
    }
  }

  /// Execute an authenticated API call with automatic token refresh on 401
  /// This method handles the pattern: try with current token, if 401 then refresh and retry
  /// Private method for internal use
  Future<T> _makeAuthenticatedRequest<T>(
    Future<T> Function(String accessToken) apiCall,
  ) async {
    return makeAuthenticatedRequest(apiCall);
  }

  /// Check if an error is a 401 Unauthorized error
  bool _isUnauthorizedError(dynamic error) {
    final errorString = error.toString().toLowerCase();
    return errorString.contains('401') ||
        errorString.contains('unauthorized') ||
        errorString.contains('token expired') ||
        errorString.contains('invalid token');
  }

  /// Logout - invalidates tokens on server and clears local storage
  Future<void> logout() async {
    final accessToken = await _storage.read(key: _accessTokenKey);

    if (accessToken != null) {
      try {
        await _authApi.logout(accessToken);
      } catch (e) {
        // Even if logout API call fails, clear local tokens
        debugPrint('Logout API call failed: $e');
      }
    }

    await clearTokens();
  }

  /// Clear all stored tokens
  Future<void> clearTokens() async {
    await _storage.delete(key: _accessTokenKey);
    await _storage.delete(key: _refreshTokenKey);
  }

  /// Check if user is logged in (has tokens stored)
  /// Note: This doesn't validate token expiration - that's handled reactively
  Future<bool> isLoggedIn() async {
    final accessToken = await _storage.read(key: _accessTokenKey);
    final refreshToken = await _storage.read(key: _refreshTokenKey);
    return accessToken != null && refreshToken != null;
  }

  /// Get stored refresh token
  Future<String?> getStoredRefreshToken() async {
    return await _storage.read(key: _refreshTokenKey);
  }
}

class LoginResult {
  final String accessToken;
  final String refreshToken;
  final User user;

  LoginResult({
    required this.accessToken,
    required this.refreshToken,
    required this.user,
  });
}
