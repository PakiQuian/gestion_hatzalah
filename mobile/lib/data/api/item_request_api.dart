// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/item_request_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class ItemRequestApi {
  Future<List<ItemRequest>> getByVolunteer(int volunteerFK, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/item-requests/volunteer/$volunteerFK',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => ItemRequest.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load item requests: ${response.statusCode}');
    }
  }

  Future<ItemRequest> create(Map<String, dynamic> body, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.post(
      '/item-requests',
      data: body,
      options: Options(headers: headers),
    );

    if (response.statusCode == 201) {
      return ItemRequest.fromJson(response.data);
    } else {
      throw Exception('Failed to create item request: ${response.statusCode}');
    }
  }
}
