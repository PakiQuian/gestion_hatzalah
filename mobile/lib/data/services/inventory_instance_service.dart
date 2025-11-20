// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import '../api/inventory_instance_api.dart';
import '../models/inventory_instance_model.dart';
import 'auth_service.dart';

class InventoryInstanceService {
  final InventoryInstanceApi _inventoryInstanceApi = InventoryInstanceApi();
  final AuthService _authService;

  InventoryInstanceService(this._authService);

  /// Get all inventory instances with optional search and status filters
  /// Uses AuthService for automatic token refresh on 401 errors
  Future<List<InventoryInstance>> getInventoryInstances({
    String? search,
    String? status,
  }) async {
    try {
      return await _authService.makeAuthenticatedRequest<List<InventoryInstance>>(
        (token) => _inventoryInstanceApi.getInventoryInstances(
          token: token,
          search: search,
          status: status,
        ),
      );
    } catch (e) {
      debugPrint('Error fetching inventory instances: $e');
      throw Exception('Error fetching inventory instances: $e');
    }
  }

  /// Get inventory instance by ID
  /// Uses AuthService for automatic token refresh on 401 errors
  Future<InventoryInstance> getInventoryInstanceById(int id) async {
    try {
      return await _authService.makeAuthenticatedRequest<InventoryInstance>(
        (token) => _inventoryInstanceApi.getInventoryInstanceById(id, token: token),
      );
    } catch (e) {
      debugPrint('Error fetching inventory instance: $e');
      throw Exception('Error fetching inventory instance: $e');
    }
  }
}

