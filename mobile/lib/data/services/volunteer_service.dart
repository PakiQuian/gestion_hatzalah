// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import '../api/volunteer_api.dart';
import '../models/volunteer_model.dart';
import 'auth_service.dart';

class VolunteerService {
  final VolunteerApi _volunteerApi = VolunteerApi();
  final AuthService _authService;

  VolunteerService(this._authService);

  /// Get volunteer by user FK
  /// Uses AuthService for automatic token refresh on 401 errors
  Future<Volunteer?> getVolunteerByUserFK(int userFK) async {
    try {
      return await _authService.makeAuthenticatedRequest<Volunteer?>(
        (token) => _volunteerApi.getVolunteerByUserFK(userFK, token: token),
      );
    } catch (e) {
      debugPrint('Error fetching volunteer by user FK: $e');
      // Return null if volunteer not found (404) or rethrow other errors
      if (e.toString().contains('404')) {
        return null;
      }
      throw Exception('Error fetching volunteer: $e');
    }
  }

  /// Get volunteer by ID
  /// Uses AuthService for automatic token refresh on 401 errors
  Future<Volunteer> getVolunteerById(int id) async {
    try {
      return await _authService.makeAuthenticatedRequest<Volunteer>(
        (token) => _volunteerApi.getVolunteerById(id, token: token),
      );
    } catch (e) {
      debugPrint('Error fetching volunteer: $e');
      throw Exception('Error fetching volunteer: $e');
    }
  }

  /// Get all volunteers
  /// Uses AuthService for automatic token refresh on 401 errors
  Future<List<Volunteer>> getVolunteers({String? search}) async {
    try {
      return await _authService.makeAuthenticatedRequest<List<Volunteer>>(
        (token) => _volunteerApi.getVolunteers(token: token, search: search),
      );
    } catch (e) {
      debugPrint('Error fetching volunteers: $e');
      throw Exception('Error fetching volunteers: $e');
    }
  }
}

