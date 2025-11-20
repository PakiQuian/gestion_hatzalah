// Dart imports:
import 'dart:async';

// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import '../data/models/inventory_instance_model.dart';
import '../providers/inventory_provider.dart';
import '../providers/user_provider.dart';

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

    return ListView.builder(
      padding: const EdgeInsets.all(16.0),
      itemCount: instances.length,
      itemBuilder: (context, index) {
        final instance = instances[index];
        return _buildInventoryCard(context, instance);
      },
    );
  }

  Widget _buildInventoryCard(BuildContext context, InventoryInstance instance) {
    final statusColor = _getStatusColor(instance.status);
    final statusLabel = _getStatusLabel(instance.status);
    final isExpiringSoon = instance.expirationDate != null &&
        instance.expirationDate!.difference(DateTime.now()).inDays <= 30 &&
        instance.expirationDate!.difference(DateTime.now()).inDays > 0;
    final isExpired = instance.expirationDate != null &&
        instance.expirationDate!.isBefore(DateTime.now());

    return Card(
      elevation: 2,
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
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
                      isExpired
                          ? Icons.warning
                          : isExpiringSoon
                              ? Icons.warning_amber
                              : Icons.calendar_today,
                      size: 16,
                      color: isExpired
                          ? Colors.red
                          : isExpiringSoon
                              ? Colors.orange
                              : Colors.grey[600],
                    ),
                    const SizedBox(width: 4),
                    Expanded(
                      child: Text(
                        'Vence: ${_formatDate(instance.expirationDate!)}',
                        style: TextStyle(
                          color: isExpired
                              ? Colors.red
                              : isExpiringSoon
                                  ? Colors.orange
                                  : Colors.grey[700],
                          fontSize: 14,
                          fontWeight: isExpired || isExpiringSoon
                              ? FontWeight.w600
                              : FontWeight.normal,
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
        return 'DISPONIBLE';
      case 'in_use':
        return 'EN USO';
      case 'maintenance':
        return 'MANTENIMIENTO';
      case 'expired':
        return 'VENCIDO';
      case 'damaged':
        return 'DAÑADO';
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

