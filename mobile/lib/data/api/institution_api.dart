// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/institution_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class InstitutionApi {
  Future<List<Institution>> getPublicInstitutions({String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;

    final response = await dio.get(
      '/institutions/public',
      options: Options(headers: headers),
    );

    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Institution.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load institutions: ${response.statusCode}');
    }
  }
}
