// Flutter imports:
import 'package:flutter/material.dart';

// Project imports:
import 'package:mobile/data/models/emergency_model.dart';
import 'package:mobile/data/models/inventory_instance_model.dart';
import 'package:mobile/data/services/websocket_service.dart';

class EmergencyProvider with ChangeNotifier {
  final WebSocketService _webSocketService;
  List<Emergency> _activeEmergencies = [];
  List<InventoryInstance> _expiringItems = [];
  bool _isLoading = false;
  bool _isConnected = false;
  String? _error;
  String? _currentToken;

  EmergencyProvider(this._webSocketService);

  List<Emergency> get activeEmergencies => _activeEmergencies;
  List<InventoryInstance> get expiringItems => _expiringItems;
  bool get isLoading => _isLoading;
  bool get isConnected => _isConnected;
  String? get error => _error;

  Future<void> connect(String token) async {
    // Only skip if already connected with the same token
    if (_isConnected && _currentToken == token) {
      return;
    }

    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      await _webSocketService.connect(token);
      _isConnected = true;
      _currentToken = token;

      _webSocketService.messageStream?.listen(
        (message) {
          _handleMessage(message);
        },
        onError: (error) {
          _error = error.toString();
          _isConnected = false;
          _currentToken = null;
          notifyListeners();
        },
      );
    } catch (e) {
      _error = e.toString();
      _isConnected = false;
      _currentToken = null;
      debugPrint('Error connecting to WebSocket: $e');
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  void _handleMessage(Map<String, dynamic> message) {
    final type = message['type'] as String?;
    final payload = message['payload'];

    if (type == 'active_emergencies' || type == 'active_emergencies_updated') {
      if (payload is List) {
        _activeEmergencies = payload
            .map((json) => Emergency.fromJson(json as Map<String, dynamic>))
            .where((emergency) => emergency.active)
            .toList();
        _error = null;
        notifyListeners();
      }
    } else if (type == 'emergency_completed') {
      // Handle emergency completion event
      if (payload is Map<String, dynamic>) {
        final emergencyId = payload['emergency_id'] as int?;
        if (emergencyId != null) {
          // Remove the completed emergency from the active list
          _activeEmergencies.removeWhere(
            (emergency) => emergency.id == emergencyId,
          );
          _error = null;
          notifyListeners();
        }
      }
    } else if (type == 'expiring_items') {
      if (payload is List) {
        _expiringItems = payload
            .map((json) => InventoryInstance.fromJson(json as Map<String, dynamic>))
            .toList();
        _error = null;
        notifyListeners();
      }
    }
  }

  Future<void> disconnect() async {
    await _webSocketService.disconnect();
    _isConnected = false;
    _currentToken = null;
    notifyListeners();
  }

  Future<void> refresh([String? token]) async {
    _isLoading = true;
    notifyListeners();

    // Disconnect and reconnect the websocket to refresh the connection
    final refreshToken = token ?? _currentToken;
    if (refreshToken != null) {
      await disconnect();
      await connect(refreshToken);
    }

    _isLoading = false;
    notifyListeners();
  }

  @override
  void dispose() {
    _webSocketService.dispose();
    super.dispose();
  }
}
