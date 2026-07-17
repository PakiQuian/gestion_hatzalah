// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:go_router/go_router.dart';
import 'package:overlay_support/overlay_support.dart';
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/data/local/local_database.dart';
import 'package:mobile/data/services/auth_service.dart';
import 'package:mobile/data/services/connectivity_service.dart';
import 'package:mobile/data/services/emergency_service.dart';
import 'package:mobile/data/services/event_service.dart';
import 'package:mobile/data/services/headquarters_service.dart';
import 'package:mobile/data/services/inventory_instance_service.dart';
import 'package:mobile/data/services/item_service.dart';
import 'package:mobile/data/services/order_service.dart';
import 'package:mobile/data/services/report_service.dart';
import 'package:mobile/data/services/sync_service.dart';
import 'package:mobile/data/services/volunteer_service.dart';
import 'package:mobile/data/services/websocket_service.dart';
import 'package:mobile/pages/create_order.dart';
import 'package:mobile/pages/emergency_detail.dart';
import 'package:mobile/pages/emergency_info.dart';
import 'package:mobile/pages/event_detail.dart';
import 'package:mobile/pages/events.dart';
import 'package:mobile/pages/home.dart';
import 'package:mobile/pages/inventory.dart';
import 'package:mobile/pages/inventory_detail.dart';
import 'package:mobile/pages/my_orders.dart';
import 'package:mobile/pages/login.dart';
import 'package:mobile/pages/pending_insumos_reports.dart';
import 'package:mobile/pages/profile.dart';
import 'package:mobile/pages/report_insumos_completion.dart';
import 'package:mobile/pages/report_detail.dart';
import 'package:mobile/pages/reports.dart';
import 'package:mobile/pages/volunteers.dart';
import 'package:mobile/pages/volunteers_detail.dart';
import 'package:mobile/providers/emergency_provider.dart';
import 'package:mobile/providers/event_provider.dart';
import 'package:mobile/providers/inventory_provider.dart';
import 'package:mobile/providers/orders_provider.dart';
import 'package:mobile/providers/reports_provider.dart';
import 'package:mobile/providers/user_provider.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await dotenv.load(fileName: '.env');
  await LocalDatabase.instance.init(); // warm up SQLite before UI starts

  runApp(
    OverlaySupport.global(
      child: MultiProvider(
        providers: [
          ChangeNotifierProvider(create: (_) => UserProvider(AuthService())),
          ChangeNotifierProvider(
            create: (_) => EmergencyProvider(WebSocketService()),
          ),
          ChangeNotifierProvider<ConnectivityService>(
            create: (_) => ConnectivityService(),
          ),
          ChangeNotifierProxyProvider<ConnectivityService, SyncService>(
            create: (ctx) =>
                SyncService(ReportService(), ctx.read<ConnectivityService>()),
            update: (_, connectivity, previous) =>
                previous ?? SyncService(ReportService(), connectivity),
          ),
          ChangeNotifierProxyProvider<UserProvider, InventoryProvider>(
            create: (_) => InventoryProvider(
              InventoryInstanceService(AuthService()),
              VolunteerService(AuthService()),
            ),
            update: (_, userProvider, previous) =>
                previous ??
                InventoryProvider(
                  InventoryInstanceService(AuthService()),
                  VolunteerService(AuthService()),
                ),
          ),
          ChangeNotifierProvider(
            create: (_) => OrdersProvider(
              OrderService(AuthService()),
              HeadquartersService(AuthService()),
              ItemService(AuthService()),
            ),
          ),
          ChangeNotifierProxyProvider<UserProvider, EventProvider>(
            create: (_) => EventProvider(EventService(AuthService())),
            update: (_, userProvider, previous) {
              final provider =
                  previous ?? EventProvider(EventService(AuthService()));
              provider.setUserId(userProvider.user?.id);
              return provider;
            },
          ),
          ChangeNotifierProxyProvider<UserProvider, ReportsProvider>(
            create: (_) => ReportsProvider(
              ReportService(),
              EmergencyService(),
              AuthService(),
            ),
            update: (_, userProvider, previous) =>
                previous ??
                ReportsProvider(
                  ReportService(),
                  EmergencyService(),
                  AuthService(),
                ),
          ),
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
                pageBuilder: (context, state) => MaterialPage(
                  key: const ValueKey('login_page'),
                  child: LoginPage(key: loginPageKey),
                ),
              ),
              GoRoute(
                path: '/home',
                builder: (context, state) => const HomePage(),
              ),
              GoRoute(
                path: '/volunteers',
                pageBuilder: (context, state) => CustomTransitionPage(
                  key: state.pageKey,
                  child: const VolunteersPage(),
                  transitionsBuilder:
                      (context, animation, secondaryAnimation, child) {
                        const begin = Offset(1.0, 0.0);
                        const end = Offset.zero;
                        const curve = Curves.easeInOut;
                        var tween = Tween(
                          begin: begin,
                          end: end,
                        ).chain(CurveTween(curve: curve));
                        return SlideTransition(
                          position: animation.drive(tween),
                          child: child,
                        );
                      },
                ),
              ),
              GoRoute(
                path: '/volunteers/:id',
                pageBuilder: (context, state) {
                  final id = state.pathParameters['id']!;
                  return CustomTransitionPage(
                    key: state.pageKey,
                    child: VolunteersDetailPage(volunteerId: id),
                    transitionsBuilder:
                        (context, animation, secondaryAnimation, child) {
                          const begin = Offset(1.0, 0.0);
                          const end = Offset.zero;
                          const curve = Curves.easeInOut;
                          var tween = Tween(
                            begin: begin,
                            end: end,
                          ).chain(CurveTween(curve: curve));
                          return SlideTransition(
                            position: animation.drive(tween),
                            child: child,
                          );
                        },
                  );
                },
              ),
              GoRoute(
                path: '/profile',
                pageBuilder: (context, state) => CustomTransitionPage(
                  key: state.pageKey,
                  child: const ProfilePage(),
                  transitionsBuilder:
                      (context, animation, secondaryAnimation, child) {
                        // Slide from right
                        const begin = Offset(1.0, 0.0);
                        const end = Offset.zero;
                        const curve = Curves.easeInOut;

                        var tween = Tween(
                          begin: begin,
                          end: end,
                        ).chain(CurveTween(curve: curve));

                        return SlideTransition(
                          position: animation.drive(tween),
                          child: child,
                        );
                      },
                ),
              ),
              GoRoute(
                path: '/emergency/:id',
                pageBuilder: (context, state) {
                  final id = state.pathParameters['id']!;
                  return CustomTransitionPage(
                    key: state.pageKey,
                    child: EmergencyInfoPage(emergencyId: id),
                    transitionsBuilder:
                        (context, animation, secondaryAnimation, child) {
                          // Slide from right
                          const begin = Offset(1.0, 0.0);
                          const end = Offset.zero;
                          const curve = Curves.easeInOut;

                          var tween = Tween(
                            begin: begin,
                            end: end,
                          ).chain(CurveTween(curve: curve));

                          return SlideTransition(
                            position: animation.drive(tween),
                            child: child,
                          );
                        },
                  );
                },
              ),
              GoRoute(
                path: '/emergency/:id/report',
                pageBuilder: (context, state) {
                  final id = state.pathParameters['id']!;
                  return CustomTransitionPage(
                    key: state.pageKey,
                    child: EmergencyDetailPage(emergencyId: id),
                    transitionsBuilder:
                        (context, animation, secondaryAnimation, child) {
                          // Slide from right
                          const begin = Offset(1.0, 0.0);
                          const end = Offset.zero;
                          const curve = Curves.easeInOut;

                          var tween = Tween(
                            begin: begin,
                            end: end,
                          ).chain(CurveTween(curve: curve));

                          return SlideTransition(
                            position: animation.drive(tween),
                            child: child,
                          );
                        },
                  );
                },
              ),
              GoRoute(
                path: '/inventory',
                pageBuilder: (context, state) => CustomTransitionPage(
                  key: state.pageKey,
                  child: const InventoryPage(),
                  transitionsBuilder:
                      (context, animation, secondaryAnimation, child) {
                        const begin = Offset(1.0, 0.0);
                        const end = Offset.zero;
                        const curve = Curves.easeInOut;
                        var tween = Tween(
                          begin: begin,
                          end: end,
                        ).chain(CurveTween(curve: curve));
                        return SlideTransition(
                          position: animation.drive(tween),
                          child: child,
                        );
                      },
                ),
              ),
              GoRoute(
                path: '/inventory/:id',
                pageBuilder: (context, state) {
                  final id = state.pathParameters['id']!;
                  return CustomTransitionPage(
                    key: state.pageKey,
                    child: InventoryDetailPage(instanceId: id),
                    transitionsBuilder:
                        (context, animation, secondaryAnimation, child) {
                          const begin = Offset(1.0, 0.0);
                          const end = Offset.zero;
                          const curve = Curves.easeInOut;
                          var tween = Tween(
                            begin: begin,
                            end: end,
                          ).chain(CurveTween(curve: curve));
                          return SlideTransition(
                            position: animation.drive(tween),
                            child: child,
                          );
                        },
                  );
                },
              ),
              GoRoute(
                path: '/orders',
                pageBuilder: (context, state) => CustomTransitionPage(
                  key: state.pageKey,
                  child: const MyOrdersPage(),
                  transitionsBuilder:
                      (context, animation, secondaryAnimation, child) {
                        const begin = Offset(1.0, 0.0);
                        const end = Offset.zero;
                        const curve = Curves.easeInOut;
                        var tween = Tween(
                          begin: begin,
                          end: end,
                        ).chain(CurveTween(curve: curve));
                        return SlideTransition(
                          position: animation.drive(tween),
                          child: child,
                        );
                      },
                ),
              ),
              GoRoute(
                path: '/orders/crear',
                pageBuilder: (context, state) => CustomTransitionPage(
                  key: state.pageKey,
                  child: const CreateOrderPage(),
                  transitionsBuilder:
                      (context, animation, secondaryAnimation, child) {
                        const begin = Offset(1.0, 0.0);
                        const end = Offset.zero;
                        const curve = Curves.easeInOut;
                        var tween = Tween(
                          begin: begin,
                          end: end,
                        ).chain(CurveTween(curve: curve));
                        return SlideTransition(
                          position: animation.drive(tween),
                          child: child,
                        );
                      },
                ),
              ),
              GoRoute(
                path: '/reports',
                pageBuilder: (context, state) => CustomTransitionPage(
                  key: state.pageKey,
                  child: const ReportsPage(),
                  transitionsBuilder:
                      (context, animation, secondaryAnimation, child) {
                        const begin = Offset(1.0, 0.0);
                        const end = Offset.zero;
                        const curve = Curves.easeInOut;
                        var tween = Tween(
                          begin: begin,
                          end: end,
                        ).chain(CurveTween(curve: curve));
                        return SlideTransition(
                          position: animation.drive(tween),
                          child: child,
                        );
                      },
                ),
              ),
              GoRoute(
                path: '/reports/pending-insumos',
                pageBuilder: (context, state) => CustomTransitionPage(
                  key: state.pageKey,
                  child: const PendingInsumosReportsPage(),
                  transitionsBuilder:
                      (context, animation, secondaryAnimation, child) {
                        const begin = Offset(1.0, 0.0);
                        const end = Offset.zero;
                        const curve = Curves.easeInOut;
                        var tween = Tween(
                          begin: begin,
                          end: end,
                        ).chain(CurveTween(curve: curve));
                        return SlideTransition(
                          position: animation.drive(tween),
                          child: child,
                        );
                      },
                ),
              ),
              GoRoute(
                path: '/events',
                pageBuilder: (context, state) => CustomTransitionPage(
                  key: state.pageKey,
                  child: const EventsPage(),
                  transitionsBuilder:
                      (context, animation, secondaryAnimation, child) {
                        const begin = Offset(1.0, 0.0);
                        const end = Offset.zero;
                        const curve = Curves.easeInOut;
                        var tween = Tween(
                          begin: begin,
                          end: end,
                        ).chain(CurveTween(curve: curve));
                        return SlideTransition(
                          position: animation.drive(tween),
                          child: child,
                        );
                      },
                ),
              ),
              GoRoute(
                path: '/events/:id',
                pageBuilder: (context, state) {
                  final id = state.pathParameters['id']!;
                  return CustomTransitionPage(
                    key: state.pageKey,
                    child: EventDetailPage(eventId: id),
                    transitionsBuilder:
                        (context, animation, secondaryAnimation, child) {
                          const begin = Offset(1.0, 0.0);
                          const end = Offset.zero;
                          const curve = Curves.easeInOut;
                          var tween = Tween(
                            begin: begin,
                            end: end,
                          ).chain(CurveTween(curve: curve));
                          return SlideTransition(
                            position: animation.drive(tween),
                            child: child,
                          );
                        },
                  );
                },
              ),
              GoRoute(
                path: '/reports/:id',
                pageBuilder: (context, state) {
                  final id = state.pathParameters['id']!;
                  return CustomTransitionPage(
                    key: state.pageKey,
                    child: ReportDetailPage(reportId: id),
                    transitionsBuilder:
                        (context, animation, secondaryAnimation, child) {
                          const begin = Offset(1.0, 0.0);
                          const end = Offset.zero;
                          const curve = Curves.easeInOut;
                          var tween = Tween(
                            begin: begin,
                            end: end,
                          ).chain(CurveTween(curve: curve));
                          return SlideTransition(
                            position: animation.drive(tween),
                            child: child,
                          );
                        },
                  );
                },
              ),
              GoRoute(
                path: '/reports/:id/complete-insumos',
                pageBuilder: (context, state) {
                  final id = state.pathParameters['id']!;
                  return CustomTransitionPage(
                    key: state.pageKey,
                    child: ReportInsumosCompletionPage(reportId: id),
                    transitionsBuilder:
                        (context, animation, secondaryAnimation, child) {
                          const begin = Offset(1.0, 0.0);
                          const end = Offset.zero;
                          const curve = Curves.easeInOut;
                          var tween = Tween(
                            begin: begin,
                            end: end,
                          ).chain(CurveTween(curve: curve));
                          return SlideTransition(
                            position: animation.drive(tween),
                            child: child,
                          );
                        },
                  );
                },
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
            builder: (context, child) {
              return Consumer2<ConnectivityService, SyncService>(
                builder: (ctx, connectivity, sync, _) {
                  return Column(
                    children: [
                      if (!connectivity.isConnected)
                        _OfflineBanner(pendingCount: sync.pendingCount),
                      if (connectivity.isConnected && sync.pendingCount > 0)
                        _SyncingBanner(
                          pendingCount: sync.pendingCount,
                          isSyncing: sync.isSyncing,
                        ),
                      Expanded(child: child!),
                    ],
                  );
                },
              );
            },
          );
        },
      ),
    );
  }
}

