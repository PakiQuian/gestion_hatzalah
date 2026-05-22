// Dart imports:
import 'dart:typed_data';

// Flutter imports:
import 'package:flutter/cupertino.dart';

// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../api/report_api.dart';
import '../models/consumption_log_model.dart';
import '../models/report_model.dart';

class ReportService {
  final ReportApi _reportApi = ReportApi();

  Future<List<Report>> getMyPendingInsumosReports({String? token}) async {
    try {
      return await _reportApi.getMyPendingInsumosReports(token: token);
    } catch (e) {
      debugPrint('Error fetching pending insumos reports: $e');
      throw Exception('Error fetching pending insumos reports: $e');
    }
  }

  Future<void> completeReportInsumos(
    int reportId,
    List<Map<String, dynamic>> items, {
    String? token,
  }) async {
    try {
      await _reportApi.completeReportInsumos(reportId, items, token: token);
    } catch (e) {
      debugPrint('Error completing report insumos: $e');
      rethrow;
    }
  }

  /// Get all reports
  Future<List<Report>> getAllReports({String? token, String? startDate, String? endDate}) async {
    try {
      return await _reportApi.getReports(token: token, startDate: startDate, endDate: endDate);
    } catch (e) {
      debugPrint('Error fetching reports: $e');
      throw Exception('Error fetching reports: $e');
    }
  }

  /// Get reports for the authenticated user (from emergencies where their volunteer was assigned)
  Future<List<Report>> getMyReports({String? token, String? startDate, String? endDate}) async {
    try {
      return await _reportApi.getMyReports(token: token, startDate: startDate, endDate: endDate);
    } catch (e) {
      debugPrint('Error fetching my reports: $e');
      throw Exception('Error fetching my reports: $e');
    }
  }

  /// Get report by ID
  Future<Report> getReportById(int id, {String? token}) async {
    try {
      return await _reportApi.getReportById(id, token: token);
    } catch (e) {
      throw Exception('Error fetching report: $e');
    }
  }

  /// Get report by report number
  Future<Report> getReportByReportNumber(
    String reportNumber, {
    String? token,
  }) async {
    try {
      return await _reportApi.getReportByReportNumber(
        reportNumber,
        token: token,
      );
    } catch (e) {
      throw Exception('Error fetching report by number: $e');
    }
  }

  /// Get report by emergency ID
  Future<Report> getReportByEmergencyId(
    int emergencyId, {
    String? token,
  }) async {
    try {
      return await _reportApi.getReportByEmergencyId(emergencyId, token: token);
    } catch (e) {
      throw Exception('Error fetching report by emergency ID: $e');
    }
  }

  Future<void> uploadReportSignature(
    int reportId,
    Uint8List pngBytes, {
    String? token,
  }) async {
    try {
      await _reportApi.uploadReportSignature(reportId, pngBytes, token: token);
    } on DioException {
      rethrow;
    } catch (e) {
      debugPrint('Error uploading signature: $e');
      throw Exception('Error uploading signature: $e');
    }
  }

  /// Create a new report
  Future<Report> createReport(
    Report report, {
    String? token,
    required int emergencyId,
  }) async {
    final validationError = validateReportData(report);
    if (validationError != null) throw Exception(validationError);

    try {
      return await _reportApi.createReport(
        report,
        token: token,
        emergencyId: emergencyId,
      );
    } on DioException {
      rethrow; // SyncService needs the raw DioException to classify the error
    } catch (e) {
      debugPrint('Error creating report: $e');
      throw Exception('Error creating report: $e');
    }
  }

  /// Update an existing report
  Future<Report> updateReport(int id, Report report, {String? token}) async {
    try {
      // Validate report data before submission
      final validationError = validateReportData(report);
      if (validationError != null) {
        throw Exception(validationError);
      }

      return await _reportApi.updateReport(id, report, token: token);
    } catch (e) {
      throw Exception('Error updating report: $e');
    }
  }

  /// Fetch consumption logs for a report.
  Future<List<ConsumptionLog>> getConsumptionLogs(
    int reportId, {
    String? token,
  }) async {
    try {
      return await _reportApi.getConsumptionLogs(reportId, token: token);
    } catch (e) {
      debugPrint('Error fetching consumption logs: $e');
      throw Exception('Error fetching consumption logs: $e');
    }
  }

  /// Delete a report
  Future<void> deleteReport(int id, {String? token}) async {
    try {
      await _reportApi.deleteReport(id, token: token);
    } catch (e) {
      throw Exception('Error deleting report: $e');
    }
  }

  /// Validate report data before creation/update
  String? validateReportData(Report report) {
    // Check required fields
    if (report.generalImpression == null || report.generalImpression!.isEmpty) {
      return 'La impresión general es requerida';
    }
    if (report.mainComplaint == null || report.mainComplaint!.isEmpty) {
      return 'La queja principal es requerida';
    }

    return null;
  }

  /// Check if report is complete
  bool isReportComplete(Report report) {
    return report.generalImpression != null &&
        report.generalImpression!.isNotEmpty &&
        report.mainComplaint != null &&
        report.mainComplaint!.isNotEmpty &&
        (report.vitalSigns.isNotEmpty ||
            report.injuries.isNotEmpty ||
            report.treatments.isNotEmpty ||
            report.glasgowScales.isNotEmpty);
  }

  /// Get report completion percentage (0-100)
  int getReportCompletionPercentage(Report report) {
    int completedSteps = 0;
    int totalSteps = 10;

    // Step 1: General Info
    if (report.generalImpression?.isNotEmpty ?? false) completedSteps++;

    // Step 2: Patient History
    if (report.allergies?.isNotEmpty ?? false) completedSteps++;

    // Step 3: Vital Signs
    if (report.vitalSigns.isNotEmpty) completedSteps++;

    // Step 4: Injuries
    if (report.injuries.isNotEmpty) completedSteps++;

    // Step 5: Treatments
    if (report.treatments.isNotEmpty) completedSteps++;

    // Step 6: Glasgow
    if (report.glasgowScales.isNotEmpty) completedSteps++;

    // Step 7: APGAR (optional, so counts as complete if empty)
    completedSteps++;

    // Step 8: Transfer Info
    if (report.transferMade != null) completedSteps++;

    // Step 9: Refusal of Care (optional)
    completedSteps++;

    // Step 10: General Observations
    if (report.generalObservations?.isNotEmpty ?? false) completedSteps++;

    return ((completedSteps / totalSteps) * 100).round();
  }
}
