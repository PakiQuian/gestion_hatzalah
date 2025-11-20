// Dart imports:
import 'dart:async';
import 'dart:convert';

// Package imports:
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

// Project imports:
import 'api_config.dart';

class DioClient {
  DioClient._();

  static Dio create({
    List<Interceptor>? extraInterceptors,
    Future<void> Function()? onLogout,
    void Function(String accessToken, String refreshToken)? onTokenRefreshed,
  }) {
    final dio = Dio(
      BaseOptions(
        baseUrl: ApiConfig.baseUrl,
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 15),
        headers: ApiConfig.headers,
        responseType: ResponseType.json,
      ),
    );

    final tokenRefresh = TokenRefreshInterceptor(
      dio: dio,
      onLogout: onLogout,
      onTokenRefreshed: onTokenRefreshed,
    );

    // Attach interceptors (order matters)
    dio.interceptors.addAll([
      _AuthHeaderInterceptor(),
      tokenRefresh,
      if (extraInterceptors != null) ...extraInterceptors,
    ]);

    return dio;
  }
}

/// Adds Authorization header if access_token is present in secure storage
class _AuthHeaderInterceptor extends Interceptor {
  final _storage = const FlutterSecureStorage();
  static const String _accessTokenKey = 'access_token';

  @override
  void onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    try {
      final token = await _storage.read(key: _accessTokenKey);
      if (token != null && token.isNotEmpty) {
        options.headers['Authorization'] = 'Bearer $token';
      }
    } catch (_) {}
    handler.next(options);
  }
}

/// Interceptor that refreshes tokens when API responds with
/// 401 and body {"error":"invalid or expired token"}
class TokenRefreshInterceptor extends Interceptor {
  TokenRefreshInterceptor({
    required Dio dio,
    this.onLogout,
    this.onTokenRefreshed,
  }) : _dio = dio;

  final Dio _dio;
  final _storage = const FlutterSecureStorage();
  final Future<void> Function()? onLogout;
  final void Function(String accessToken, String refreshToken)?
  onTokenRefreshed;

  static const String _accessTokenKey = 'access_token';
  static const String _refreshTokenKey = 'refresh_token';

  // Refresh concurrency control
  static bool _isRefreshing = false;
  static Completer<void>? _refreshCompleter;

  bool _isTarget401(DioException err) {
    final res = err.response;
    if (res == null) return false;
    if (res.statusCode != 401) return false;
    final data = res.data;
    if (data is Map<String, dynamic>) {
      final error = data['error']?.toString();
      return error == 'invalid or expired token';
    }
    // If server returned a JSON string, try parse
    if (data is String) {
      try {
        final parsed = json.decode(data);
        if (parsed is Map<String, dynamic>) {
          final error = parsed['error']?.toString();
          return error == 'invalid or expired token';
        }
      } catch (_) {}
    }
    return false;
  }

