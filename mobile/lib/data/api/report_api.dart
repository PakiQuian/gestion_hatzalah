// Dart imports:
import 'dart:typed_data';

// Flutter imports:
import 'package:flutter/cupertino.dart';

// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/consumption_log_model.dart';
import '../models/report_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class ReportApi {
  Future<List<Report>> getMyPendingInsumosReports({String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.get(
      '/reports/my/pending-insumos',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Report.fromJson(json)).toList();
    }
    throw Exception(
      'Failed to load pending insumos reports: ${response.statusCode}',
    );
  }

  Future<void> completeReportInsumos(
    int reportId,
    List<Map<String, dynamic>> items, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    try {
      await dio.post(
        '/reports/$reportId/complete-insumos',
        data: {'items': items},
        options: Options(headers: headers),
      );
    } on DioException catch (e) {
      final serverMsg = (e.response?.data is Map)
          ? e.response!.data['error'] as String?
          : null;
      throw Exception(serverMsg ?? 'Error ${e.response?.statusCode ?? "de red"}');
    }
  }

  /// Get all reports
  Future<List<Report>> getReports({
    String? token,
    String? startDate,
    String? endDate,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final queryParams = <String, dynamic>{};
    if (startDate != null) queryParams['startDate'] = startDate;
    if (endDate != null) queryParams['endDate'] = endDate;
    final response = await dio.get(
      '/reports',
      queryParameters: queryParams,
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Report.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load reports: ${response.statusCode}');
    }
  }

  /// Get reports for the authenticated user (from emergencies where their volunteer was assigned)
  Future<List<Report>> getMyReports({
    String? token,
    String? startDate,
    String? endDate,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final queryParams = <String, dynamic>{};
    if (startDate != null) queryParams['startDate'] = startDate;
    if (endDate != null) queryParams['endDate'] = endDate;
    final response = await dio.get(
      '/reports/my',
      queryParameters: queryParams,
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Report.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load my reports: ${response.statusCode}');
    }
  }

  /// Get report by ID
  Future<Report> getReportById(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.get(
      '/reports/$id',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return Report.fromJson(response.data);
    } else {
      throw Exception('Failed to load report: ${response.statusCode}');
    }
  }

  /// Get report by report number
  Future<Report> getReportByReportNumber(
    String reportNumber, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/reports/report-number/$reportNumber',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return Report.fromJson(response.data);
    } else {
      throw Exception('Failed to load report: ${response.statusCode}');
    }
  }

  /// Get report by emergency ID
  Future<Report> getReportByEmergencyId(
    int emergencyId, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/reports/emergency/$emergencyId',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return Report.fromJson(response.data);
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
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.post(
      '/reports',
      queryParameters: {'emergencyId': emergencyId.toString()},
      data: report.toJson(),
      options: Options(headers: headers),
    );

    debugPrint(response.data?.toString());
    debugPrint(response.statusCode.toString());

    if (response.statusCode == 200 || response.statusCode == 201) {
      try {
        final jsonResponse = response.data;
        debugPrint('Decoded JSON: $jsonResponse');
        return Report.fromJson(jsonResponse);
      } catch (e, stackTrace) {
        debugPrint('Error parsing report response: $e');
        debugPrint('Stack trace: $stackTrace');
        debugPrint('Response body: ${response.data}');
        rethrow;
      }
    } else {
      throw Exception(
        'Failed to create report: ${response.statusCode} - ${response.data}',
      );
    }
  }

  /// Update an existing report
  Future<Report> updateReport(int id, Report report, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.put(
      '/reports/$id',
      data: report.toJson(),
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return Report.fromJson(response.data);
    } else {
      throw Exception('Failed to update report: ${response.statusCode}');
    }
  }

  /// Upload patient/family signature image (PNG) for an existing report.
  Future<void> uploadReportSignature(
    int reportId,
    Uint8List pngBytes, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    headers.remove('Content-Type');

    final formData = FormData.fromMap({
      'signature': MultipartFile.fromBytes(
        pngBytes,
        filename: 'signature.png',
      ),
    });

    final response = await dio.post<Map<String, dynamic>>(
      '/reports/$reportId/signature',
      data: formData,
      options: Options(headers: headers),
    );

    if (response.statusCode != 200) {
      throw Exception(
        'Failed to upload signature: ${response.statusCode} - ${response.data}',
      );
    }
  }

  /// Fetch signature image bytes (404 if none).
  Future<Uint8List?> getReportSignatureBytes(int reportId, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    try {
      final response = await dio.get(
        '/reports/$reportId/signature',
        options: Options(
          headers: headers,
          responseType: ResponseType.bytes,
        ),
      );
      if (response.statusCode == 200 && response.data != null) {
        final data = response.data;
        if (data is Uint8List) {
          return data;
        }
        if (data is List<int>) {
          return Uint8List.fromList(data);
        }
      }
    } on DioException catch (e) {
      if (e.response?.statusCode == 404) {
        return null;
      }
      rethrow;
    }
    return null;
  }

  /// Fetch consumption logs for a report.
  Future<List<ConsumptionLog>> getConsumptionLogs(
    int reportId, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers =
        token != null ? ApiConfig.getAuthHeaders(token) : ApiConfig.headers;
    final response = await dio.get(
      '/reports/$reportId/consumption-logs',
      options: Options(headers: headers),
    );
    if (response.statusCode == 200) {
      final data = response.data as List<dynamic>;
      return data
          .whereType<Map<String, dynamic>>()
          .map(ConsumptionLog.fromJson)
          .toList();
    }
    throw Exception('Failed to load consumption logs: ${response.statusCode}');
  }

  /// Delete a report
  Future<void> deleteReport(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.delete(
      '/reports/$id',
      options: Options(headers: headers),
    );

    if (response.statusCode != 200 && response.statusCode != 204) {
      throw Exception('Failed to delete report: ${response.statusCode}');
    }
  }
}