class _OfflineBanner extends StatelessWidget {
  final int pendingCount;

  const _OfflineBanner({required this.pendingCount});

  @override
  Widget build(BuildContext context) {
    final label = pendingCount > 0
        ? 'Sin conexión · $pendingCount reporte${pendingCount == 1 ? '' : 's'} pendiente${pendingCount == 1 ? '' : 's'}'
        : 'Sin conexión';

    return Material(
      color: Colors.red[700],
      child: SafeArea(
        bottom: false,
        child: SizedBox(
          width: double.infinity,
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 7, horizontal: 16),
            child: Row(
              children: [
                const Icon(Icons.wifi_off, color: Colors.white, size: 16),
                const SizedBox(width: 8),
                Text(
                  label,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 13,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _SyncingBanner extends StatelessWidget {
  final int pendingCount;
  final bool isSyncing;

  const _SyncingBanner({required this.pendingCount, required this.isSyncing});

  @override
  Widget build(BuildContext context) {
    final label = isSyncing
        ? 'Sincronizando reporte${pendingCount == 1 ? '' : 's'}…'
        : '$pendingCount reporte${pendingCount == 1 ? '' : 's'} pendiente${pendingCount == 1 ? '' : 's'} de sincronización';

    return Material(
      color: Colors.orange[700],
      child: SafeArea(
        bottom: false,
        child: SizedBox(
          width: double.infinity,
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 7, horizontal: 16),
            child: Row(
              children: [
                if (isSyncing)
                  const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(
                      color: Colors.white,
                      strokeWidth: 2,
                    ),
                  )
                else
                  const Icon(
                    Icons.cloud_upload_outlined,
                    color: Colors.white,
                    size: 16,
                  ),
                const SizedBox(width: 8),
                Text(
                  label,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 13,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
        ),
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
