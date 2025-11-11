import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/user_model.dart';
import 'api_config.dart';

class UserApi {
  /// Get all users
  Future<List<User>> getUsers({String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/users');
    final headers = token != null 
        ? ApiConfig.getAuthHeaders(token) 
        : ApiConfig.headers;
    
    final response = await http.get(url, headers: headers);
    
    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => User.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load users: ${response.statusCode}');
    }
  }

  /// Get user by ID
  Future<User> getUserById(int id, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/users/$id');
    final headers = token != null 
        ? ApiConfig.getAuthHeaders(token) 
        : ApiConfig.headers;
    
    final response = await http.get(url, headers: headers);
    
    if (response.statusCode == 200) {
      return User.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to load user: ${response.statusCode}');
    }
  }

  /// Create a new user
  Future<User> createUser(User user, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/users');
    final headers = token != null 
        ? ApiConfig.getAuthHeaders(token) 
        : ApiConfig.headers;
    
    final response = await http.post(
      url,
      headers: headers,
      body: json.encode(user.toCreateJson()),
    );
    
    if (response.statusCode == 200 || response.statusCode == 201) {
      return User.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to create user: ${response.statusCode}');
    }
  }

  /// Update an existing user
  Future<User> updateUser(int id, User user, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/users/$id');
    final headers = token != null 
        ? ApiConfig.getAuthHeaders(token) 
        : ApiConfig.headers;
    
    final response = await http.put(
      url,
      headers: headers,
      body: json.encode(user.toJson()),
    );
    
    if (response.statusCode == 200) {
      return User.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to update user: ${response.statusCode}');
    }
  }

  /// Delete a user
  Future<void> deleteUser(int id, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/users/$id');
    final headers = token != null 
        ? ApiConfig.getAuthHeaders(token) 
        : ApiConfig.headers;
    
    final response = await http.delete(url, headers: headers);
    
    if (response.statusCode != 200 && response.statusCode != 204) {
      throw Exception('Failed to delete user: ${response.statusCode}');
    }
  }
}
