// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import 'package:mobile/data/models/report/apgar_model.dart';
import 'package:mobile/data/models/report/glasgow_model.dart';
import 'package:mobile/data/models/report/injury_model.dart';
import 'package:mobile/data/models/report/treatment_model.dart';
import 'package:mobile/data/models/report/vital_sign_model.dart';

class Report {
  int? id;
  String? reportNumber;
  int? emergencyFK;
  int? reporterVolunteerFK;

  // Paso 1: Información General
  String? generalImpression;
  String? mainComplaint;

  // Paso 2: Historia del Paciente
  String? allergies;
  String? pastHistory;
  String? currentMedications;
  String? lastIntake;
  String? priorEvents;

  // Paso 3: Signos Vitales
  List<VitalSign> vitalSigns = [];

  // Paso 4: Lesiones
  List<Injury> injuries = [];

  // Paso 5: Tratamientos Aplicados
  List<Treatment> treatments = [];

  // Paso 6: Escala de Glasgow
  List<Glasgow> glasgowScales = [];

  // Paso 7: APGAR (si aplica)
  List<Apgar> apgarScores = [];

  // Paso 8: Información de Transferencia
  bool? transferMade;
  String? transferDestination;
  String? ambulancePresent;

  // Paso 9: Rechazo de Atención
  bool? refusalOfCare;

  // Paso 10: Observaciones Generales
  String? generalObservations;

  /// Set when the API stored a signature file for this report (filename on server).
  String? signatureImagePath;
  DateTime? deletedAt;
  String? insumosCompletionStatus;
  DateTime? insumosCompletedAt;

  // Constructor
  Report();

