// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:signature/signature.dart';

// Project imports:
import 'package:mobile/data/local/local_database.dart';
import 'package:mobile/data/models/report/apgar_model.dart';
import 'package:mobile/data/models/report/glasgow_model.dart';
import 'package:mobile/data/models/report/injury_model.dart';
import 'package:mobile/data/models/report/treatment_model.dart';
import 'package:mobile/data/models/report/vital_sign_model.dart';
import 'package:mobile/data/models/report_model.dart';
import 'package:mobile/data/services/connectivity_service.dart';
import 'package:mobile/data/services/sync_service.dart';

enum SubmitResult { sentOnline, savedOffline, failed }

class ReportProvider extends ChangeNotifier {
  final ConnectivityService _connectivityService;
  final SyncService _syncService;

  ReportProvider({
    required ConnectivityService connectivityService,
    required SyncService syncService,
  })  : _connectivityService = connectivityService,
        _syncService = syncService {
    signatureController = SignatureController(
      penStrokeWidth: 3,
      penColor: Colors.deepPurple,
      exportBackgroundColor: Colors.white,
    );
  }

  Report _reportData = Report();
  int _currentStep = 0;
  int? _emergencyId;
  String? _lastSubmitError;

  late final SignatureController signatureController;

  Report get reportData => _reportData;
  int get currentStep => _currentStep;
  int get totalSteps => 11;
  String? get lastSubmitError => _lastSubmitError;

  void clearSignatureCanvas() {
    signatureController.clear();
    notifyListeners();
  }

  @override
  void dispose() {
    signatureController.dispose();
    super.dispose();
  }

  void setEmergencyId(int emergencyId) {
    _emergencyId = emergencyId;
  }

  void setCurrentStep(int step) {
    _currentStep = step;
    notifyListeners();
  }

  void nextStep() {
    if (_currentStep < totalSteps - 1) {
      _currentStep++;
      notifyListeners();
    }
  }

  void previousStep() {
    if (_currentStep > 0) {
      _currentStep--;
      notifyListeners();
    }
  }

  void updateGeneralInfo({String? impression, String? complaint}) {
    if (impression != null) _reportData.generalImpression = impression;
    if (complaint != null) _reportData.mainComplaint = complaint;
    notifyListeners();
  }

  void updatePatientHistory({
    String? allergies,
    String? pastHistory,
    String? currentMedications,
    String? lastIntake,
    String? priorEvents,
  }) {
    if (allergies != null) _reportData.allergies = allergies;
    if (pastHistory != null) _reportData.pastHistory = pastHistory;
    if (currentMedications != null) {
      _reportData.currentMedications = currentMedications;
    }
    if (lastIntake != null) _reportData.lastIntake = lastIntake;
    if (priorEvents != null) _reportData.priorEvents = priorEvents;
    notifyListeners();
  }

  void addVitalSign(VitalSign vitalSign) {
    _reportData.vitalSigns.add(vitalSign);
    notifyListeners();
  }

  void updateVitalSign(int index, VitalSign vitalSign) {
    if (index < 0 || index >= _reportData.vitalSigns.length) return;
    _reportData.vitalSigns[index] = vitalSign;
    notifyListeners();
  }

  void removeVitalSign(int index) {
    if (index < 0 || index >= _reportData.vitalSigns.length) return;
    _reportData.vitalSigns.removeAt(index);
    notifyListeners();
  }

  void addInjury(Injury injury) {
    _reportData.injuries.add(injury);
    notifyListeners();
  }

  void updateInjury(int index, Injury injury) {
    if (index < 0 || index >= _reportData.injuries.length) return;
    _reportData.injuries[index] = injury;
    notifyListeners();
  }

  void removeInjury(int index) {
    if (index < 0 || index >= _reportData.injuries.length) return;
    _reportData.injuries.removeAt(index);
    notifyListeners();
  }

  void addTreatment(Treatment treatment) {
    _reportData.treatments.add(treatment);
    notifyListeners();
  }

  void updateTreatment(int index, Treatment treatment) {
    if (index < 0 || index >= _reportData.treatments.length) return;
    _reportData.treatments[index] = treatment;
    notifyListeners();
  }

  void removeTreatment(int index) {
    if (index < 0 || index >= _reportData.treatments.length) return;
    _reportData.treatments.removeAt(index);
    notifyListeners();
  }

  void addGlasgowScale(Glasgow glasgow) {
    _reportData.glasgowScales.add(glasgow);
    notifyListeners();
  }

