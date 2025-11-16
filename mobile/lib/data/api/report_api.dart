import 'dart:convert';
import 'package:flutter/cupertino.dart';
import 'package:http/http.dart' as http;
import '../models/report_model.dart';
import 'api_config.dart';

class ReportApi {
  /// Get all reports
  Future<List<Report>> getReports({String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/reports');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data.map((json) => Report.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load reports: ${response.statusCode}');
    }
  }

  /// Get report by ID
  Future<Report> getReportById(int id, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/reports/$id');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      return Report.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to load report: ${response.statusCode}');
    }
  }

  /// Get report by report number
  Future<Report> getReportByReportNumber(
    String reportNumber, {
    String? token,
  }) async {
    final url = Uri.parse(
      '${ApiConfig.baseUrl}/reports/report-number/$reportNumber',
    );
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      return Report.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to load report: ${response.statusCode}');
    }
  }

  /// Get report by emergency ID
  Future<Report> getReportByEmergencyId(
    int emergencyId, {
    String? token,
  }) async {
    final url = Uri.parse(
      '${ApiConfig.baseUrl}/reports/emergency/$emergencyId',
    );
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      return Report.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to load report: ${response.statusCode}');
    }
  }

  /// Create a new report
  Future<Report> createReport(
    Report report, {
    String? token,
    required int emergencyId,
  }) async {
    // Add emergencyId as query parameter (now mandatory)
    final url = Uri.parse(
      '${ApiConfig.baseUrl}/reports',
    ).replace(queryParameters: {'emergencyId': emergencyId.toString()});

    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.post(
      url,
      headers: headers,
      body: json.encode(report.toJson()),
    );

    debugPrint(response.body);
    debugPrint(response.statusCode.toString());

    if (response.statusCode == 200 || response.statusCode == 201) {
      try {
        final jsonResponse = json.decode(response.body);
        debugPrint('Decoded JSON: $jsonResponse');
        return Report.fromJson(jsonResponse);
      } catch (e, stackTrace) {
        debugPrint('Error parsing report response: $e');
        debugPrint('Stack trace: $stackTrace');
        debugPrint('Response body: ${response.body}');
        rethrow;
      }
    } else {
      throw Exception(
        'Failed to create report: ${response.statusCode} - ${response.body}',
      );
    }
  }

  /// Update an existing report
  Future<Report> updateReport(int id, Report report, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/reports/$id');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.put(
      url,
      headers: headers,
      body: json.encode(report.toJson()),
    );

    if (response.statusCode == 200) {
      return Report.fromJson(json.decode(response.body));
    } else {
      throw Exception('Failed to update report: ${response.statusCode}');
    }
  }

  /// Delete a report
  Future<void> deleteReport(int id, {String? token}) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/reports/$id');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.delete(url, headers: headers);

    if (response.statusCode != 200 && response.statusCode != 204) {
      throw Exception('Failed to delete report: ${response.statusCode}');
    }
  }
}
