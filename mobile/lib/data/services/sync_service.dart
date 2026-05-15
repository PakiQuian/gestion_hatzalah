// Dart imports:
import 'dart:convert';

// Flutter imports:
import 'package:flutter/foundation.dart';

// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import 'package:mobile/data/local/local_database.dart';
import 'package:mobile/data/local/pending_operation.dart';
import 'package:mobile/data/models/report_model.dart';
import 'package:mobile/data/services/connectivity_service.dart';
import 'package:mobile/data/services/report_service.dart';

class SyncService extends ChangeNotifier {
  final ReportService _reportService;
  final ConnectivityService _connectivityService;

  bool _isSyncing = false;
  int _pendingCount = 0;
  int _failedCount = 0;
  String? _lastSyncError;

  bool get isSyncing => _isSyncing;
  int get pendingCount => _pendingCount;
  int get failedCount => _failedCount;
  String? get lastSyncError => _lastSyncError;

  SyncService(this._reportService, this._connectivityService) {
    _connectivityService.addListener(_onConnectivityChange);
    _init();
  }

  Future<void> _init() async {
    // Clear permanently-failed ops from previous sessions (e.g., validation bugs).
    await LocalDatabase.instance.clearAllFailed();
    await _refreshCounts();
    // Trigger sync immediately — SyncService is lazily initialized so it misses
    // the initial ConnectivityService notification.
    if (_pendingCount > 0 && _connectivityService.isConnected) {
      syncPending();
    }
  }

  void _onConnectivityChange() {
    if (_connectivityService.isConnected && !_isSyncing) {
      syncPending();
    }
  }

  Future<void> _refreshCounts() async {
    _pendingCount = await LocalDatabase.instance.getPendingCount();
    _failedCount = await LocalDatabase.instance.getFailedCount();
    notifyListeners();
  }

  /// Process the entire pending queue. Safe to call multiple times (guarded by _isSyncing).
  Future<void> syncPending() async {
    if (_isSyncing) return;
    _isSyncing = true;
    _lastSyncError = null;
    notifyListeners();

    try {
      final ops = await LocalDatabase.instance.getPendingOperations();

      for (final op in ops) {
        final success = await _processOperation(op);
        if (!success) break; // network error — stop, retry on next connectivity event
      }
    } finally {
      _isSyncing = false;
      await _refreshCounts();
    }
  }

  /// Returns true if the operation was handled (success or permanent failure),
  /// false if it hit a transient network error and should stop the queue.
  Future<bool> _processOperation(PendingOperation op) async {
    try {
      int reportId;

      if (op.serverReportId == null) {
        final report = Report.fromJson(
          jsonDecode(op.payload) as Map<String, dynamic>,
        );
        final created = await _reportService.createReport(
          report,
          emergencyId: op.emergencyId,
        );
        if (created.id == null) {
          await LocalDatabase.instance.markFailed(op.id!);
          _lastSyncError = 'El servidor no devolvió id para el reporte ${op.localRef}';
          return true;
        }
        reportId = created.id!;
        await LocalDatabase.instance.setServerReportId(op.id!, reportId);
      } else {
        reportId = op.serverReportId!;
      }

      if (op.sigBytes != null && op.sigBytes!.isNotEmpty) {
        await _reportService.uploadReportSignature(reportId, op.sigBytes!);
      }

      await LocalDatabase.instance.markSynced(op.id!);
      return true;
    } on DioException catch (e) {
      if (_isRetryableError(e)) {
        await LocalDatabase.instance.incrementRetry(op.id!);
        return false;
      }
      // Business error (4xx only) — permanent failure
      await LocalDatabase.instance.markFailed(op.id!);
      _lastSyncError = _buildBusinessError(e, op);
      debugPrint('SyncService: permanent failure for op ${op.id}: ${e.response?.statusCode}');
      return true;
    } catch (e) {
      // Non-DioException = validation/serialization error — not retryable
      await LocalDatabase.instance.markFailed(op.id!);
      _lastSyncError = 'Reporte ${op.localRef}: error de validación ($e)';
      debugPrint('SyncService: permanent failure for op ${op.id}: $e');
      return true;
    }
  }

  bool _isRetryableError(DioException e) {
    if (e.type == DioExceptionType.connectionTimeout ||
        e.type == DioExceptionType.receiveTimeout ||
        e.type == DioExceptionType.sendTimeout ||
        e.type == DioExceptionType.connectionError) {
      return true;
    }
    // 5xx = server-side error, transient — retry
    final status = e.response?.statusCode;
    return status != null && status >= 500;
  }

  String _buildBusinessError(DioException e, PendingOperation op) {
    final status = e.response?.statusCode;
    if (status == 404) {
      return 'Reporte ${op.localRef}: la emergencia ya no existe en el servidor.';
    }
    if (status == 409) {
      // Duplicate — treat as synced
      LocalDatabase.instance.markSynced(op.id!);
      return '';
    }
    return 'Reporte ${op.localRef}: error del servidor ($status).';
  }

  @override
  void dispose() {
    _connectivityService.removeListener(_onConnectivityChange);
    super.dispose();
  }
}
