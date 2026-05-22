// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import '../api/headquarters_api.dart';
import '../models/headquarters_model.dart';
import 'auth_service.dart';

class HeadquartersService {
  final HeadquartersApi _api = HeadquartersApi();
  final AuthService _authService;

  HeadquartersService(this._authService);

  Future<List<Headquarters>> getHeadquarters() async {
    try {
      return await _authService.makeAuthenticatedRequest<List<Headquarters>>(
        (token) => _api.getHeadquarters(token: token),
      );
    } catch (e) {
      debugPrint('Error fetching headquarters: $e');
      throw Exception('Error fetching headquarters: $e');
    }
  }
}
