// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/inventory_instance_model.dart';
import '../models/order_model.dart';
import 'api_client.dart';
import 'api_config.dart';

/// Availability summary for a given (headquarter, item) pair.
class AvailabilitySummary {
  final int headquarterFK;
  final int itemFK;
  final double totalRemaining;
  final List<InventoryInstance> candidates;

  AvailabilitySummary({
    required this.headquarterFK,
    required this.itemFK,
    required this.totalRemaining,
    this.candidates = const [],
  });

  factory AvailabilitySummary.fromJson(Map<String, dynamic> json) {
    final raw = json['totalRemaining'] ?? json['total_remaining'];
    final total = raw is num
        ? raw.toDouble()
        : double.tryParse(raw?.toString() ?? '') ?? 0.0;
    return AvailabilitySummary(
      headquarterFK: (json['headquarterFK'] ?? json['headquarter_fk'] ?? 0) is int
          ? (json['headquarterFK'] ?? json['headquarter_fk']) as int
          : int.tryParse(
                  (json['headquarterFK'] ?? json['headquarter_fk']).toString()) ??
              0,
      itemFK: (json['itemFK'] ?? json['item_fk'] ?? 0) is int
          ? (json['itemFK'] ?? json['item_fk']) as int
          : int.tryParse((json['itemFK'] ?? json['item_fk']).toString()) ?? 0,
      totalRemaining: total,
      candidates: (json['candidates'] is List)
          ? (json['candidates'] as List)
              .whereType<Map<String, dynamic>>()
              .map(InventoryInstance.fromJson)
              .toList()
          : <InventoryInstance>[],
    );
  }
}

class OrderApi {
  /// List orders for the current volunteer.
  Future<List<OrderModel>> getMyOrders({String? token}) async {
    final dio = ApiClient.I.dio;
    final headers =
        token != null ? ApiConfig.getAuthHeaders(token) : ApiConfig.headers;

    final response = await dio.get(
      '/orders/my',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data
          .whereType<Map<String, dynamic>>()
          .map(OrderModel.fromJson)
          .toList();
    }
    throw Exception('Failed to load my orders: ${response.statusCode}');
  }

  /// Fetch a single order by id.
  Future<OrderModel> getById(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers =
        token != null ? ApiConfig.getAuthHeaders(token) : ApiConfig.headers;

    final response = await dio.get(
      '/orders/$id',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return OrderModel.fromJson(response.data);
    } else if (response.statusCode == 404) {
      throw Exception('Order not found');
    }
    throw Exception('Failed to load order: ${response.statusCode}');
  }

  /// Create a new multi-line order.
  Future<OrderModel> create(Map<String, dynamic> body, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers =
        token != null ? ApiConfig.getAuthHeaders(token) : ApiConfig.headers;

    final response = await dio.post(
      '/orders',
      data: body,
      options: Options(headers: headers),
    );

    if (response.statusCode == 201 || response.statusCode == 200) {
      return OrderModel.fromJson(response.data);
    }
    throw Exception('Failed to create order: ${response.statusCode}');
  }

  /// Confirm physical delivery of a fulfilled refill order.
  Future<OrderModel> deliver(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers =
        token != null ? ApiConfig.getAuthHeaders(token) : ApiConfig.headers;

    final response = await dio.post(
      '/orders/$id/deliver',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return OrderModel.fromJson(response.data);
    }
    throw Exception('Failed to deliver order: ${response.statusCode}');
  }

  /// Per (headquarter, item) availability, used by the create-order screen
  /// to warn the user when the selected HQ doesn't carry enough stock.
  Future<AvailabilitySummary> getAvailability({
    required int headquarterFK,
    required int itemFK,
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers =
        token != null ? ApiConfig.getAuthHeaders(token) : ApiConfig.headers;

    final response = await dio.get(
      '/headquarters/$headquarterFK/availability',
      queryParameters: {'itemFK': itemFK},
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return AvailabilitySummary.fromJson(response.data);
    }
    throw Exception('Failed to load availability: ${response.statusCode}');
  }
}
