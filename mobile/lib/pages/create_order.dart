// Flutter imports:
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import '../data/models/headquarters_model.dart';
import '../data/models/item_model.dart';
import '../providers/orders_provider.dart';

class CreateOrderPage extends StatefulWidget {
  const CreateOrderPage({super.key});

  @override
  State<CreateOrderPage> createState() => _CreateOrderPageState();
}

class _CreateOrderPageState extends State<CreateOrderPage> {
  final _notesController = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<OrdersProvider>().resetDraft();
      context.read<OrdersProvider>().loadFormData();
    });
  }

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final provider = context.read<OrdersProvider>();
    provider.setNotes(_notesController.text.trim());
    final ok = await provider.submitDraft();
    if (!mounted) return;
    if (ok) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Pedido enviado correctamente'),
          backgroundColor: Colors.green,
        ),
      );
      context.pop();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(provider.error ?? 'Error al enviar el pedido'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  Future<void> _openAddItemSheet() async {
    final provider = context.read<OrdersProvider>();
    if (provider.items.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('No hay insumos disponibles')),
      );
      return;
    }
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) => _AddItemSheet(items: provider.items),
    );
  }

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<OrdersProvider>();

    if (provider.isLoading && provider.items.isEmpty) {
      return Scaffold(
        appBar: AppBar(title: const Text('Nuevo pedido')),
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Nuevo pedido')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _buildInfoCard(),
            const SizedBox(height: 16),
            _buildHqDropdown(provider),
            const SizedBox(height: 16),
            _buildCartSection(provider),
            const SizedBox(height: 16),
            _buildNotesField(),
            const SizedBox(height: 24),
            ElevatedButton.icon(
              onPressed: provider.canSubmit ? _submit : null,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              icon: provider.isSubmitting
                  ? const SizedBox(
                      width: 18,
                      height: 18,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        color: Colors.white,
                      ),
                    )
                  : const Icon(Icons.send),
              label: const Text(
                'Enviar pedido',
                style: TextStyle(fontSize: 16),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoCard() {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.blue[50],
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.blue[200]!),
      ),
      child: Row(
        children: [
          Icon(Icons.info_outline, color: Colors.blue[700], size: 20),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              'Elegí la sede y agregá los insumos que necesitás. '
              'Un admin revisará y completará el pedido.',
              style: TextStyle(color: Colors.blue[700], fontSize: 13),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildHqDropdown(OrdersProvider provider) {
    return DropdownButtonFormField<Headquarters>(
      value: provider.selectedHeadquarter,
      decoration: InputDecoration(
        labelText: 'Sede de origen',
        prefixIcon: const Icon(Icons.home_work_outlined),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
        ),
      ),
      hint: const Text('Seleccioná una sede'),
      items: provider.headquarters
          .map(
            (hq) => DropdownMenuItem(
              value: hq,
              child: Text(hq.name),
            ),
          )
          .toList(),
      onChanged: (v) => provider.setHeadquarter(v),
    );
  }

  Widget _buildNotesField() {
    return TextField(
      controller: _notesController,
      maxLines: 3,
      decoration: InputDecoration(
        labelText: 'Notas (opcional)',
        prefixIcon: const Icon(Icons.note_outlined),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(12),
        ),
      ),
    );
  }

  Widget _buildCartSection(OrdersProvider provider) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Text(
              'Insumos del pedido',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
            ),
            TextButton.icon(
              onPressed: _openAddItemSheet,
              icon: const Icon(Icons.add),
              label: const Text('Agregar'),
            ),
          ],
        ),
        const SizedBox(height: 8),
        if (provider.cart.isEmpty)
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.grey[100],
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.grey[300]!),
            ),
            child: Row(
              children: [
                Icon(Icons.shopping_cart_outlined, color: Colors.grey[500]),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    'Aún no agregaste insumos. Tocá "Agregar" para empezar.',
                    style: TextStyle(color: Colors.grey[700], fontSize: 13),
                  ),
                ),
              ],
            ),
          )
        else
          ...provider.cart.map(
            (l) => _CartLineCard(
              line: l,
              onIncrement: l.item.trackingMode ==
                      ItemTrackingMode.serializedSingle
                  ? null
                  : () => provider.updateCartLine(l.item.id, l.quantity + 1),
              onDecrement: () =>
                  provider.updateCartLine(l.item.id, l.quantity - 1),
              onRemove: () => provider.removeFromCart(l.item.id),
            ),
          ),
      ],
    );
  }
}

class _CartLineCard extends StatelessWidget {
  final OrderDraftLine line;
  final VoidCallback? onIncrement;
  final VoidCallback onDecrement;
  final VoidCallback onRemove;

