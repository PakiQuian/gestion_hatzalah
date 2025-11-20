// Package imports:
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

// Project imports:
import 'dio_client.dart';

/// A singleton holder for the shared Dio instance used by API classes.
/// It wires token refresh with the app-level state (user provider) via callbacks.
class ApiClient {
  ApiClient._internal();

  static final ApiClient I = ApiClient._internal();

  Dio? _dio;

  // External hooks to update app state (UserProvider) when tokens change or logout
  void Function(String accessToken, String refreshToken)? onTokenRefreshed;
  Future<void> Function()? onLogout;

  Dio get dio {
    _dio ??= DioClient.create(
      onLogout: () async {
        if (onLogout != null) {
          try {
            await onLogout!();
          } catch (e) {
            debugPrint('onLogout callback error: $e');
          }
        }
      },
      onTokenRefreshed: (a, r) {
        if (onTokenRefreshed != null) {
          try {
            onTokenRefreshed!(a, r);
          } catch (e) {
            debugPrint('onTokenRefreshed error: $e');
          }
        }
      },
    );
    return _dio!;
  }

  void configure({
    Future<void> Function()? onLogout,
    void Function(String accessToken, String refreshToken)? onTokenRefreshed,
  }) {
    this.onLogout = onLogout;
    this.onTokenRefreshed = onTokenRefreshed;
  }
}
