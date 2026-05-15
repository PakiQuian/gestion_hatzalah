// Dart imports:
import 'dart:convert';
import 'dart:typed_data';

// Package imports:
import 'package:path/path.dart';
import 'package:sqflite/sqflite.dart';

// Project imports:
import 'package:mobile/data/models/emergency_model.dart';
import 'package:mobile/data/models/report_model.dart';
import 'pending_operation.dart';

class LocalDatabase {
  LocalDatabase._();
  static final LocalDatabase instance = LocalDatabase._();

  Database? _db;

  Future<Database> get _database async {
    _db ??= await _initDatabase();
    return _db!;
  }

  /// Call once at app startup to open the DB before any UI renders.
  Future<void> init() async {
    await _database;
  }

  Future<Database> _initDatabase() async {
    final dbPath = await getDatabasesPath();
    final path = join(dbPath, 'hatzalah_offline.db');

    return openDatabase(
      path,
      version: 1,
      onCreate: (db, version) async {
        await db.execute('''
          CREATE TABLE pending_operations (
            id               INTEGER PRIMARY KEY AUTOINCREMENT,
            payload          TEXT    NOT NULL,
            sig_bytes        BLOB,
            emergency_id     INTEGER NOT NULL,
            local_ref        TEXT    NOT NULL UNIQUE,
            created_at       INTEGER NOT NULL,
            retry_count      INTEGER NOT NULL DEFAULT 0,
            failed           INTEGER NOT NULL DEFAULT 0,
            server_report_id INTEGER
          )
        ''');

        await db.execute('''
          CREATE TABLE cached_emergencies (
            id         INTEGER PRIMARY KEY,
            data       TEXT    NOT NULL,
            updated_at INTEGER NOT NULL
          )
        ''');
      },
    );
  }

  // ── Pending operations ────────────────────────────────────────────────────

  /// Persist a report as a pending operation. Returns the generated local_ref.
  Future<String> savePendingReport({
    required Report report,
    required int emergencyId,
    Uint8List? sigBytes,
  }) async {
    final db = await _database;
    final localRef = _generateLocalRef();
    final op = PendingOperation(
      payload: jsonEncode(report.toJson()),
      sigBytes: sigBytes,
      emergencyId: emergencyId,
      localRef: localRef,
      createdAt: DateTime.now().millisecondsSinceEpoch,
    );
    await db.insert('pending_operations', op.toMap());
    return localRef;
  }

  /// Returns all pending (not failed, retry_count < 5), ordered oldest first.
  Future<List<PendingOperation>> getPendingOperations() async {
    final db = await _database;
    final rows = await db.query(
      'pending_operations',
      where: 'failed = 0 AND retry_count < 5',
      orderBy: 'created_at ASC',
    );
    return rows.map(PendingOperation.fromMap).toList();
  }

  /// Total count of non-failed pending operations.
  Future<int> getPendingCount() async {
    final db = await _database;
    final result = await db.rawQuery(
      'SELECT COUNT(*) as cnt FROM pending_operations WHERE failed = 0 AND retry_count < 5',
    );
    return result.first['cnt'] as int? ?? 0;
  }

  /// Count of permanently failed operations the user needs to know about.
  Future<int> getFailedCount() async {
    final db = await _database;
    final result = await db.rawQuery(
      'SELECT COUNT(*) as cnt FROM pending_operations WHERE failed = 1',
    );
    return result.first['cnt'] as int? ?? 0;
  }

  /// Called after createReport succeeds but before uploadSignature.
  Future<void> setServerReportId(int id, int serverReportId) async {
    final db = await _database;
    await db.update(
      'pending_operations',
      {'server_report_id': serverReportId},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  /// Remove a successfully synced operation.
  Future<void> markSynced(int id) async {
    final db = await _database;
    await db.delete(
      'pending_operations',
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  /// Increment retry counter. If it reaches 5, auto-mark as failed.
  Future<void> incrementRetry(int id) async {
    final db = await _database;
    await db.rawUpdate('''
      UPDATE pending_operations
      SET retry_count = retry_count + 1,
          failed = CASE WHEN retry_count + 1 >= 5 THEN 1 ELSE 0 END
      WHERE id = ?
    ''', [id]);
  }

  /// Delete all permanently-failed operations (or ones that exhausted retries).
  /// Called at startup to clear stale bad ops from previous sessions.
  Future<void> clearAllFailed() async {
    final db = await _database;
    await db.delete(
      'pending_operations',
      where: 'failed = 1 OR retry_count >= 5',
    );
  }

  /// Reset all failed operations back to pending so they can be retried.
  Future<void> resetAllFailed() async {
    final db = await _database;
    await db.rawUpdate(
      'UPDATE pending_operations SET failed = 0, retry_count = 0 WHERE failed = 1',
    );
  }

  /// Mark an operation as permanently failed (business error, not retryable).
  Future<void> markFailed(int id) async {
    final db = await _database;
    await db.update(
      'pending_operations',
      {'failed': 1},
      where: 'id = ?',
      whereArgs: [id],
    );
  }

  // ── Emergency cache ───────────────────────────────────────────────────────

  /// Replace cached emergencies with the latest WebSocket payload.
  Future<void> cacheEmergencies(List<Emergency> emergencies) async {
    final db = await _database;
    final now = DateTime.now().millisecondsSinceEpoch;

    await db.transaction((txn) async {
      await txn.delete('cached_emergencies');
      for (final e in emergencies) {
        await txn.insert('cached_emergencies', {
          'id': e.id,
          'data': jsonEncode(e.toJson()),
          'updated_at': now,
        });
      }
    });
  }

  /// Load cached emergencies from last WebSocket snapshot.
  Future<List<Emergency>> getCachedEmergencies() async {
    final db = await _database;
    final rows = await db.query(
      'cached_emergencies',
      orderBy: 'updated_at DESC',
    );
    return rows
        .map((row) => Emergency.fromJson(
              jsonDecode(row['data'] as String) as Map<String, dynamic>,
            ))
        .toList();
  }

  // ── Helpers ───────────────────────────────────────────────────────────────

  String _generateLocalRef() {
    final ts = DateTime.now().millisecondsSinceEpoch;
    final rand = (ts % 999983).toString().padLeft(6, '0');
    return 'local-$ts-$rand';
  }
}
