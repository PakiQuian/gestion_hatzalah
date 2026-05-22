// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import '../api/item_api.dart';
import '../models/item_model.dart';
import 'auth_service.dart';

class ItemService {
  final ItemApi _api = ItemApi();
  final AuthService _authService;

  ItemService(this._authService);

  Future<List<Item>> getItems() async {
    try {
      return await _authService.makeAuthenticatedRequest<List<Item>>(
        (token) => _api.getItems(token: token),
      );
    } catch (e) {
      debugPrint('Error fetching items: $e');
      throw Exception('Error fetching items: $e');
    }
  }
}