  // Factory constructor for JSON deserialization
  factory Report.fromJson(Map<String, dynamic> json) {
    final report = Report();

    try {
      report.id = json['id'] as int?;
      report.reportNumber = json['reportNumber'] as String?;
      report.emergencyFK = json['emergencyFK'] as int? ?? json['emergency_fk'] as int?;
      report.reporterVolunteerFK =
          json['reporterVolunteerFK'] as int? ?? json['reporter_volunteer_fk'] as int?;
      final deletedAtRaw = json['deletedAt'] ?? json['deleted_at'];
      if (deletedAtRaw is String && deletedAtRaw.isNotEmpty) {
        report.deletedAt = DateTime.tryParse(deletedAtRaw);
      }
      report.generalImpression = json['generalImpression'] as String?;
      report.mainComplaint = json['mainComplaint'] as String?;
      report.allergies = json['allergies'] as String?;
      report.pastHistory = json['pastHistory'] as String?;
      report.currentMedications = json['currentMedications'] as String?;
      report.lastIntake = json['lastIntake'] as String?;
      report.priorEvents = json['priorEvents'] as String?;

      // Handle transferMade - can be string or bool from API
      final transferMadeValue = json['transferMade'];
      if (transferMadeValue is bool) {
        report.transferMade = transferMadeValue;
      } else if (transferMadeValue is String) {
        report.transferMade =
            transferMadeValue == '1' ||
            transferMadeValue.toLowerCase() == 'true';
      } else {
        report.transferMade = null;
      }

      report.transferDestination = json['transferDestination'] as String?;
      report.ambulancePresent = json['ambulancePresent'] as String?;

      // Handle refusalOfCare - can be string or bool from API
      final refusalValue = json['refusalOfCare'];
      if (refusalValue is bool) {
        report.refusalOfCare = refusalValue;
      } else if (refusalValue is String) {
        report.refusalOfCare =
            refusalValue == '1' || refusalValue.toLowerCase() == 'true';
      } else {
        report.refusalOfCare = null;
      }

      report.generalObservations = json['generalObservations'] as String?;
      report.signatureImagePath = json['signatureImagePath'] as String?;
      report.insumosCompletionStatus =
          json['insumosCompletionStatus'] as String? ??
          json['insumos_completion_status'] as String?;
      final insumosCompletedAtRaw =
          json['insumosCompletedAt'] ?? json['insumos_completed_at'];
      if (insumosCompletedAtRaw is String && insumosCompletedAtRaw.isNotEmpty) {
        report.insumosCompletedAt = DateTime.tryParse(insumosCompletedAtRaw);
      }

      // Parse nested arrays with error handling
      if (json['vitalSigns'] != null && json['vitalSigns'] is List) {
        try {
          report.vitalSigns = (json['vitalSigns'] as List)
              .map((v) => VitalSign.fromJson(v as Map<String, dynamic>))
              .toList();
        } catch (e) {
          debugPrint('Error parsing vitalSigns: $e');
          report.vitalSigns = [];
        }
      }

      if (json['injuries'] != null && json['injuries'] is List) {
        try {
          report.injuries = (json['injuries'] as List)
              .map((i) => Injury.fromJson(i as Map<String, dynamic>))
              .toList();
        } catch (e) {
          debugPrint('Error parsing injuries: $e');
          report.injuries = [];
        }
      }

      if (json['treatments'] != null && json['treatments'] is List) {
        try {
          report.treatments = (json['treatments'] as List)
              .map((t) => Treatment.fromJson(t as Map<String, dynamic>))
              .toList();
        } catch (e) {
          debugPrint('Error parsing treatments: $e');
          report.treatments = [];
        }
      }

      // Also check for appliedTreatments (backend sends this)
      if (json['appliedTreatments'] != null &&
          json['appliedTreatments'] is List) {
        try {
          report.treatments = (json['appliedTreatments'] as List)
              .map((t) => Treatment.fromJson(t as Map<String, dynamic>))
              .toList();
        } catch (e) {
          debugPrint('Error parsing appliedTreatments: $e');
        }
      }

      // Check for both glasgowScales and glasgowComaScales
      if (json['glasgowScales'] != null && json['glasgowScales'] is List) {
        try {
          report.glasgowScales = (json['glasgowScales'] as List)
              .map((g) => Glasgow.fromJson(g as Map<String, dynamic>))
              .toList();
        } catch (e) {
          debugPrint('Error parsing glasgowScales: $e');
          report.glasgowScales = [];
        }
      }

      // Also check for glasgowComaScales (backend sends this)
      if (json['glasgowComaScales'] != null &&
          json['glasgowComaScales'] is List) {
        try {
          report.glasgowScales = (json['glasgowComaScales'] as List)
              .map((g) => Glasgow.fromJson(g as Map<String, dynamic>))
              .toList();
        } catch (e) {
          debugPrint('Error parsing glasgowComaScales: $e');
        }
      }

      if (json['apgarScores'] != null && json['apgarScores'] is List) {
        try {
          report.apgarScores = (json['apgarScores'] as List)
              .map((a) => Apgar.fromJson(a as Map<String, dynamic>))
              .toList();
        } catch (e) {
          debugPrint('Error parsing apgarScores: $e');
          report.apgarScores = [];
        }
      }
    } catch (e) {
      debugPrint('Error in Report.fromJson: $e');
      debugPrint('JSON data: $json');
      rethrow;
    }

    return report;
  }

  Map<String, dynamic> toJson() {
    return {
      if (id != null) 'id': id,
      if (reportNumber != null) 'reportNumber': reportNumber,
      'generalImpression': generalImpression ?? '',
      'mainComplaint': mainComplaint ?? '',
      'allergies': allergies ?? '',
      'pastHistory': pastHistory ?? '',
      'currentMedications': currentMedications ?? '',
      'lastIntake': lastIntake ?? '',
      'priorEvents': priorEvents ?? '',
      'transferMade': (transferMade ?? false) ? '1' : '0',
      'transferDestination': transferDestination ?? '',
      'ambulancePresent': ambulancePresent ?? '',
      'refusalOfCare': (refusalOfCare ?? false) ? '1' : '0',
      'generalObservations': generalObservations ?? '',
      if (vitalSigns.isNotEmpty)
        'vitalSigns': vitalSigns.map((v) => v.toJson()).toList(),
      if (injuries.isNotEmpty)
        'injuries': injuries.map((i) => i.toJson()).toList(),
      if (treatments.isNotEmpty)
        'appliedTreatments': treatments.map((t) => t.toJson()).toList(),
      if (glasgowScales.isNotEmpty)
        'glasgowComaScales': glasgowScales.map((g) => g.toJson()).toList(),
      if (apgarScores.isNotEmpty)
        'apgarScores': apgarScores.map((a) => a.toJson()).toList(),
      if (insumosCompletionStatus != null)
        'insumosCompletionStatus': insumosCompletionStatus,
    };
  }
}
