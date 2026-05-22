// Flutter imports:
import 'package:flutter/material.dart';

// Project imports:
import '../data/models/event_model.dart';
import '../data/services/event_service.dart';

class EventProvider with ChangeNotifier {
  final EventService _eventService;

  List<Event> _events = [];
  bool _isLoading = false;
  String? _error;
  int? _userId;

  EventProvider(this._eventService);

  List<Event> get events => _events;
  bool get isLoading => _isLoading;
  String? get error => _error;
  int? get userId => _userId;

  void setUserId(int? userId) {
    if (_userId != userId) {
      _userId = userId;
    }
  }

  Future<void> fetchEvents() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final now = DateTime.now();
      final all = await _eventService.getEvents();
      _events = all.where((e) => e.eventDateTime.isAfter(now)).toList()
        ..sort((a, b) => a.eventDateTime.compareTo(b.eventDateTime));
      _error = null;
    } catch (e) {
      _error = 'Error al cargar los eventos: ${e.toString()}';
      _events = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> subscribe(int eventId) async {
    if (_userId == null) return;
    try {
      await _eventService.subscribe(_userId!, eventId);
      await fetchEvents();
    } catch (e) {
      _error = 'Error al inscribirse: ${e.toString()}';
      notifyListeners();
    }
  }

  Future<void> unsubscribe(int eventId) async {
    if (_userId == null) return;
    try {
      await _eventService.unsubscribe(_userId!, eventId);
      await fetchEvents();
    } catch (e) {
      _error = 'Error al desuscribirse: ${e.toString()}';
      notifyListeners();
    }
  }

  Future<void> refresh() async {
    await fetchEvents();
  }
}
