// Flutter imports:
import 'package:flutter/material.dart';

// Project imports:
import '../data/models/emergency_model.dart';
import '../data/models/report_model.dart';
import '../data/models/volunteer_model.dart';
import '../data/services/auth_service.dart';
import '../data/services/emergency_service.dart';
import '../data/services/report_service.dart';

class ReportsProvider with ChangeNotifier {
  final ReportService _reportService;
  final EmergencyService _emergencyService;
  final AuthService _authService;

  List<Report> _allReports = [];
  List<Report> _filteredReports = [];
  List<Report> _pendingInsumosReports = [];
  Map<int, Emergency> _emergenciesMap = {};
  bool _isLoading = false;
  String? _error;
  DateTime? _startDate;
  DateTime? _endDate;
  Volunteer? _currentVolunteer;

  ReportsProvider(
    this._reportService,
    this._emergencyService,
    this._authService,
  );

  List<Report> get reports => _filteredReports;
  bool get isLoading => _isLoading;
  String? get error => _error;
  DateTime? get startDate => _startDate;
  DateTime? get endDate => _endDate;
  Volunteer? get currentVolunteer => _currentVolunteer;
  List<Report> get pendingInsumosReports => _pendingInsumosReports;
  int get pendingInsumosCount => _pendingInsumosReports.length;
  Emergency? getEmergencyForReport(int? reportId) {
    if (reportId == null) return null;
    // Find the report first
    try {
      final report = _allReports.firstWhere((r) => r.id == reportId);
      if (report.emergencyFK != null) {
        return _emergenciesMap[report.emergencyFK];
      }
      return null;
    } catch (e) {
      return null;
    }
  }


  /// Fetch reports from emergencies where the volunteer was assigned
  Future<void> fetchReports({DateTime? startDate, DateTime? endDate, bool forceRefresh = false}) async {
    if (_isLoading && !forceRefresh) return;

    _isLoading = true;
    _error = null;
    _startDate = startDate;
    _endDate = endDate;
    notifyListeners();

    try {
      // Get reports for the authenticated user (filtered by backend based on JWT token)
      final token = await _authService.getAccessToken();
      final startDateStr = startDate != null ? startDate.toIso8601String().split('T')[0] : null;
      final endDateStr = endDate != null ? endDate.toIso8601String().split('T')[0] : null;
      
      final reports = await _reportService.getMyReports(
        token: token,
        startDate: startDateStr,
        endDate: endDateStr,
      );

      // Build emergencies map from reports' emergencyFK
      _emergenciesMap = {};
      
      // Extract unique emergency IDs from reports
      final emergencyIds = reports
          .where((r) => r.emergencyFK != null && r.emergencyFK != 0)
          .map((r) => r.emergencyFK!)
          .toSet()
          .toList();

      // Fetch emergencies for these IDs
      if (emergencyIds.isNotEmpty) {
        try {
          final allEmergencies = await _emergencyService.getAllEmergencies(token: token);
          // Map emergencies by their ID
          for (final emergency in allEmergencies) {
            if (emergencyIds.contains(emergency.id)) {
              _emergenciesMap[emergency.id] = emergency;
            }
          }
        } catch (e) {
          debugPrint('Error fetching emergencies: $e');
        }
      }

      _allReports = reports;
      _filteredReports = reports;

      _error = null;
    } catch (e) {
      _error = 'Error al cargar los reportes: ${e.toString()}';
      _allReports = [];
      _filteredReports = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Refresh reports
  Future<void> refresh() async {
    await fetchReports(startDate: _startDate, endDate: _endDate, forceRefresh: true);
  }

  /// Silently refreshes pending insumos count without affecting isLoading.
  Future<void> fetchPendingCount() async {
    try {
      final token = await _authService.getAccessToken();
      _pendingInsumosReports = await _reportService.getMyPendingInsumosReports(
        token: token,
      );
      notifyListeners();
    } catch (_) {
      // best-effort — don't surface badge errors
    }
  }

  Future<void> fetchPendingInsumosReports({bool forceRefresh = false}) async {
    if (_isLoading && !forceRefresh) return;
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final token = await _authService.getAccessToken();
      _pendingInsumosReports = await _reportService.getMyPendingInsumosReports(
        token: token,
      );
    } catch (e) {
      _error = 'Error al cargar pendientes de insumos: ${e.toString()}';
      _pendingInsumosReports = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> completeReportInsumos(
    int reportId,
    List<Map<String, dynamic>> items,
  ) async {
    final token = await _authService.getAccessToken();
    await _reportService.completeReportInsumos(reportId, items, token: token);
    _pendingInsumosReports.removeWhere((r) => r.id == reportId);
    notifyListeners();
  }
}

