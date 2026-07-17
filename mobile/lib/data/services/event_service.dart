// Flutter imports:
import 'package:flutter/cupertino.dart';

// Project imports:
import '../api/event_api.dart';
import '../models/event_model.dart';
import 'auth_service.dart';

class EventService {
  final EventApi _eventApi = EventApi();
  final AuthService _authService;

  EventService(this._authService);

  Future<List<Event>> getEvents() async {
    try {
      return await _authService.makeAuthenticatedRequest<List<Event>>(
        (token) => _eventApi.getEvents(token: token),
      );
    } catch (e) {
      debugPrint('Error fetching events: $e');
      throw Exception('Error fetching events: $e');
    }
  }

  Future<Event> getEventById(int id) async {
    try {
      return await _authService.makeAuthenticatedRequest<Event>(
        (token) => _eventApi.getEventById(id, token: token),
      );
    } catch (e) {
      debugPrint('Error fetching event: $e');
      throw Exception('Error fetching event: $e');
    }
  }

  Future<void> subscribe(int userFK, int eventFK) async {
    try {
      await _authService.makeAuthenticatedRequest<void>(
        (token) => _eventApi.subscribe(userFK, eventFK, token: token),
      );
    } catch (e) {
      debugPrint('Error subscribing to event: $e');
      throw Exception('Error subscribing to event: $e');
    }
  }

  Future<void> unsubscribe(int userFK, int eventFK) async {
    try {
      await _authService.makeAuthenticatedRequest<void>(
        (token) => _eventApi.unsubscribe(userFK, eventFK, token: token),
      );
    } catch (e) {
      debugPrint('Error unsubscribing from event: $e');
      throw Exception('Error unsubscribing from event: $e');
    }
  }
}
