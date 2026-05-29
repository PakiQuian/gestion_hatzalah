// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import 'package:mobile/data/models/emergency_model.dart';
import 'package:mobile/providers/emergency_provider.dart';
import 'package:mobile/providers/reports_provider.dart';
import 'package:mobile/providers/user_provider.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  String? _lastToken;
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _connectWebSocket();
      _loadPendingCount();
    });
  }

  void _connectWebSocket() {
    final userProvider = context.read<UserProvider>();
    final emergencyProvider = context.read<EmergencyProvider>();
    final token = userProvider.accessToken;

    // Reconnect if token changed or if not connected
    if (token != null && (token != _lastToken || !emergencyProvider.isConnected)) {
      _lastToken = token;
      emergencyProvider.connect(token);
    }
  }

  void _loadPendingCount() {
    context.read<ReportsProvider>().fetchPendingCount();
  }

  @override
  Widget build(BuildContext context) {
    final userProvider = context.watch<UserProvider>();
    final emergencyProvider = context.watch<EmergencyProvider>();
    final user = userProvider.user;
    final token = userProvider.accessToken;

    // Reconnect websocket if token changed
    if (token != null && token != _lastToken) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        _connectWebSocket();
      });
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Hatzalah'),
        actions: [
          if (emergencyProvider.isConnected)
            const Padding(
              padding: EdgeInsets.all(8.0),
              child: Icon(Icons.wifi, color: Colors.green, size: 20),
            )
          else if (emergencyProvider.isLoading)
            const Padding(
              padding: EdgeInsets.all(8.0),
              child: SizedBox(
                width: 20,
                height: 20,
                child: CircularProgressIndicator(strokeWidth: 2),
              ),
            )
          else
            const Padding(
              padding: EdgeInsets.all(8.0),
              child: Icon(Icons.wifi_off, color: Colors.red, size: 20),
            ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () async {
          final userProvider = context.read<UserProvider>();
          final emergencyProvider = context.read<EmergencyProvider>();
          final token = userProvider.accessToken;
          if (token != null) {
            await emergencyProvider.refresh(token);
          }
        },
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          child: Padding(
            padding: const EdgeInsets.all(16.0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Welcome Section
                Text(
                  'Bienvenido de nuevo, ${user?.name ?? 'Paramédico'}!',
                  style: const TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  'Listo para salvar vidas hoy',
                  style: TextStyle(fontSize: 16, color: Colors.grey[600]),
                ),
                const SizedBox(height: 24),

                // Current Emergencies Section
                _buildSectionHeader(
                  context,
                  'Emergencias Activas',
                  Icons.emergency,
                  Colors.red,
                ),
                const SizedBox(height: 12),
                _buildEmergenciesSection(context),
                const SizedBox(height: 32),

                // Quick Actions Section
                _buildSectionHeader(
                  context,
                  'Acciones Rápidas',
                  Icons.dashboard,
                  Colors.deepPurple,
                ),
                const SizedBox(height: 12),
                _buildQuickActionsGrid(context),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildSectionHeader(
    BuildContext context,
    String title,
    IconData icon,
    Color color,
  ) {
    return Row(
      children: [
        Icon(icon, color: color, size: 28),
        const SizedBox(width: 8),
        Text(
          title,
          style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
        ),
      ],
    );
  }

  Widget _buildEmergenciesSection(BuildContext context) {
    final emergencyProvider = context.watch<EmergencyProvider>();
    final activeEmergencies = emergencyProvider.activeEmergencies;

    if (emergencyProvider.isLoading && activeEmergencies.isEmpty) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(32.0),
          child: CircularProgressIndicator(),
        ),
      );
    }

    if (emergencyProvider.error != null && activeEmergencies.isEmpty) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.all(32.0),
        decoration: BoxDecoration(
          color: Colors.orange[50],
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: Colors.orange[200]!),
        ),
        child: Column(
          children: [
            Icon(Icons.error_outline, size: 64, color: Colors.orange[400]),
            const SizedBox(height: 16),
            Text(
              'Error en la conexión',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: Colors.orange[700],
              ),
            ),
            const SizedBox(height: 8),
            Text(
              emergencyProvider.error ?? 'Failed to load emergencies',
              style: TextStyle(fontSize: 14, color: Colors.orange[600]),
              textAlign: TextAlign.center,
            ),
          ],
        ),
      );
    }

    if (activeEmergencies.isEmpty) {
      return Container(
        width: double.infinity,
        padding: const EdgeInsets.all(32.0),
        decoration: BoxDecoration(
          color: Colors.green[50],
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: Colors.green[200]!),
        ),
        child: Column(
          children: [
            Icon(
              Icons.check_circle_outline,
              size: 64,
              color: Colors.green[400],
            ),
            const SizedBox(height: 16),
            Text(
              'Sin Emergencias Activas',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
                color: Colors.green[700],
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Todo tranquilo por el momento',
              style: TextStyle(fontSize: 14, color: Colors.green[600]),
            ),
          ],
        ),
      );
    }

    return Column(
      children: activeEmergencies
          .map((emergency) => _buildEmergencyCard(context, emergency))
          .toList(),
    );
  }

  String _getEmergencyStatus(Emergency e) {
    if (!e.active) return 'finished';
    if (e.endServiceDateTime != null && e.reportFK == 0) return 'pending_report';
    if (e.arrivalDateTime != null) return 'inProgress';
    return 'pending';
  }

  Color _getTriageColor(int level) {
    switch (level) {
      case 1:
        return Colors.red;
      case 2:
        return Colors.orange;
      case 3:
        return Colors.amber[700]!;
      case 4:
        return Colors.green;
      case 5:
        return Colors.blue;
      default:
        return Colors.grey;
    }
  }

  String _getTriageLabel(int level) {
    switch (level) {
      case 1:
        return 'N1 · Resucitación';
      case 2:
        return 'N2 · Emergencia';
      case 3:
        return 'N3 · Urgencia';
      case 4:
        return 'N4 · Urgencia menor';
      case 5:
        return 'N5 · Sin urgencia';
      default:
        return level > 0 ? 'N$level' : 'Sin triage';
    }
  }

  Widget _buildStatusBadge(Emergency emergency) {
    final status = _getEmergencyStatus(emergency);
    late Color color;
    late String label;
    switch (status) {
      case 'pending':
        color = Colors.amber[700]!;
        label = 'EN CAMINO';
        break;
      case 'inProgress':
        color = Colors.blue[700]!;
        label = 'EN CURSO';
        break;
      default:
        color = Colors.red;
        label = 'ACTIVA';
    }
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Text(
        label,
        style: const TextStyle(
          color: Colors.white,
          fontWeight: FontWeight.bold,
          fontSize: 11,
        ),
      ),
    );
  }

  Widget _buildTriageChip(int level) {
    final color = _getTriageColor(level);
    final label = _getTriageLabel(level);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withValues(alpha: 0.4)),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 8,
            height: 8,
            decoration: BoxDecoration(color: color, shape: BoxShape.circle),
          ),
          const SizedBox(width: 6),
          Text(
            label,
            style: TextStyle(
              color: color,
              fontSize: 12,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildEmergencyCard(BuildContext context, Emergency emergency) {
    return Card(
      elevation: 4,
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: InkWell(
        onTap: () => context.push('/emergency/${emergency.id}'),
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Text(
                      emergency.callReason,
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  _buildStatusBadge(emergency),
                ],
              ),
              const SizedBox(height: 8),
              _buildTriageChip(emergency.triageLevel),
              const SizedBox(height: 8),
              Row(
                children: [
                  const Icon(Icons.location_on, size: 16, color: Colors.grey),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Text(
                      emergency.address,
                      style: const TextStyle(color: Colors.grey),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Row(
                children: [
                  const Icon(Icons.access_time, size: 16, color: Colors.grey),
                  const SizedBox(width: 4),
                  Text(
                    _formatDateTime(emergency.dateTime),
                    style: const TextStyle(color: Colors.grey),
                  ),
                ],
              ),
              if (emergency.patientName.isNotEmpty ||
                  emergency.patientLastname.isNotEmpty) ...[
                const SizedBox(height: 4),
                Row(
                  children: [
                    const Icon(Icons.person, size: 16, color: Colors.grey),
                    const SizedBox(width: 4),
                    Expanded(
                      child: Text(
                        '${emergency.patientName} ${emergency.patientLastname}',
                        style: const TextStyle(color: Colors.grey),
                      ),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildQuickActionsGrid(BuildContext context) {
    final pendingCount =
        context.watch<ReportsProvider>().pendingInsumosCount;

    final actions = [
      _ActionItem(
        title: 'Mi Inventario',
        icon: Icons.inventory_2_outlined,
        color: Colors.indigo,
        route: '/inventory',
      ),
      _ActionItem(
        title: 'Próximos Eventos',
        icon: Icons.event_outlined,
        color: Colors.teal,
        route: '/events',
      ),
      _ActionItem(
        title: 'Reportes',
        icon: Icons.description_outlined,
        color: Colors.deepOrange,
        route: '/reports',
        badge: pendingCount,
      ),
      _ActionItem(
        title: 'Voluntarios',
        icon: Icons.group_outlined,
        color: Colors.purple,
        route: '/volunteers',
      ),
      _ActionItem(
        title: 'Pedidos',
        icon: Icons.inventory_outlined,
        color: Colors.cyan.shade700,
        route: '/orders',
      ),
      _ActionItem(
        title: 'Perfil',
        icon: Icons.person_outlined,
        color: Colors.pink,
        route: '/profile',
      ),
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
        childAspectRatio: 1.1,
      ),
      itemCount: actions.length,
      itemBuilder: (context, index) {
        final action = actions[index];
        return _buildActionCard(context, action: action);
      },
    );
  }

  Widget _buildActionCard(BuildContext context, {required _ActionItem action}) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: InkWell(
        onTap: () => context.push(action.route),
        borderRadius: BorderRadius.circular(12),
        child: Stack(
          children: [
            Container(
              padding: const EdgeInsets.all(16.0),
              child: Center(
                child: Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(action.icon, size: 40, color: action.color),
                    const SizedBox(height: 8),
                    Text(
                      action.title,
                      textAlign: TextAlign.center,
                      style: const TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            if (action.badge > 0)
              Positioned(
                top: 8,
                right: 8,
                child: Container(
                  padding: const EdgeInsets.all(5),
                  decoration: const BoxDecoration(
                    color: Colors.red,
                    shape: BoxShape.circle,
                  ),
                  child: Text(
                    '${action.badge}',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  String _formatDateTime(DateTime dateTime) {
    final now = DateTime.now();
    final difference = now.difference(dateTime);

    if (difference.inMinutes < 1) {
      return 'Just now';
    } else if (difference.inMinutes < 60) {
      return '${difference.inMinutes}m ago';
    } else if (difference.inHours < 24) {
      return '${difference.inHours}h ago';
    } else {
      return '${dateTime.day}/${dateTime.month}/${dateTime.year}';
    }
  }
}

class _ActionItem {
  final String title;
  final IconData icon;
  final Color color;
  final String route;
  final int badge;

  const _ActionItem({
    required this.title,
    required this.icon,
    required this.color,
    required this.route,
    this.badge = 0,
  });
}