  const _CartLineCard({
    required this.line,
    required this.onIncrement,
    required this.onDecrement,
    required this.onRemove,
  });

  @override
  Widget build(BuildContext context) {
    final unit = line.item.unitOfMeasure.isNotEmpty
        ? line.item.unitOfMeasure
        : 'unidad';
    return Card(
      elevation: 1,
      margin: const EdgeInsets.only(bottom: 8),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    line.item.name,
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Cantidad: ${line.quantity.toStringAsFixed(line.quantity == line.quantity.roundToDouble() ? 0 : 2)} $unit',
                    style: TextStyle(color: Colors.grey[700], fontSize: 12),
                  ),
                ],
              ),
            ),
            IconButton(
              icon: const Icon(Icons.remove_circle_outline),
              onPressed: onDecrement,
            ),
            IconButton(
              icon: const Icon(Icons.add_circle_outline),
              onPressed: onIncrement,
            ),
            IconButton(
              icon: const Icon(Icons.delete_outline, color: Colors.red),
              onPressed: onRemove,
            ),
          ],
        ),
      ),
    );
  }
}

class _AddItemSheet extends StatefulWidget {
  final List<Item> items;
  const _AddItemSheet({required this.items});

  @override
  State<_AddItemSheet> createState() => _AddItemSheetState();
}

class _AddItemSheetState extends State<_AddItemSheet> {
  Item? _selectedItem;
  final _qtyController = TextEditingController(text: '1');

  @override
  void dispose() {
    _qtyController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final mediaQuery = MediaQuery.of(context);
    final isSerialized = _selectedItem != null && _selectedItem!.trackingMode != ItemTrackingMode.bulk;
    final unit = isSerialized
        ? (_selectedItem!.containerUnit?.isNotEmpty == true ? _selectedItem!.containerUnit! : 'unidades')
        : (_selectedItem?.unitOfMeasure ?? 'unidad');
    return Padding(
      padding: EdgeInsets.only(
        bottom: mediaQuery.viewInsets.bottom + mediaQuery.padding.bottom + 16,
        left: 16,
        right: 16,
        top: 16,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text(
            'Agregar insumo',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 16),
          DropdownButtonFormField<Item>(
            value: _selectedItem,
            isExpanded: true,
            decoration: InputDecoration(
              labelText: 'Insumo',
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12),
              ),
            ),
            hint: const Text('Seleccioná un insumo'),
            items: widget.items
                .map(
                  (item) => DropdownMenuItem(
                    value: item,
                    child: Text(item.name, overflow: TextOverflow.ellipsis),
                  ),
                )
                .toList(),
            onChanged: (v) {
              setState(() {
                _selectedItem = v;
                if (v?.trackingMode == ItemTrackingMode.serializedSingle) {
                  _qtyController.text = '1';
                }
              });
            },
          ),
          const SizedBox(height: 12),
          if (_selectedItem?.trackingMode == ItemTrackingMode.serializedSingle)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.grey[400]!),
              ),
              child: Row(
                children: [
                  Icon(Icons.info_outline, size: 18, color: Colors.grey[600]),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Cantidad fija: 1 $unit (unidad individual)',
                      style: TextStyle(color: Colors.grey[700]),
                    ),
                  ),
                ],
              ),
            )
          else
            TextField(
              controller: _qtyController,
              keyboardType: _selectedItem?.trackingMode == ItemTrackingMode.bulk
                  ? const TextInputType.numberWithOptions(decimal: true)
                  : TextInputType.number,
              inputFormatters: [
                _selectedItem?.trackingMode == ItemTrackingMode.bulk
                    ? FilteringTextInputFormatter.allow(
                        RegExp(r'^\d*\.?\d{0,2}'))
                    : FilteringTextInputFormatter.digitsOnly,
              ],
              decoration: InputDecoration(
                labelText: 'Cantidad ($unit)',
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
            ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () => Navigator.of(context).pop(),
                  child: const Text('Cancelar'),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: ElevatedButton.icon(
                  icon: const Icon(Icons.add),
                  label: const Text('Agregar'),
                  onPressed: () {
                    final item = _selectedItem;
                    if (item == null) {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Elegí un insumo')),
                      );
                      return;
                    }
                    final double qty;
                    if (item.trackingMode == ItemTrackingMode.serializedSingle) {
                      qty = 1;
                    } else {
                      final parsed =
                          double.tryParse(_qtyController.text.trim());
                      if (parsed == null || parsed <= 0) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Ingresá una cantidad válida'),
                          ),
                        );
                        return;
                      }
                      qty = parsed;
                    }
                    context.read<OrdersProvider>().addToCart(item, qty);
                    Navigator.of(context).pop();
                  },
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
        ],
      ),
    );
  }
}
