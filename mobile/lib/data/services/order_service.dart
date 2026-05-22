// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import '../api/order_api.dart';
import '../models/order_model.dart';
import 'auth_service.dart';

/// One requested line in a new order.
class OrderLineInput {
  final int itemFK;
  final double requestedQuantity;
  final String unitOfMeasureSnapshot;

  const OrderLineInput({
    required this.itemFK,
    required this.requestedQuantity,
    this.unitOfMeasureSnapshot = 'unit',
  });

  Map<String, dynamic> toJson() => {
        'itemFK': itemFK,
        'requestedQuantity': requestedQuantity,
        'unitOfMeasureSnapshot': unitOfMeasureSnapshot,
      };
}

class OrderService {
  final OrderApi _api = OrderApi();
  final AuthService _authService;

  OrderService(this._authService);

  Future<List<OrderModel>> getMyOrders() async {
    try {
      return await _authService.makeAuthenticatedRequest<List<OrderModel>>(
        (token) => _api.getMyOrders(token: token),
      );
    } catch (e) {
      debugPrint('Error fetching my orders: $e');
      throw Exception('Error fetching my orders: $e');
    }
  }

  Future<OrderModel> getById(int id) async {
    try {
      return await _authService.makeAuthenticatedRequest<OrderModel>(
        (token) => _api.getById(id, token: token),
      );
    } catch (e) {
      debugPrint('Error fetching order $id: $e');
      throw Exception('Error fetching order $id: $e');
    }
  }

  Future<OrderModel> create({
    required int sourceHeadquarterFK,
    required List<OrderLineInput> lines,
    int? destinationVolunteerFK,
    String? notes,
  }) async {
    try {
      final body = <String, dynamic>{
        'sourceHeadquarterFK': sourceHeadquarterFK,
        'lines': lines.map((l) => l.toJson()).toList(),
        if (destinationVolunteerFK != null)
          'destinationVolunteerFK': destinationVolunteerFK,
        if (notes != null && notes.isNotEmpty) 'notes': notes,
      };
      return await _authService.makeAuthenticatedRequest<OrderModel>(
        (token) => _api.create(body, token: token),
      );
    } catch (e) {
      debugPrint('Error creating order: $e');
      throw Exception('Error creating order: $e');
    }
  }

  Future<OrderModel> deliver(int id) async {
    try {
      return await _authService.makeAuthenticatedRequest<OrderModel>(
        (token) => _api.deliver(id, token: token),
      );
    } catch (e) {
      debugPrint('Error delivering order $id: $e');
      throw Exception('Error delivering order $id: $e');
    }
  }

  Future<AvailabilitySummary> getAvailability({
    required int headquarterFK,
    required int itemFK,
  }) async {
    try {
      return await _authService.makeAuthenticatedRequest<AvailabilitySummary>(
        (token) => _api.getAvailability(
          headquarterFK: headquarterFK,
          itemFK: itemFK,
          token: token,
        ),
      );
    } catch (e) {
      debugPrint('Error fetching availability: $e');
      throw Exception('Error fetching availability: $e');
    }
  }
}
