import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/inventory_instance_model.dart';
import 'api_config.dart';

class InventoryInstanceApi {
  /// Get all inventory instances with optional search and status filters
  Future<List<InventoryInstance>> getInventoryInstances({
    String? token,
    String? search,
    String? status,
  }) async {
    final queryParams = <String>[];
    if (search != null && search.isNotEmpty) {
      queryParams.add('search=${Uri.encodeComponent(search)}');
    }
    if (status != null && status.isNotEmpty && status != 'all') {
      queryParams.add('status=${Uri.encodeComponent(status)}');
    }

    final queryString =
        queryParams.isEmpty ? '' : '?${queryParams.join('&')}';
    final url = Uri.parse('${ApiConfig.baseUrl}/inventory-instances$queryString');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      final List<dynamic> data = json.decode(response.body);
      return data
          .map((json) => InventoryInstance.fromJson(json))
          .toList();
    } else {
      throw Exception(
          'Failed to load inventory instances: ${response.statusCode}');
    }
  }

  /// Get inventory instance by ID
  Future<InventoryInstance> getInventoryInstanceById(
    int id, {
    String? token,
  }) async {
    final url = Uri.parse('${ApiConfig.baseUrl}/inventory-instances/$id');
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await http.get(url, headers: headers);

    if (response.statusCode == 200) {
      return InventoryInstance.fromJson(json.decode(response.body));
    } else if (response.statusCode == 404) {
      throw Exception('Inventory instance not found');
    } else {
      throw Exception(
          'Failed to load inventory instance: ${response.statusCode}');
    }
  }
}