  @override
  void onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    // If a refresh is in progress, wait until it completes before proceeding
    if (_isRefreshing && _refreshCompleter != null) {
      try {
        await _refreshCompleter!.future;
      } catch (_) {
        // If refresh failed, let the request continue; it will likely 401 and be handled
      }
    }
    handler.next(options);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) async {
    if (!_isTarget401(err)) {
      handler.next(err);
      return;
    }

    // If already refreshing, wait then retry this failed request
    if (_isRefreshing && _refreshCompleter != null) {
      try {
        await _refreshCompleter!.future;
        final token = await _storage.read(key: _accessTokenKey);
        if (token != null && token.isNotEmpty) {
          final opts = _cloneRequestWithNewToken(err.requestOptions, token);
          final response = await _dio.fetch(opts);
          handler.resolve(response);
          return;
        }
      } catch (_) {
        // Fallthrough to reject with original error
      }
      handler.reject(err);
      return;
    }

    // Start refresh flow
    _isRefreshing = true;
    _refreshCompleter = Completer<void>();

    try {
      final currentRefresh = await _storage.read(key: _refreshTokenKey);
      if (currentRefresh == null || currentRefresh.isEmpty) {
        await _handleLogout();
        _refreshCompleter!.completeError(StateError('No refresh token'));
        handler.reject(err);
        return;
      }

      // Use a new Dio to avoid interceptor recursion
      final refreshDio = Dio(
        BaseOptions(
          baseUrl: ApiConfig.baseUrl,
          headers: ApiConfig.headers,
          responseType: ResponseType.json,
          connectTimeout: const Duration(seconds: 15),
          receiveTimeout: const Duration(seconds: 15),
        ),
      );

      final resp = await refreshDio.post(
        '/refresh',
        data: {'refreshToken': currentRefresh},
      );

      if (resp.statusCode == 200) {
        String? newAccess;
        String? newRefresh;

        if (resp.data is Map<String, dynamic>) {
          final map = resp.data as Map<String, dynamic>;
          newAccess = (map['accessToken'] ?? map['access_token'])?.toString();
          newRefresh = (map['refreshToken'] ?? map['refresh_token'])
              ?.toString();
        }

        if (newAccess == null ||
            newRefresh == null ||
            newAccess.isEmpty ||
            newRefresh.isEmpty) {
          await _handleLogout();
          _refreshCompleter!.completeError(
            StateError('Malformed refresh response'),
          );
          handler.reject(err);
          return;
        }

        // Persist new tokens
        await _storage.write(key: _accessTokenKey, value: newAccess);
        await _storage.write(key: _refreshTokenKey, value: newRefresh);

        // Notify app about new tokens
        if (onTokenRefreshed != null) {
          try {
            onTokenRefreshed!(newAccess, newRefresh);
          } catch (_) {}
        }

        // Complete waiting requests
        _refreshCompleter!.complete();

        // Retry original request with new access token
        final opts = _cloneRequestWithNewToken(err.requestOptions, newAccess);
        final response = await _dio.fetch(opts);
        handler.resolve(response);
        return;
      }

      // Non-200 response from refresh
      await _handleLogout();
      _refreshCompleter!.completeError(
        StateError('Refresh failed with ${resp.statusCode}'),
      );
      handler.reject(err);
      return;
    } on DioException {
      // Refresh call failed - treat as invalid refresh token
      await _handleLogout();
      _refreshCompleter!.completeError(StateError('Refresh request errored'));
      handler.reject(err);
      return;
    } finally {
      _isRefreshing = false;
      // Make sure completer is completed to avoid hanging waiters
      if (_refreshCompleter != null && !_refreshCompleter!.isCompleted) {
        _refreshCompleter!.completeError(StateError('Refresh aborted'));
      }
    }
  }

  RequestOptions _cloneRequestWithNewToken(
    RequestOptions requestOptions,
    String token,
  ) {
    // Build a new RequestOptions to pass to fetch, preserving key fields
    return RequestOptions(
      path: requestOptions.path,
      method: requestOptions.method,
      baseUrl: requestOptions.baseUrl,
      data: requestOptions.data,
      queryParameters: Map<String, dynamic>.from(
        requestOptions.queryParameters,
      ),
      headers: Map<String, dynamic>.from(requestOptions.headers)
        ..['Authorization'] = 'Bearer $token',
      extra: Map<String, dynamic>.from(requestOptions.extra),
      contentType: requestOptions.contentType,
      responseType: requestOptions.responseType,
      followRedirects: requestOptions.followRedirects,
      receiveDataWhenStatusError: requestOptions.receiveDataWhenStatusError,
      listFormat: requestOptions.listFormat,
      sendTimeout: requestOptions.sendTimeout,
      receiveTimeout: requestOptions.receiveTimeout,
      validateStatus: requestOptions.validateStatus,
      cancelToken: requestOptions.cancelToken,
      onReceiveProgress: requestOptions.onReceiveProgress,
      onSendProgress: requestOptions.onSendProgress,
    );
  }

  Future<void> _handleLogout() async {
    // Clear tokens
    await _storage.delete(key: _accessTokenKey);
    await _storage.delete(key: _refreshTokenKey);
    // Allow app to react (e.g., navigate to login)
    if (onLogout != null) {
      try {
        await onLogout!();
      } catch (_) {}
    }
  }
}
