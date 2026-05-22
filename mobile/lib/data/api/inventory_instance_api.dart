// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/inventory_instance_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class InventoryInstanceApi {
  /// Get all inventory instances with optional filters
  Future<List<InventoryInstance>> getInventoryInstances({
    String? token,
    String? search,
    String? status,
    int? institutionFK,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final queryParams = <String, dynamic>{};
    if (search != null && search.isNotEmpty) queryParams['search'] = search;
    if (status != null && status.isNotEmpty && status != 'all') {
      queryParams['status'] = status;
    }
    if (institutionFK != null) queryParams['institution_fk'] = institutionFK;

    final response = await dio.get(
      '/inventory-instances',
      queryParameters: queryParams,
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => InventoryInstance.fromJson(json)).toList();
    } else {
      throw Exception(
        'Failed to load inventory instances: ${response.statusCode}',
      );
    }
  }

  /// Get inventory instances scoped to the authenticated user
  Future<List<InventoryInstance>> getMyInventoryInstances({
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/inventory-instances/my',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => InventoryInstance.fromJson(json)).toList();
    } else {
      throw Exception(
        'Failed to load own inventory instances: ${response.statusCode}',
      );
    }
  }

  /// Get inventory instance by ID
  Future<InventoryInstance> getInventoryInstanceById(
    int id, {
    String? token,
  }) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/inventory-instances/$id',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      return InventoryInstance.fromJson(response.data);
    } else if (response.statusCode == 404) {
      throw Exception('Inventory instance not found');
    } else {
      throw Exception(
        'Failed to load inventory instance: ${response.statusCode}',
      );
    }
  }
}
