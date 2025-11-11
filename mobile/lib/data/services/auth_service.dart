import '../models/user_model.dart';

class AuthService {

  Future<User> getMyProfile(String token) {
    return Future.delayed(Duration(seconds: 1), () {
      return User(id: 1, mail: 'johndoe@example.com', lastname: 'Doe', name: 'John');
    });
  }

  Future<String> loginUser(String email, String password) {
    return Future.delayed(Duration(seconds: 1), () {
      return 'dummy_auth_token';
    });
  }

}