  void updateGlasgowScale(int index, Glasgow glasgow) {
    if (index < 0 || index >= _reportData.glasgowScales.length) return;
    _reportData.glasgowScales[index] = glasgow;
    notifyListeners();
  }

  void removeGlasgowScale(int index) {
    if (index < 0 || index >= _reportData.glasgowScales.length) return;
    _reportData.glasgowScales.removeAt(index);
    notifyListeners();
  }

  void addApgarScore(Apgar apgar) {
    _reportData.apgarScores.add(apgar);
    notifyListeners();
  }

  void updateApgarScore(int index, Apgar apgar) {
    if (index < 0 || index >= _reportData.apgarScores.length) return;
    _reportData.apgarScores[index] = apgar;
    notifyListeners();
  }

  void removeApgarScore(int index) {
    if (index < 0 || index >= _reportData.apgarScores.length) return;
    _reportData.apgarScores.removeAt(index);
    notifyListeners();
  }

  void updateTransferInfo({
    bool? transferMade,
    String? transferDestination,
    String? ambulancePresent,
  }) {
    if (transferMade != null) _reportData.transferMade = transferMade;
    if (transferDestination != null) {
      _reportData.transferDestination = transferDestination;
    }
    if (ambulancePresent != null) {
      _reportData.ambulancePresent = ambulancePresent;
    }
    notifyListeners();
  }

  void updateRefusalOfCare(bool refusal) {
    _reportData.refusalOfCare = refusal;
    notifyListeners();
  }

  void updateGeneralObservations(String observations) {
    _reportData.generalObservations = observations;
    notifyListeners();
  }

  void resetReport() {
    _reportData = Report();
    _currentStep = 0;
    signatureController.clear();
    notifyListeners();
  }

  Future<SubmitResult> submitReport() async {
    try {
      if (_emergencyId == null) {
        throw Exception('Emergency ID requerido');
      }
      if (signatureController.isEmpty) {
        throw Exception('La firma del paciente o familiar es obligatoria');
      }

      if (_reportData.reportNumber == null ||
          _reportData.reportNumber!.isEmpty) {
        _reportData.reportNumber = _generateReportNumber();
      }

      final validationError = validateReportData(_reportData);
      if (validationError != null) throw Exception(validationError);

      final sigBytes = await signatureController.toPngBytes();

      // Save locally first — always, before any network attempt
      await LocalDatabase.instance.savePendingReport(
        report: _reportData,
        emergencyId: _emergencyId!,
        sigBytes: sigBytes,
      );

      resetReport();

      if (_connectivityService.isConnected) {
        await _syncService.syncPending();
        // If sync ran successfully the pending count dropped to 0
        return SubmitResult.sentOnline;
      }

      return SubmitResult.savedOffline;
    } catch (e) {
      _lastSubmitError = e.toString().replaceFirst('Exception: ', '');
      debugPrint('Error submitting report: $e');
      return SubmitResult.failed;
    }
  }

  String? validateReportData(Report report) {
    if (report.generalImpression == null ||
        report.generalImpression!.isEmpty) {
      return 'La impresión general es requerida';
    }
    if (report.mainComplaint == null || report.mainComplaint!.isEmpty) {
      return 'La queja principal es requerida';
    }
    return null;
  }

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

  int getReportCompletionPercentage(Report report) {
    int completedSteps = 0;
    const int totalSteps = 10;

    if (report.generalImpression?.isNotEmpty ?? false) completedSteps++;
    if (report.allergies?.isNotEmpty ?? false) completedSteps++;
    if (report.vitalSigns.isNotEmpty) completedSteps++;
    if (report.injuries.isNotEmpty) completedSteps++;
    if (report.treatments.isNotEmpty) completedSteps++;
    if (report.glasgowScales.isNotEmpty) completedSteps++;
    completedSteps++; // APGAR optional
    if (report.transferMade != null) completedSteps++;
    completedSteps++; // Refusal optional
    if (report.generalObservations?.isNotEmpty ?? false) completedSteps++;

    return ((completedSteps / totalSteps) * 100).round();
  }

  String _generateReportNumber() {
    final now = DateTime.now();
    final timestamp = now.millisecondsSinceEpoch;
    return 'RPT-${now.year}${now.month.toString().padLeft(2, '0')}${now.day.toString().padLeft(2, '0')}-$timestamp';
  }
}
