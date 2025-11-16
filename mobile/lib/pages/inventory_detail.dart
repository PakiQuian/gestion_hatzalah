import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import '../data/models/inventory_instance_model.dart';
import '../data/services/inventory_instance_service.dart';
import '../data/services/auth_service.dart';
import '../providers/user_provider.dart';

class InventoryDetailPage extends StatefulWidget {
  final String instanceId;

  const InventoryDetailPage({
    super.key,
    required this.instanceId,
  });

  @override
  State<InventoryDetailPage> createState() => _InventoryDetailPageState();
}

class _InventoryDetailPageState extends State<InventoryDetailPage> {
  InventoryInstance? _instance;
  bool _isLoading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadInstance();
  }

  Future<void> _loadInstance() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final authService = AuthService();
      final inventoryService = InventoryInstanceService(authService);
      final id = int.parse(widget.instanceId);
      final instance = await inventoryService.getInventoryInstanceById(id);

      if (mounted) {
        setState(() {
          _instance = instance;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = 'Error al cargar el insumo: ${e.toString()}';
          _isLoading = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Detalle del Insumo'),
        ),
        body: const Center(
          child: CircularProgressIndicator(),
        ),
      );
    }

    if (_error != null || _instance == null) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Detalle del Insumo'),
        ),
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(32.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.error_outline, size: 64, color: Colors.red[300]),
                const SizedBox(height: 16),
                Text(
                  'Error',
                  style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.bold,
                    color: Colors.red[700],
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  _error ?? 'No se pudo cargar el insumo',
                  style: TextStyle(color: Colors.red[600]),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 24),
                ElevatedButton.icon(
                  onPressed: () {
                    context.pop();
                  },
                  icon: const Icon(Icons.arrow_back),
                  label: const Text('Volver'),
                ),
              ],
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Detalle del Insumo'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildStatusCard(_instance!),
            const SizedBox(height: 16),
            _buildItemInfoCard(_instance!),
            const SizedBox(height: 16),
            _buildIdentificationCard(_instance!),
            if (_instance!.expirationDate != null) ...[
              const SizedBox(height: 16),
              _buildExpirationCard(_instance!),
            ],
            if (_instance!.lastMaintenance != null ||
                _instance!.nextMaintenance != null) ...[
              const SizedBox(height: 16),
              _buildMaintenanceCard(_instance!),
            ],
            const SizedBox(height: 16),
            _buildSystemInfoCard(_instance!),
          ],
        ),
      ),
    );
  }

  Widget _buildStatusCard(InventoryInstance instance) {
    final statusColor = _getStatusColor(instance.status);
    final statusLabel = _getStatusLabel(instance.status);

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: statusColor.withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Icon(
                _getStatusIcon(instance.status),
                color: statusColor,
                size: 32,
              ),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Estado',
                    style: TextStyle(
                      fontSize: 14,
                      color: Colors.grey[600],
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    statusLabel,
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.bold,
                      color: statusColor,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildItemInfoCard(InventoryInstance instance) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.inventory_2, color: Colors.blue[700]),
                const SizedBox(width: 8),
                const Text(
                  'Información del Item',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              'Nombre',
              instance.item?.name ?? 'Sin nombre',
              Icons.label,
            ),
            if (instance.item?.itemCategory != null) ...[
              const SizedBox(height: 12),
              _buildInfoRow(
                'Categoría',
                instance.item!.itemCategory!.name,
                Icons.category,
              ),
            ],
            if (instance.item?.description != null &&
                instance.item!.description.isNotEmpty) ...[
              const SizedBox(height: 12),
              _buildInfoRow(
                'Descripción',
                instance.item!.description,
                Icons.description,
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildIdentificationCard(InventoryInstance instance) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.qr_code, color: Colors.purple[700]),
                const SizedBox(width: 8),
                const Text(
                  'Identificación',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              'Número de Lote',
              instance.lotNumber,
              Icons.tag,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Número de Serie',
              instance.serialNumber,
              Icons.confirmation_number,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildExpirationCard(InventoryInstance instance) {
    final expirationDate = instance.expirationDate!;
    final isExpired = expirationDate.isBefore(DateTime.now());
    final daysUntilExpiration = expirationDate.difference(DateTime.now()).inDays;
    final isExpiringSoon = daysUntilExpiration <= 30 && daysUntilExpiration > 0;

    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      color: isExpired
          ? Colors.red[50]
          : isExpiringSoon
              ? Colors.orange[50]
              : null,
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  Icons.calendar_today,
                  color: isExpired
                      ? Colors.red[700]
                      : isExpiringSoon
                          ? Colors.orange[700]
                          : Colors.green[700],
                ),
                const SizedBox(width: 8),
                const Text(
                  'Fecha de Vencimiento',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              'Fecha',
              _formatFullDate(expirationDate),
              Icons.event,
            ),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: isExpired
                    ? Colors.red[100]
                    : isExpiringSoon
                        ? Colors.orange[100]
                        : Colors.green[100],
                borderRadius: BorderRadius.circular(8),
              ),
              child: Row(
                children: [
                  Icon(
                    isExpired
                        ? Icons.warning
                        : isExpiringSoon
                            ? Icons.warning_amber
                            : Icons.check_circle,
                    color: isExpired
                        ? Colors.red[700]
                        : isExpiringSoon
                            ? Colors.orange[700]
                            : Colors.green[700],
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      isExpired
                          ? 'Vencido hace ${-daysUntilExpiration} días'
                          : isExpiringSoon
                              ? 'Vence en $daysUntilExpiration días'
                              : 'Válido',
                      style: TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: isExpired
                            ? Colors.red[700]
                            : isExpiringSoon
                                ? Colors.orange[700]
                                : Colors.green[700],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMaintenanceCard(InventoryInstance instance) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.build, color: Colors.orange[700]),
                const SizedBox(width: 8),
                const Text(
                  'Mantenimiento',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            if (instance.lastMaintenance != null) ...[
              _buildInfoRow(
                'Último Mantenimiento',
                _formatFullDate(instance.lastMaintenance!),
                Icons.history,
              ),
              const SizedBox(height: 12),
            ],
            if (instance.nextMaintenance != null) ...[
              _buildInfoRow(
                'Próximo Mantenimiento',
                _formatFullDate(instance.nextMaintenance!),
                Icons.schedule,
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildSystemInfoCard(InventoryInstance instance) {
    return Card(
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.info, color: Colors.grey[700]),
                const SizedBox(width: 8),
                const Text(
                  'Información del Sistema',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
            const Divider(height: 24),
            _buildInfoRow(
              'Creado el',
              _formatFullDate(instance.createdAt),
              Icons.add_circle_outline,
            ),
            const SizedBox(height: 12),
            _buildInfoRow(
              'Última Actualización',
              _formatFullDate(instance.updatedAt),
              Icons.update,
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value, IconData icon) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 20, color: Colors.grey[600]),
        const SizedBox(width: 8),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(
                  fontSize: 12,
                  color: Colors.grey[600],
                ),
              ),
              const SizedBox(height: 4),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'available':
        return Colors.green;
      case 'in_use':
        return Colors.blue;
      case 'maintenance':
        return Colors.orange;
      case 'expired':
        return Colors.red;
      case 'damaged':
        return Colors.red;
      default:
        return Colors.grey;
    }
  }

  String _getStatusLabel(String status) {
    switch (status) {
      case 'available':
        return 'Disponible';
      case 'in_use':
        return 'En Uso';
      case 'maintenance':
        return 'En Mantenimiento';
      case 'expired':
        return 'Vencido';
      case 'damaged':
        return 'Dañado';
      default:
        return status;
    }
  }

  IconData _getStatusIcon(String status) {
    switch (status) {
      case 'available':
        return Icons.check_circle;
      case 'in_use':
        return Icons.inventory;
      case 'maintenance':
        return Icons.build;
      case 'expired':
        return Icons.warning;
      case 'damaged':
        return Icons.error;
      default:
        return Icons.help;
    }
  }

  String _formatFullDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year} ${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}';
  }
}

