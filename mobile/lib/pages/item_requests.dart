// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import '../data/models/item_request_model.dart';
import '../providers/inventory_provider.dart';
import '../providers/item_request_provider.dart';
import '../providers/user_provider.dart';

class ItemRequestsPage extends StatefulWidget {
  const ItemRequestsPage({super.key});

  @override
  State<ItemRequestsPage> createState() => _ItemRequestsPageState();
}

class _ItemRequestsPageState extends State<ItemRequestsPage> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _load());
  }

  Future<void> _load() async {
    final userProvider = context.read<UserProvider>();
    final inventoryProvider = context.read<InventoryProvider>();
    final provider = context.read<ItemRequestProvider>();

    // Load volunteer if not already loaded
    if (inventoryProvider.currentVolunteer == null && userProvider.user != null) {
      await inventoryProvider.loadVolunteer(userProvider.user!.id);
    }

    final volunteer = inventoryProvider.currentVolunteer;
    if (volunteer != null) {
      await provider.loadRequests(volunteer.id);
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<ItemRequestProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Mis Pedidos'),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          await context.push('/item-requests/crear');
          _load();
        },
        icon: const Icon(Icons.add),
        label: const Text('Nuevo pedido'),
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: _buildBody(provider),
      ),
    );
  }

  Widget _buildBody(ItemRequestProvider provider) {
    if (provider.isLoading && provider.requests.isEmpty) {
      return const Center(child: CircularProgressIndicator());
    }

    if (provider.error != null && provider.requests.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.error_outline, size: 64, color: Colors.red[300]),
              const SizedBox(height: 16),
              Text(
                provider.error!,
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.red[600]),
              ),
              const SizedBox(height: 24),
              ElevatedButton.icon(
                onPressed: _load,
                icon: const Icon(Icons.refresh),
                label: const Text('Reintentar'),
              ),
            ],
          ),
        ),
      );
    }

    if (provider.requests.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.inbox_outlined, size: 64, color: Colors.grey[400]),
              const SizedBox(height: 16),
              Text(
                'Sin pedidos',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                  color: Colors.grey[700],
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'Todavía no realizaste ningún pedido de reposición',
                textAlign: TextAlign.center,
                style: TextStyle(color: Colors.grey[600]),
              ),
            ],
          ),
        ),
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: provider.requests.length,
      itemBuilder: (context, index) =>
          _buildCard(provider.requests[index]),
    );
  }

  Widget _buildCard(ItemRequest request) {
    final isReady = request.isReady;

    return Card(
      elevation: 2,
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    request.item?.name ?? 'Insumo #${request.itemFK}',
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: isReady ? Colors.green : Colors.orange,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    isReady ? 'LISTO' : 'PENDIENTE',
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.bold,
                      fontSize: 11,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Icon(Icons.home_work_outlined, size: 16, color: Colors.grey[600]),
                const SizedBox(width: 4),
                Text(
                  request.sourceHeadquarter?.name ??
                      'Sede #${request.sourceHeadquarterFK}',
                  style: TextStyle(color: Colors.grey[700]),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Row(
              children: [
                Icon(Icons.production_quantity_limits, size: 16, color: Colors.grey[600]),
                const SizedBox(width: 4),
                Text(
                  'Cantidad: ${request.quantity}',
                  style: TextStyle(color: Colors.grey[700]),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Row(
              children: [
                Icon(Icons.calendar_today, size: 16, color: Colors.grey[600]),
                const SizedBox(width: 4),
                Text(
                  _formatDate(request.requestDate),
                  style: TextStyle(color: Colors.grey[700]),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  String _formatDate(DateTime date) {
    return '${date.day.toString().padLeft(2, '0')}/'
        '${date.month.toString().padLeft(2, '0')}/'
        '${date.year}';
  }
}
