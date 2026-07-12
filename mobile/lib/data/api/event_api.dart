// Package imports:
import 'package:dio/dio.dart';

// Project imports:
import '../models/event_model.dart';
import 'api_client.dart';
import 'api_config.dart';

class EventApi {
  /// Get all events (with attenders embedded)
  Future<List<Event>> getEvents({String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.get(
      '/events',
      options: Options(headers: headers),
    );
    if (response.statusCode == 200) {
      final List<dynamic> data = response.data;
      return data.map((json) => Event.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load events: ${response.statusCode}');
    }
  }

  /// Get a single event by id (with event type, location and attenders embedded)
  Future<Event> getEventById(int id, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.get(
      '/events/$id',
      options: Options(headers: headers),
    );
    if (response.statusCode == 200) {
      return Event.fromJson(response.data);
    } else {
      throw Exception('Failed to load event: ${response.statusCode}');
    }
  }

  /// Subscribe current user to an event
  Future<void> subscribe(int userFK, int eventFK, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.post(
      '/event-attenders',
      data: {'user_fk': userFK, 'event_fk': eventFK},
      options: Options(headers: headers),
    );
    if (response.statusCode != 200 && response.statusCode != 201) {
      throw Exception('Failed to subscribe to event: ${response.statusCode}');
    }
  }

  /// Unsubscribe current user from an event
  Future<void> unsubscribe(int userFK, int eventFK, {String? token}) async {
    final dio = ApiClient.I.dio;
    final headers = token != null
        ? ApiConfig.getAuthHeaders(token)
        : ApiConfig.headers;
    final response = await dio.delete(
      '/event-attenders/user/$userFK/event/$eventFK',
      options: Options(headers: headers),
    );
    if (response.statusCode != 200 && response.statusCode != 204) {
      throw Exception(
        'Failed to unsubscribe from event: ${response.statusCode}',
      );
    }
  }
}
