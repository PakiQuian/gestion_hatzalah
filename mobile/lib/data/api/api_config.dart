// Package imports:
import 'package:flutter_dotenv/flutter_dotenv.dart';

class ApiConfig {
  static String get baseUrl {
    final url = dotenv.env['API_URL'] ?? 'http://localhost:8080';
    // Ensure /api prefix is added
    if (url.endsWith('/api')) {
      return url;
    }
    return '$url/api';
  }

  static Map<String, String> get headers => {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };

  static Map<String, String> getAuthHeaders(String token) => {
    ...headers,
    'Authorization': 'Bearer $token',
  };
}
