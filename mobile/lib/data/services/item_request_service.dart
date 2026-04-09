// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import '../api/item_request_api.dart';
import '../models/item_request_model.dart';
import 'auth_service.dart';

class ItemRequestService {
  final ItemRequestApi _api = ItemRequestApi();
  final AuthService _authService;

  ItemRequestService(this._authService);

  Future<List<ItemRequest>> getByVolunteer(int volunteerFK) async {
    try {
      return await _authService.makeAuthenticatedRequest<List<ItemRequest>>(
        (token) => _api.getByVolunteer(volunteerFK, token: token),
      );
    } catch (e) {
      debugPrint('Error fetching item requests: $e');
      throw Exception('Error fetching item requests: $e');
    }
  }

  Future<ItemRequest> create({
    required int requesterVolunteerFK,
    required int sourceHeadquarterFK,
    required int itemFK,
    required int quantity,
  }) async {
    try {
      final body = {
        'requesterVolunteerFK': requesterVolunteerFK,
        'sourceHeadquarterFK': sourceHeadquarterFK,
        'itemFK': itemFK,
        'quantity': quantity,
      };
      return await _authService.makeAuthenticatedRequest<ItemRequest>(
        (token) => _api.create(body, token: token),
      );
    } catch (e) {
      debugPrint('Error creating item request: $e');
      throw Exception('Error creating item request: $e');
    }
  }
}
