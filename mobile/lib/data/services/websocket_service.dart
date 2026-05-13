// Dart imports:
import 'dart:async';
import 'dart:convert';
import 'dart:io' if (dart.library.html) 'dart:html' as io;

// Flutter imports:
import 'package:flutter/foundation.dart';

// Package imports:
import 'package:web_socket_channel/io.dart';
import 'package:web_socket_channel/web_socket_channel.dart';

// Project imports:
import '../api/api_config.dart';

class WebSocketService {
  WebSocketChannel? _channel;
  StreamController<Map<String, dynamic>>? _messageController;
  bool _isConnected = false;
  String? _currentToken;

  bool get isConnected => _isConnected;

  Stream<Map<String, dynamic>>? get messageStream => _messageController?.stream;

  Future<void> connect(String token) async {
    if (_isConnected && _currentToken == token) {
      return;
    }

    await disconnect();

    _currentToken = token;
    final wsUrl = ApiConfig.baseUrl.replaceFirst('http://', 'ws://').replaceFirst('https://', 'wss://');
    final uri = Uri.parse('$wsUrl/ws/emergencies');

    try {
      if (kIsWeb) {
        final uriWithToken = uri.replace(queryParameters: {
          ...uri.queryParameters,
          'token': token,
        });
        _channel = WebSocketChannel.connect(uriWithToken);
      } else {
        final ws = await io.WebSocket.connect(
          uri.toString(),
          headers: {
            'Authorization': 'Bearer $token',
          },
        );
        _channel = IOWebSocketChannel(ws);
      }

      _messageController = StreamController<Map<String, dynamic>>.broadcast();
      _isConnected = true;

      _channel!.stream.listen(
        (message) {
          final parts = (message as String).split('\n');
          for (final part in parts) {
            final trimmed = part.trim();
            if (trimmed.isEmpty) continue;
            try {
              final data = json.decode(trimmed) as Map<String, dynamic>;
              _messageController?.add(data);
            } catch (e) {
              debugPrint('Error parsing WebSocket message: $e');
            }
          }
        },
        onError: (error) {
          debugPrint('WebSocket error: $error');
          _isConnected = false;
          _messageController?.addError(error);
        },
        onDone: () {
          debugPrint('WebSocket connection closed');
          _isConnected = false;
        },
        cancelOnError: false,
      );
    } catch (e) {
      debugPrint('Error connecting to WebSocket: $e');
      _isConnected = false;
      rethrow;
    }
  }

  Future<void> disconnect() async {
    if (_channel != null) {
      await _channel!.sink.close();
      _channel = null;
    }
    await _messageController?.close();
    _messageController = null;
    _isConnected = false;
    _currentToken = null;
  }

  void dispose() {
    disconnect();
  }
}

