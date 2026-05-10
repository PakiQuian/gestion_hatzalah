// Flutter imports:
import 'package:flutter/material.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import '../data/models/order_model.dart';
import '../providers/orders_provider.dart';

class MyOrdersPage extends StatefulWidget {
  const MyOrdersPage({super.key});

  @override
  State<MyOrdersPage> createState() => _MyOrdersPageState();
}

class _MyOrdersPageState extends State<MyOrdersPage> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<OrdersProvider>().loadMyOrders();
    });
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<OrdersProvider>();

    return Scaffold(
      appBar: AppBar(title: const Text('Mis Pedidos')),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () async {
          await context.push('/orders/crear');
          if (!mounted) return;
          await context.read<OrdersProvider>().loadMyOrders();
        },
        icon: const Icon(Icons.add),
        label: const Text('Nuevo pedido'),
      ),
      body: RefreshIndicator(
        onRefresh: () => provider.loadMyOrders(),
        child: _buildBody(provider),
      ),
    );
  }

  Widget _buildBody(OrdersProvider provider) {
    if (provider.isLoadingMyOrders && provider.myOrders.isEmpty) {
      return const Center(child: CircularProgressIndicator());
    }
    if (provider.error != null && provider.myOrders.isEmpty) {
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
                onPressed: () => provider.loadMyOrders(),
                icon: const Icon(Icons.refresh),
                label: const Text('Reintentar'),
              ),
            ],
          ),
        ),
      );
    }
    if (provider.myOrders.isEmpty) {
      return ListView(
        children: [
          const SizedBox(height: 80),
          Icon(
            Icons.inbox_outlined,
            size: 64,
            color: Colors.grey[400],
          ),
          const SizedBox(height: 16),
          Center(
            child: Text(
              'Sin pedidos',
              style: TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.bold,
                color: Colors.grey[700],
              ),
            ),
          ),
          const SizedBox(height: 8),
          Center(
            child: Text(
              'Todavía no realizaste ningún pedido de reposición',
              textAlign: TextAlign.center,
              style: TextStyle(color: Colors.grey[600]),
            ),
          ),
        ],
      );
    }

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: provider.myOrders.length,
      itemBuilder: (context, index) =>
          _buildCard(provider.myOrders[index]),
    );
  }

  Widget _buildCard(OrderModel order) {
    final color = _statusColor(order.status);
    final label = _statusLabel(order.status);
    final isRejected = order.status == OrderStatus.rejected;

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
                Text(
                  'Pedido #${order.id}',
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 4,
                  ),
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
                ),
              ],
            ),
            const SizedBox(height: 8),
            if (order.sourceHeadquarter != null)
              Row(
                children: [
                  Icon(Icons.home_work_outlined,
                      size: 16, color: Colors.grey[600]),
                  const SizedBox(width: 4),
                  Expanded(
                    child: Text(
                      order.sourceHeadquarter!.name,
                      style: TextStyle(color: Colors.grey[700]),
                    ),
                  ),
                ],
              ),
            const SizedBox(height: 4),
            Row(
              children: [
                Icon(Icons.list_alt, size: 16, color: Colors.grey[600]),
                const SizedBox(width: 4),
                Text(
                  '${order.lines.length} insumo${order.lines.length == 1 ? '' : 's'}',
                  style: TextStyle(color: Colors.grey[700]),
                ),
              ],
            ),
            if (order.requestedAt != null) ...[
              const SizedBox(height: 4),
              Row(
                children: [
                  Icon(Icons.calendar_today,
                      size: 16, color: Colors.grey[600]),
                  const SizedBox(width: 4),
                  Text(
                    _formatDate(order.requestedAt!),
                    style: TextStyle(color: Colors.grey[700]),
                  ),
                ],
              ),
            ],
            if (order.lines.isNotEmpty) ...[
              const SizedBox(height: 12),
              const Divider(height: 1),
              const SizedBox(height: 8),
              ...order.lines.map(_buildLineRow),
            ],
            if (isRejected && (order.decisionReason ?? '').isNotEmpty) ...[
              const SizedBox(height: 12),
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: Colors.red.shade50,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: Colors.red.shade200),
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(Icons.cancel_outlined,
                        size: 18, color: Colors.red.shade700),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Motivo del rechazo',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              color: Colors.red.shade900,
                              fontSize: 12,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            order.decisionReason!,
                            style: TextStyle(
                              color: Colors.red.shade900,
                              fontSize: 13,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildLineRow(OrderLineModel line) {
    final name = line.item?.name ?? 'Insumo #${line.itemFK}';
    final unit = line.unitOfMeasureSnapshot.isNotEmpty
        ? line.unitOfMeasureSnapshot
        : 'unidad';
    final fulfilledQty = line.fulfillments.fold<double>(
      0,
      (acc, f) => acc + f.quantityTransferred,
    );
    final qtyStr = line.requestedQuantity ==
            line.requestedQuantity.roundToDouble()
        ? line.requestedQuantity.toStringAsFixed(0)
        : line.requestedQuantity.toStringAsFixed(2);
    final fulfilledStr =
        fulfilledQty == fulfilledQty.roundToDouble()
            ? fulfilledQty.toStringAsFixed(0)
            : fulfilledQty.toStringAsFixed(2);
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Icon(Icons.fiber_manual_record, size: 8, color: Colors.grey),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  name,
                  style: const TextStyle(fontWeight: FontWeight.w500),
                ),
                Text(
                  fulfilledQty > 0
                      ? 'Solicitado: $qtyStr $unit · Entregado: $fulfilledStr $unit'
                      : 'Solicitado: $qtyStr $unit',
                  style: TextStyle(color: Colors.grey[700], fontSize: 12),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Color _statusColor(String status) {
    switch (status) {
      case OrderStatus.pending:
        return Colors.orange;
      case OrderStatus.approved:
        return Colors.blue;
      case OrderStatus.rejected:
        return Colors.red;
      case OrderStatus.fulfilled:
        return Colors.purple;
      case OrderStatus.delivered:
        return Colors.green;
      case OrderStatus.cancelled:
        return Colors.grey;
      default:
        return Colors.grey;
    }
  }

  String _statusLabel(String status) {
    switch (status) {
      case OrderStatus.pending:
        return 'PENDIENTE';
      case OrderStatus.approved:
        return 'APROBADO';
      case OrderStatus.rejected:
        return 'RECHAZADO';
      case OrderStatus.fulfilled:
        return 'CUMPLIDO';
      case OrderStatus.delivered:
        return 'ENTREGADO';
      case OrderStatus.cancelled:
        return 'CANCELADO';
      default:
        return status.toUpperCase();
    }
  }

  String _formatDate(DateTime date) {
    return '${date.day.toString().padLeft(2, '0')}/'
        '${date.month.toString().padLeft(2, '0')}/'
        '${date.year}';
  }
}
