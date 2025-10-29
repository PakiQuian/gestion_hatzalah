import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:mobile/data/models/user_model.dart';
import 'package:mobile/data/services/auth_service.dart';

class UserProvider with ChangeNotifier {
  User? _user;
  String? _token;
  bool _isLoading = false;
  bool _isInitialized = false;

  final _storage = const FlutterSecureStorage();

  final AuthService _authService;

  UserProvider(this._authService);

  User? get user => _user;
  String? get token => _token;
  bool get isLoading => _isLoading;
  bool get isInitialized => _isInitialized;

  Future<void> loadUser() async {
    if (_isInitialized) return;

    _isLoading = true;
    notifyListeners();
    try {
      _token = await _storage.read(key: 'auth_token');

      if (_token != null) {
        _user = await _authService.getMyProfile(_token!);
        debugPrint("Token found, user is logged in.");
      }
    } catch (e) {
      debugPrint("Initialization failed: $e");
      await clearUser();
    } finally {
      _isLoading = false;
      _isInitialized = true;
      notifyListeners();
    }
  }

  Future<void> login(String email, String password) async {
    _isLoading = true;
    notifyListeners();
    try {
      _token = await _authService.loginUser(email, password);
      _user = await _authService.getMyProfile(_token!);

      await _storage.write(key: 'auth_token', value: _token!);
    } catch (e) {
      debugPrint("Login failed: $e");
      throw Exception('Login failed. Please try again.');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> clearUser() async {
    _user = null;
    _token = null;
    await _storage.delete(key: 'auth_token');

    notifyListeners();
  }
}
