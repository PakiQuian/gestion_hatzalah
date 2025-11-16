import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/volunteer_model.dart';
import 'api_config.dart';

class VolunteerApi {
  /// Get volunteer by user FK
  Future<Volunteer?> getVolunteerByUserFK(int userFK, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/volunteers/user/$userFK');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      return Volunteer.fromJson(json.decode(response.body));
    } else if (response.statusCode == 404) {
      // Volunteer not found - return null
      return null;
    } else {
      throw Exception('Failed to load volunteer: ${response.statusCode}');
    }
  }

  /// Get volunteer by ID
  Future<Volunteer> getVolunteerById(int id, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/volunteers/$id');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      return Volunteer.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to load volunteer: ${response.statusCode}');
    }
  }

  /// Get all volunteers
  Future<List<Volunteer>> getVolunteers({String? token, String? search}) async {
    final uri = Uri.parse('${ApiConfig.baseUrl}/volunteers');
    final url = search != null && search.isNotEmpty
        ? uri.replace(queryParameters: {'search': search})
        : uri;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => Volunteer.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load volunteers: ${response.statusCode}');
    }
  }
}

