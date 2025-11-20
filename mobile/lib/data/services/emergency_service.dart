// Project imports:
import '../api/emergency_api.dart';
import '../models/emergency_model.dart';

class EmergencyService {
  final EmergencyApi _emergencyApi = EmergencyApi();

  /// Get all emergencies
  Future<List<Emergency>> getAllEmergencies({String? token}) async {
    try {
      return await _emergencyApi.getEmergencies(token: token);
    } catch (e) {
      throw Exception('Error fetching emergencies: $e');
    }
  }

  /// Get emergency by ID
  Future<Emergency> getEmergencyById(int id, {String? token}) async {
    try {
      return await _emergencyApi.getEmergencyById(id, token: token);
    } catch (e) {
      throw Exception('Error fetching emergency: $e');
    }
  }

  /// Get emergencies by report FK
  Future<List<Emergency>> getEmergenciesByReport(int reportFK, {String? token}) async {
    try {
      return await _emergencyApi.getEmergenciesByReportFK(reportFK, token: token);
    } catch (e) {
      throw Exception('Error fetching emergencies by report: $e');
    }
  }

  /// Get emergencies by patient DNI
  Future<List<Emergency>> getEmergenciesByPatient(String dni, {String? token}) async {
    try {
      return await _emergencyApi.getEmergenciesByPatientDNI(dni, token: token);
    } catch (e) {
      throw Exception('Error fetching emergencies by patient: $e');
    }
  }

  /// Get emergencies by date range
  Future<List<Emergency>> getEmergenciesByDateRange(
    DateTime startDate,
    DateTime endDate, {
    String? token,
  }) async {
    try {
      return await _emergencyApi.getEmergenciesByDateRange(
        startDate,
        endDate,
        token: token,
      );
    } catch (e) {
      throw Exception('Error fetching emergencies by date range: $e');
    }
  }

  /// Create a new emergency
  Future<Emergency> createEmergency({
    required String address,
    required DateTime dateTime,
    required int reportFK,
    required String patientName,
    required String patientLastname,
    required int patientAge,
    required String patientDNI,
    required String patientSex,
    required String patientPhone,
    required String callReason,
    DateTime? arrivalDateTime,
    DateTime? endServiceDateTime,
    String? token,
  }) async {
    try {
      final emergency = Emergency(
        id: 0, // Will be assigned by the server
        address: address,
        dateTime: dateTime,
        reportFK: reportFK,
        patientName: patientName,
        patientLastname: patientLastname,
        patientAge: patientAge,
        patientDNI: patientDNI,
        patientSex: patientSex,
        patientPhone: patientPhone,
        callReason: callReason,
        arrivalDateTime: arrivalDateTime,
        endServiceDateTime: endServiceDateTime,
      );
      return await _emergencyApi.createEmergency(emergency, token: token);
    } catch (e) {
      throw Exception('Error creating emergency: $e');
    }
  }

  /// Update an existing emergency
  Future<Emergency> updateEmergency({
    required int id,
    required String address,
    required DateTime dateTime,
    required int reportFK,
    required String patientName,
    required String patientLastname,
    required int patientAge,
    required String patientDNI,
    required String patientSex,
    required String patientPhone,
    required String callReason,
    DateTime? arrivalDateTime,
    DateTime? endServiceDateTime,
    String? token,
  }) async {
    try {
      final emergency = Emergency(
        id: id,
        address: address,
        dateTime: dateTime,
        reportFK: reportFK,
        patientName: patientName,
        patientLastname: patientLastname,
        patientAge: patientAge,
        patientDNI: patientDNI,
        patientSex: patientSex,
        patientPhone: patientPhone,
        callReason: callReason,
        arrivalDateTime: arrivalDateTime,
        endServiceDateTime: endServiceDateTime,
      );
      return await _emergencyApi.updateEmergency(id, emergency, token: token);
    } catch (e) {
      throw Exception('Error updating emergency: $e');
    }
  }

  /// Delete an emergency
  Future<void> deleteEmergency(int id, {String? token}) async {
    try {
      await _emergencyApi.deleteEmergency(id, token: token);
    } catch (e) {
      throw Exception('Error deleting emergency: $e');
    }
  }

  /// Validate patient DNI format (basic validation)
  bool isValidDNI(String dni) {
    return dni.isNotEmpty && dni.length >= 7 && dni.length <= 8;
  }

  /// Validate phone format
  bool isValidPhone(String phone) {
    return phone.isNotEmpty && RegExp(r'^\+?[\d\s\-()]+$').hasMatch(phone);
  }

  /// Validate emergency data before creation/update
  String? validateEmergencyData({
    required String address,
    required String patientName,
    required String patientLastname,
    required int patientAge,
    required String patientDNI,
    required String patientSex,
    required String patientPhone,
    required String callReason,
  }) {
    if (address.isEmpty) return 'Address is required';
    if (patientName.isEmpty) return 'Patient name is required';
    if (patientLastname.isEmpty) return 'Patient lastname is required';
    if (patientAge <= 0) return 'Valid patient age is required';
    if (!isValidDNI(patientDNI)) return 'Valid patient DNI is required';
    if (patientSex.isEmpty) return 'Patient sex is required';
    if (!isValidPhone(patientPhone)) return 'Valid patient phone is required';
    if (callReason.isEmpty) return 'Call reason is required';
    return null;
  }
}

