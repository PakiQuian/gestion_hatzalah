// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import '../api/user_api.dart';
import '../models/user_model.dart';

class UserService {
  final UserApi _userApi = UserApi();

  /// Get all users
  Future<List<User>> getAllUsers({String? token}) async {
    try {
      return await _userApi.getUsers(token: token);
    } catch (e) {
      debugPrint('Error fetching users: $e');
      throw Exception('Error fetching users: $e');
    }
  }

  /// Get user by ID
  Future<User> getUserById(int id, {String? token}) async {
    try {
      return await _userApi.getUserById(id, token: token);
    } catch (e) {
      throw Exception('Error fetching user: $e');
    }
  }

  /// Create a new user
  Future<User> createUser({
    required String mail,
    required String name,
    required String lastname,
    String? token,
  }) async {
    try {
      final user = User(
        id: 0, // Will be assigned by the server
        mail: mail,
        name: name,
        lastname: lastname,
      );
      return await _userApi.createUser(user, token: token);
    } catch (e) {
      throw Exception('Error creating user: $e');
    }
  }

  /// Update an existing user
  Future<User> updateUser({
    required int id,
    required String mail,
    required String name,
    required String lastname,
    String? token,
  }) async {
    try {
      final user = User(
        id: id,
        mail: mail,
        name: name,
        lastname: lastname,
      );
      return await _userApi.updateUser(id, user, token: token);
    } catch (e) {
      throw Exception('Error updating user: $e');
    }
  }

  /// Delete a user
  Future<void> deleteUser(int id, {String? token}) async {
    try {
      await _userApi.deleteUser(id, token: token);
    } catch (e) {
      throw Exception('Error deleting user: $e');
    }
  }

  /// Validate email format
  bool isValidEmail(String email) {
    return RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$').hasMatch(email);
  }

  /// Validate user data before creation/update
  String? validateUserData({
    required String mail,
    required String name,
    required String lastname,
  }) {
    if (mail.isEmpty) return 'Email is required';
    if (!isValidEmail(mail)) return 'Invalid email format';
    if (name.isEmpty) return 'Name is required';
    if (lastname.isEmpty) return 'Lastname is required';
    return null;
  }
}
