// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/volunteer_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class VolunteerApi {
  /// Get volunteer by user FK
  Future<Volunteer?> getVolunteerByUserFK(int userFK, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/volunteers/user/$userFK',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return Volunteer.fromJson(response.data);
    } else if (response.statusCode == 404) {
      // Volunteer not found - return null
      return null;
    } else {
      throw Exception('Failed to load volunteer: ${response.statusCode}');
    }
  }

  /// Get volunteer by ID
  Future<Volunteer> getVolunteerById(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/volunteers/$id',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return Volunteer.fromJson(response.data);
    } else {
      throw Exception('Failed to load volunteer: ${response.statusCode}');
    }
  }

  /// Get all volunteers
  Future<List<Volunteer>> getVolunteers({String? token, String? search}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/volunteers',
      queryParameters: (search != null && search.isNotEmpty)
          ? {'search': search}
          : null,
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Volunteer.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load volunteers: ${response.statusCode}');
    }
  }
}
