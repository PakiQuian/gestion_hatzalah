// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import '../api/institution_api.dart';
import '../models/institution_model.dart';
import 'auth_service.dart';

class InstitutionService {
  final InstitutionApi _institutionApi = InstitutionApi();
  final AuthService _authService;

  InstitutionService(this._authService);

  Future<List<Institution>> getPublicInstitutions() async {
    try {
      return await _authService.makeAuthenticatedRequest<List<Institution>>(
        (token) => _institutionApi.getPublicInstitutions(token: token),
      );
    } catch (e) {
      debugPrint('Error fetching institutions: $e');
      throw Exception('Error fetching institutions: $e');
    }
  }
}
