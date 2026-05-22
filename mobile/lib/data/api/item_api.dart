// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/item_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class ItemApi {
  Future<List<Item>> getItems({String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/items',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Item.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load items: ${response.statusCode}');
    }
  }
}
