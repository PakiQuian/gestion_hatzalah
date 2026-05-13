// Dart imports:
import 'dart:async';

// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import '../data/models/inventory_instance_model.dart';
import '../data/models/item_model.dart';
import '../providers/inventory_provider.dart';
import '../providers/user_provider.dart';

const int kExpiryAlertDays = 30;

String _formatQty(double v) {
  if (v == v.roundToDouble()) return v.toStringAsFixed(0);
  return v.toStringAsFixed(2).replaceAll(RegExp(r'0+$'), '').replaceAll(RegExp(r'\.$'), '');
}

/// Mode-aware subtitle. Returns null when no measurement context exists.
String? buildStockSubtitle(InventoryInstance instance) {
  final item = instance.item;
  if (item == null) return null;
  final remaining = instance.remainingQuantity;
  final unit = item.unitOfMeasure.isNotEmpty ? item.unitOfMeasure : 'unidad';
  switch (item.trackingMode) {
    case ItemTrackingMode.serializedSingle:
      return 'Equipo (1 $unit)';
    case ItemTrackingMode.serializedPack:
      if (remaining == null) return null;
      final pack = item.packSize;
      if (pack != null && pack > 0) {
        return '${_formatQty(remaining)} / ${_formatQty(pack)} $unit';
      }
      return '${_formatQty(remaining)} $unit';
    case ItemTrackingMode.serializedVolumetric:
      if (remaining == null) return null;
      final pack = item.packSize;
      if (pack != null && pack > 0) {
        return '${_formatQty(remaining)} / ${_formatQty(pack)} $unit restantes';
      }
      return '${_formatQty(remaining)} $unit restantes';
    case ItemTrackingMode.bulk:
      if (remaining == null) return null;
      return '${_formatQty(remaining)} $unit';
    default:
      if (remaining == null) return null;
      return '${_formatQty(remaining)} $unit';
  }
}

class InventoryPage extends StatefulWidget {
  const InventoryPage({super.key});

  @override
  State<InventoryPage> createState() => _InventoryPageState();
}

