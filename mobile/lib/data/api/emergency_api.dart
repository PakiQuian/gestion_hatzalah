import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/emergency_model.dart';
import 'api_config.dart';

class EmergencyApi {
  /// Get all emergencies
  Future<List<Emergency>> getEmergencies({String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/emergencies');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => Emergency.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load emergencies: ${response.statusCode}');
    }
  }

  /// Get emergency by ID
  Future<Emergency> getEmergencyById(int id, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/emergencies/$id');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      return Emergency.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to load emergency: ${response.statusCode}');
    }
  }

  /// Get emergencies by report FK
  Future<List<Emergency>> getEmergenciesByReportFK(int reportFK, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/emergencies/report/$reportFK');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => Emergency.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load emergencies by report: ${response.statusCode}');
    }
  }

  /// Get emergencies by patient DNI
  Future<List<Emergency>> getEmergenciesByPatientDNI(String dni, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/emergencies/patient/$dni');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => Emergency.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load emergencies by patient DNI: ${response.statusCode}');
    }
  }

  /// Get emergencies by date range
  Future<List<Emergency>> getEmergenciesByDateRange(
    DateTime startDate,
    DateTime endDate, {
    String? token,
  }) async {
    final url = Uri.parse(
      '${ApiConfig.baseUrl}/emergencies/date-range?start=${startDate.toIso8601String()}&end=${endDate.toIso8601String()}'
    );
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => Emergency.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load emergencies by date range: ${response.statusCode}');
    }
  }

  /// Create a new emergency
  Future<Emergency> createEmergency(Emergency emergency, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/emergencies');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.post(
      url,
      headers: headers,
      body: json.encode(emergency.toCreateJson()),
    );

    if (response.statusCode == 200 || response.statusCode == 201) {
      return Emergency.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to create emergency: ${response.statusCode}');
    }
  }

  /// Update an existing emergency
  Future<Emergency> updateEmergency(int id, Emergency emergency, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/emergencies/$id');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.put(
      url,
      headers: headers,
      body: json.encode(emergency.toJson()),
    );

    if (response.statusCode == 200) {
      return Emergency.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to update emergency: ${response.statusCode}');
    }
  }

  /// Delete an emergency
  Future<void> deleteEmergency(int id, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/emergencies/$id');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.delete(url, headers: headers);

    if (response.statusCode != 200 && response.statusCode != 204) {
      throw Exception('Failed to delete emergency: ${response.statusCode}');
    }
  }
}

