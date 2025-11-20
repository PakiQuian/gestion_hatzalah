// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/emergency_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class EmergencyApi {
  /// Get all emergencies
  Future<List<Emergency>> getEmergencies({String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.get(
      '/emergencies',
      options: Options(headers: headers),
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Emergency.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load emergencies: ${response.statusCode}');
    }
  }

  /// Get emergency by ID
  Future<Emergency> getEmergencyById(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.get(
      '/emergencies/$id',
      options: Options(headers: headers),
    );
    if (response.statusCode == 200) {
      return Emergency.fromJson(response.data);
    } else {
      throw Exception('Failed to load emergency: ${response.statusCode}');
    }
  }

  /// Get emergencies by report FK
  Future<List<Emergency>> getEmergenciesByReportFK(
    int reportFK, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.get(
      '/emergencies/report/$reportFK',
      options: Options(headers: headers),
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Emergency.fromJson(json)).toList();
    } else {
      throw Exception(
        'Failed to load emergencies by report: ${response.statusCode}',
      );
    }
  }

  /// Get emergencies by patient DNI
  Future<List<Emergency>> getEmergenciesByPatientDNI(
    String dni, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.get(
      '/emergencies/patient/$dni',
      options: Options(headers: headers),
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Emergency.fromJson(json)).toList();
    } else {
      throw Exception(
        'Failed to load emergencies by patient DNI: ${response.statusCode}',
      );
    }
  }

  /// Get emergencies by date range
  Future<List<Emergency>> getEmergenciesByDateRange(
    DateTime startDate,
    DateTime endDate, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final url = '/emergencies/date-range';
    final response = await dio.get(
      url,
      queryParameters: {
        'start': startDate.toIso8601String(),
        'end': endDate.toIso8601String(),
      },
      options: Options(headers: headers),
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Emergency.fromJson(json)).toList();
    } else {
      throw Exception(
        'Failed to load emergencies by date range: ${response.statusCode}',
      );
    }
  }

  /// Create a new emergency
  Future<Emergency> createEmergency(
    Emergency emergency, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.post(
      '/emergencies',
      data: emergency.toCreateJson(),
      options: Options(headers: headers),
    );
    if (response.statusCode == 200 || response.statusCode == 201) {
      return Emergency.fromJson(response.data);
    } else {
      throw Exception('Failed to create emergency: ${response.statusCode}');
    }
  }

  /// Update an existing emergency
  Future<Emergency> updateEmergency(
    int id,
    Emergency emergency, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.put(
      '/emergencies/$id',
      data: emergency.toJson(),
      options: Options(headers: headers),
    );
    if (response.statusCode == 200) {
      return Emergency.fromJson(response.data);
    } else {
      throw Exception('Failed to update emergency: ${response.statusCode}');
    }
  }

  /// Delete an emergency
  Future<void> deleteEmergency(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.delete(
      '/emergencies/$id',
      options: Options(headers: headers),
    );
    if (response.statusCode != 200 && response.statusCode != 204) {
      throw Exception('Failed to delete emergency: ${response.statusCode}');
    }
  }
}