class _InventoryPageState extends State<InventoryPage> {
  final TextEditingController _searchController = TextEditingController();
  bool _isSearching = false;
  Timer? _debounceTimer;
  bool _isSearchingLoading = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _initializeInventory();
    });
  }

  Future<void> _initializeInventory() async {
    final userProvider = context.read<UserProvider>();
    final inventoryProvider = context.read<InventoryProvider>();
    final user = userProvider.user;

    if (user != null) {
      // Load volunteer for the user
      await inventoryProvider.loadVolunteer(user.id);
      // Fetch inventory instances
      await inventoryProvider.fetchInstances();
    }
  }

  @override
  void dispose() {
    _debounceTimer?.cancel();
    _searchController.dispose();
    super.dispose();
  }

  void _onSearchChanged(String query) {
    setState(() {
      _isSearchingLoading = true;
    });

    _debounceTimer?.cancel();
    _debounceTimer = Timer(const Duration(milliseconds: 300), () async {
      await context.read<InventoryProvider>().search(query);
      if (mounted) {
        setState(() {
          _isSearchingLoading = false;
        });
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final inventoryProvider = context.watch<InventoryProvider>();
    final instances = inventoryProvider.instances;
    final isLoading = inventoryProvider.isLoading;
    final error = inventoryProvider.error;

    return Scaffold(
      appBar: AppBar(
        title: _isSearching
            ? Container(
                height: 48,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: Colors.grey[300]!),
                ),
                child: Row(
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(left: 12),
                      child: Icon(Icons.search, color: Colors.grey[600], size: 20),
                    ),
                    Expanded(
                      child: TextField(
                        controller: _searchController,
                        autofocus: true,
                        decoration: InputDecoration(
                          hintText: 'Buscar insumos...',
                          border: InputBorder.none,
                          enabledBorder: InputBorder.none,
                          focusedBorder: InputBorder.none,
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 14,
                          ),
                          hintStyle: TextStyle(color: Colors.grey[500], fontSize: 16),
                          isDense: true,
                        ),
                        style: const TextStyle(
                          color: Colors.black87,
                          fontSize: 16,
                          height: 1.0,
                        ),
                        onChanged: _onSearchChanged,
                      ),
                    ),
                    if (_isSearchingLoading)
                      const Padding(
                        padding: EdgeInsets.only(right: 12),
                        child: SizedBox(
                          width: 16,
                          height: 16,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        ),
                      ),
                  ],
                ),
              )
            : const Text('Mi Inventario'),
        actions: [
          if (!_isSearching)
            IconButton(
              icon: const Icon(Icons.search),
              onPressed: () {
                setState(() {
                  _isSearching = true;
                });
              },
            )
          else
            IconButton(
              icon: const Icon(Icons.close),
              onPressed: () {
                _debounceTimer?.cancel();
                setState(() {
                  _isSearching = false;
                  _isSearchingLoading = false;
                  _searchController.clear();
                });
                context.read<InventoryProvider>().search('');
              },
            ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => inventoryProvider.refresh(),
        child: _buildBody(isLoading, error, instances),
      ),
    );
  }

  Widget _buildBody(bool isLoading, String? error, List<InventoryInstance> instances) {
    if (isLoading && instances.isEmpty) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.all(32.0),
          child: CircularProgressIndicator(),
        ),
      );
    }

    if (error != null && instances.isEmpty) {
      return Center(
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
                error,
                style: TextStyle(color: Colors.red[600]),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 24),
              ElevatedButton.icon(
                onPressed: () => context.read<InventoryProvider>().refresh(),
                icon: const Icon(Icons.refresh),
                label: const Text('Reintentar'),
              ),
            ],
          ),
        ),
      );
    }

    if (instances.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.inventory_2_outlined, size: 64, color: Colors.grey[400]),
              const SizedBox(height: 16),
              Text(
                'Sin insumos asignados',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                  color: Colors.grey[700],
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'No tienes insumos asignados en este momento',
                style: TextStyle(color: Colors.grey[600]),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      );
    }

    final lowStockInstances = instances.where((i) => i.isLowStock).toList();

    return ListView.builder(
      padding: const EdgeInsets.all(16.0),
      itemCount: instances.length + (lowStockInstances.isNotEmpty ? 1 : 0),
      itemBuilder: (context, index) {
        if (lowStockInstances.isNotEmpty) {
          if (index == 0) {
            return _buildLowStockBanner(lowStockInstances);
          }
          final instance = instances[index - 1];
          return _buildInventoryCard(context, instance);
        }
        final instance = instances[index];
        return _buildInventoryCard(context, instance);
      },
    );
  }

  Widget _buildLowStockBanner(List<InventoryInstance> lowStock) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.orange.shade50,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.orange.shade300),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(Icons.warning_amber_rounded, color: Colors.orange.shade700),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Stock bajo',
                  style: TextStyle(
                    fontWeight: FontWeight.bold,
                    color: Colors.orange.shade900,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  '${lowStock.length} insumo${lowStock.length == 1 ? '' : 's'} por debajo del umbral. '
                  'Considerá solicitar reposición.',
                  style: TextStyle(color: Colors.orange.shade900, fontSize: 13),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInventoryCard(BuildContext context, InventoryInstance instance) {
    final statusColor = _getStatusColor(instance.status);
    final statusLabel = _getStatusLabel(instance.status);
    final isExpiringSoon = instance.expirationDate != null &&
        instance.expirationDate!.difference(DateTime.now()).inDays <= kExpiryAlertDays &&
        instance.expirationDate!.difference(DateTime.now()).inDays > 0;
    final isExpired = instance.expirationDate != null &&
        instance.expirationDate!.isBefore(DateTime.now());
    final isLowStock = instance.isLowStock;
    final isAlerted = isExpiringSoon || isExpired || isLowStock;
    final stockSubtitle = buildStockSubtitle(instance);

    return Card(
      elevation: 2,
      margin: const EdgeInsets.only(bottom: 12),
      color: isAlerted ? Colors.red.shade50 : null,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: isAlerted ? BorderSide(color: Colors.red.shade200) : BorderSide.none,
      ),
      child: InkWell(
        onTap: () {
          context.push('/inventory/${instance.id}');
        },
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          instance.item?.name ?? 'Sin nombre',
                          style: const TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        if (instance.item?.itemCategory != null) ...[
                          const SizedBox(height: 4),
                          Text(
                            instance.item!.itemCategory!.name,
                            style: TextStyle(
                              fontSize: 14,
                              color: Colors.grey[600],
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 6,
                    ),
                    decoration: BoxDecoration(
                      color: statusColor,
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      statusLabel,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                      ),
                    ),
                  ),
                ],
              ),
              if (stockSubtitle != null) ...[
                const SizedBox(height: 8),
                Row(
                  children: [
                    Icon(
                      Icons.inventory,
                      size: 16,
                      color: isLowStock ? Colors.orange.shade700 : Colors.grey[600],
                    ),
                    const SizedBox(width: 4),
                    Expanded(
                      child: Text(
                        stockSubtitle,
                        style: TextStyle(
                          color: isLowStock ? Colors.orange.shade900 : Colors.grey[800],
                          fontSize: 14,
                          fontWeight: isLowStock ? FontWeight.w600 : FontWeight.w500,
                        ),
                      ),
                    ),
                    if (isLowStock)
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 2,
                        ),
                        decoration: BoxDecoration(
                          color: Colors.orange.shade100,
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: Colors.orange.shade400),
                        ),
                        child: Text(
                          'BAJO',
                          style: TextStyle(
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                            color: Colors.orange.shade900,
                          ),
                        ),
                      ),
                  ],
                ),
              ],
              const SizedBox(height: 12),
              Row(
                children: [
                  Icon(Icons.qr_code, size: 16, color: Colors.grey[600]),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Text(
                      'Lote: ${instance.lotNumber}',
                      style: TextStyle(color: Colors.grey[700], fontSize: 14),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Row(
                children: [
                  Icon(Icons.tag, size: 16, color: Colors.grey[600]),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Text(
                      'Serie: ${instance.serialNumber}',
                      style: TextStyle(color: Colors.grey[700], fontSize: 14),
                    ),
                  ),
                ],
              ),
              if (instance.expirationDate != null) ...[
                const SizedBox(height: 4),
                Row(
                  children: [
                    Icon(
                      isAlerted ? Icons.warning : Icons.calendar_today,
                      size: 16,
                      color: isAlerted ? Colors.red : Colors.grey[600],
                    ),
                    const SizedBox(width: 4),
                    Expanded(
                      child: Text(
                        'Vence: ${_formatDate(instance.expirationDate!)}',
                        style: TextStyle(
                          color: isAlerted ? Colors.red : Colors.grey[700],
                          fontSize: 14,
                          fontWeight: isAlerted ? FontWeight.w600 : FontWeight.normal,
                        ),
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

  Color _getStatusColor(String status) {
    switch (status) {
      case 'available':
        return Colors.green;
      case 'partially_used':
        return Colors.blue;
      case 'in_use':
        return Colors.blue;
      case 'in_transit':
        return Colors.indigo;
      case 'maintenance':
        return Colors.orange;
      case 'depleted':
      case 'empty':
      case 'consumed':
        return Colors.grey;
      case 'expired':
      case 'damaged':
        return Colors.red;
      case 'discarded':
        return Colors.red.shade300;
      default:
        return Colors.grey;
    }
  }

  String _getStatusLabel(String status) {
    switch (status) {
      case 'available':
        return 'DISPONIBLE';
      case 'partially_used':
        return 'PARCIAL';
      case 'in_use':
        return 'EN USO';
      case 'in_transit':
        return 'EN TRÁNSITO';
      case 'maintenance':
        return 'MANTENIMIENTO';
      case 'depleted':
        return 'AGOTADO';
      case 'empty':
        return 'VACÍO';
      case 'consumed':
        return 'USADO';
      case 'expired':
        return 'VENCIDO';
      case 'damaged':
        return 'DAÑADO';
      case 'discarded':
        return 'DESCARTADO';
      default:
        return status.toUpperCase();
    }
  }

  String _formatDate(DateTime date) {
    final now = DateTime.now();
    final difference = date.difference(now);

    if (difference.inDays < 0) {
      return 'Vencido hace ${(-difference.inDays)} días';
    } else if (difference.inDays == 0) {
      return 'Vence hoy';
    } else if (difference.inDays == 1) {
      return 'Vence mañana';
    } else if (difference.inDays < 30) {
      return 'Vence en ${difference.inDays} días';
    } else {
      return '${date.day}/${date.month}/${date.year}';
    }
  }
}

