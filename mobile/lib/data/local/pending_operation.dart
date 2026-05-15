// Dart imports:
import 'dart:typed_data';

class PendingOperation {
  final int? id;
  final String payload;
  final Uint8List? sigBytes;
  final int emergencyId;
  final String localRef;
  final int createdAt;
  final int retryCount;
  final int failed;
  final int? serverReportId;

  const PendingOperation({
    this.id,
    required this.payload,
    this.sigBytes,
    required this.emergencyId,
    required this.localRef,
    required this.createdAt,
    this.retryCount = 0,
    this.failed = 0,
    this.serverReportId,
  });

  factory PendingOperation.fromMap(Map<String, dynamic> map) {
    return PendingOperation(
      id: map['id'] as int?,
      payload: map['payload'] as String,
      sigBytes: map['sig_bytes'] != null
          ? Uint8List.fromList(map['sig_bytes'] as List<int>)
          : null,
      emergencyId: map['emergency_id'] as int,
      localRef: map['local_ref'] as String,
      createdAt: map['created_at'] as int,
      retryCount: map['retry_count'] as int? ?? 0,
      failed: map['failed'] as int? ?? 0,
      serverReportId: map['server_report_id'] as int?,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      if (id != null) 'id': id,
      'payload': payload,
      'sig_bytes': sigBytes,
      'emergency_id': emergencyId,
      'local_ref': localRef,
      'created_at': createdAt,
      'retry_count': retryCount,
      'failed': failed,
      'server_report_id': serverReportId,
    };
  }
}
