// Flutter imports:
import 'package:flutter/material.dart';

// Project imports:
import 'package:mobile/data/models/user_model.dart';
import 'package:mobile/data/services/auth_service.dart';
import 'package:mobile/data/api/api_client.dart';

class UserProvider with ChangeNotifier {
  User? _user;
  String? _accessToken;
  String? _refreshToken;
  bool _isLoading = false;
  bool _isInitialized = false;

  final AuthService _authService;

  UserProvider(this._authService) {
    // Configure ApiClient hooks to mirror token changes and logout
    ApiClient.I.configure(
      onLogout: () async {
        await clearUser();
      },
      onTokenRefreshed: (access, refresh) async {
        // Update in-memory tokens so UI can react promptly
        _accessToken = access;
        _refreshToken = refresh;
        notifyListeners();
      },
    );
  }

  User? get user => _user;

  String? get accessToken => _accessToken;

  String? get refreshToken => _refreshToken;

  bool get isLoading => _isLoading;

  bool get isInitialized => _isInitialized;

  bool get isAuthenticated => _user != null && _accessToken != null;

  /// Initialize and load user from stored tokens
  /// If tokens are expired or invalid, clears user and redirects to login
  Future<void> loadUser() async {
    if (_isInitialized) return;

    _isLoading = true;
    notifyListeners();
    try {
      final isLoggedIn = await _authService.isLoggedIn();

      if (isLoggedIn) {
        // Load tokens into memory (no expiration check)
        _accessToken = await _authService.getAccessToken();
        _refreshToken = await _authService.getStoredRefreshToken();

        if (_accessToken != null) {
          try {
            _user = await _authService.getMyProfile();
            // Refresh may have updated tokens
            _accessToken = await _authService.getAccessToken();
            _refreshToken = await _authService.getStoredRefreshToken();
            debugPrint("User loaded successfully from stored tokens.");
          } catch (e) {
            debugPrint("Failed to load user profile: $e");
            await _authService.clearTokens();
            await clearUser();
            rethrow; // Re-throw to trigger redirect
          }
        } else {
          await clearUser();
        }
      } else {
        await clearUser();
      }
    } catch (e) {
      debugPrint("Initialization failed: $e");
      await _authService.clearTokens();
      await clearUser();
    } finally {
      _isLoading = false;
      _isInitialized = true;
      notifyListeners();
    }
  }

  /// Login with email and password
  Future<void> login(String email, String password) async {
    _isLoading = true;
    notifyListeners();
    try {
      final result = await _authService.login(email, password);

      _accessToken = result.accessToken;
      _refreshToken = result.refreshToken;
      _user = result.user;

      debugPrint("Login successful.");
    } catch (e) {
      debugPrint("Login failed: $e");
      await clearUser();
      throw Exception('Login failed. Please check your credentials.');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Logout - clears user data and invalidates tokens
  /// This ensures that when app is reopened, user will be redirected to login
  Future<void> logout() async {
    _isLoading = true;
    notifyListeners();
    try {
      // Invalidate tokens on server and clear local storage
      await _authService.logout();
      debugPrint("Logout successful - tokens cleared.");
    } catch (e) {
      // Even if server logout fails, clear local tokens
      debugPrint("Logout error: $e");
      await _authService.clearTokens();
    } finally {
      // Clear user from memory (this triggers redirect via router)
      await clearUser();
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Clear user data from memory
  /// This triggers the router to redirect to login page
  Future<void> clearUser() async {
    _user = null;
    _accessToken = null;
    _refreshToken = null;
    notifyListeners();
  }

  /// Get the access token
  /// Note: Token refresh is handled reactively when API returns 401
  Future<String?> getAccessToken() async {
    try {
      _accessToken = await _authService.getAccessToken();
      return _accessToken;
    } catch (e) {
      debugPrint("Failed to get access token: $e");
      return null;
    }
  }

  /// Refresh the user profile
  Future<void> refreshProfile() async {
    try {
      _user = await _authService.getMyProfile();
      // Update access token after profile refresh (in case it was refreshed)
      _accessToken = await _authService.getAccessToken();
      notifyListeners();
    } catch (e) {
      debugPrint("Failed to refresh profile: $e");
      // If profile refresh fails, user might be logged out
      await clearUser();
      rethrow;
    }
  }
}
