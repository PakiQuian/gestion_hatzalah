import 'package:flutter/material.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile/pages/team.dart';
import 'package:overlay_support/overlay_support.dart';
import 'package:provider/provider.dart';
import 'package:mobile/data/services/auth_service.dart';
import 'package:mobile/providers/user_provider.dart';
import 'package:mobile/pages/login.dart';
import 'package:mobile/pages/home.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await dotenv.load(fileName: '.env');

  runApp(
    OverlaySupport.global(
      child: MultiProvider(
        providers: [
          ChangeNotifierProvider(create: (_) => UserProvider(AuthService())),
        ],
        child: const MyApp(),
      ),
    ),
  );
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return AppInitializer(
      child: Consumer<UserProvider>(
        builder: (context, userProvider, child) {
          final goRouter = GoRouter(
            initialLocation: '/login',
            refreshListenable: userProvider,
            redirect: (context, state) {
              final isInitialized = userProvider.isInitialized;
              final isLoggedIn = userProvider.user != null;
              final isGoingToLogin = state.matchedLocation == '/login';

              if (!isInitialized) {
                return '/login';
              }

              if (!isLoggedIn && !isGoingToLogin) {
                return '/login';
              }

              if (isLoggedIn && isGoingToLogin) {
                return '/home';
              }

              return null;
            },
            routes: [
              GoRoute(
                path: '/login',
                builder: (context, state) => const LoginPage(),
              ),
              GoRoute(
                path: '/home',
                builder: (context, state) => const HomePage(),
              ),
              GoRoute(
                path: '/team',
                builder: (context, state) => const TeamPage(),
              ),
            ],
          );

          return MaterialApp.router(
            title: 'Hatzalah Management',
            theme: ThemeData(
              colorScheme: ColorScheme.fromSeed(seedColor: Colors.deepPurple),
              useMaterial3: true,
            ),
            routerConfig: goRouter,
          );
        },
      ),
    );
  }
}

class AppInitializer extends StatefulWidget {
  final Widget child;

  const AppInitializer({super.key, required this.child});

  @override
  State<AppInitializer> createState() => _AppInitializerState();
}

class _AppInitializerState extends State<AppInitializer> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<UserProvider>().loadUser();
    });
  }

  @override
  Widget build(BuildContext context) {
    final userProvider = context.watch<UserProvider>();

    if (!userProvider.isInitialized) {
      return const MaterialApp(
        home: Scaffold(body: Center(child: CircularProgressIndicator())),
      );
    }

    return widget.child;
  }
}
