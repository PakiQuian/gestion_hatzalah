// Flutter imports:
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

// Package imports:
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

// Project imports:
import '../data/models/headquarters_model.dart';
import '../data/models/item_model.dart';
import '../providers/inventory_provider.dart';
import '../providers/item_request_provider.dart';
import '../providers/user_provider.dart';

class CreateItemRequestPage extends StatefulWidget {
  const CreateItemRequestPage({super.key});

  @override
  State<CreateItemRequestPage> createState() => _CreateItemRequestPageState();
}

class _CreateItemRequestPageState extends State<CreateItemRequestPage> {
  final _formKey = GlobalKey<FormState>();
  final _quantityController = TextEditingController();

  Item? _selectedItem;
  Headquarters? _selectedHeadquarter;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _init());
  }

  Future<void> _init() async {
    final userProvider = context.read<UserProvider>();
    final inventoryProvider = context.read<InventoryProvider>();

    // Load volunteer if not already loaded
    if (inventoryProvider.currentVolunteer == null && userProvider.user != null) {
      await inventoryProvider.loadVolunteer(userProvider.user!.id);
    }

    if (mounted) {
      context.read<ItemRequestProvider>().loadFormData();
    }
  }

  @override
  void dispose() {
    _quantityController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    final inventoryProvider = context.read<InventoryProvider>();
    final provider = context.read<ItemRequestProvider>();
    final volunteer = inventoryProvider.currentVolunteer;

    if (volunteer == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('No se encontró tu perfil de voluntario'),
          backgroundColor: Colors.red,
        ),
      );
      return;
    }

    final success = await provider.createRequest(
      volunteerFK: volunteer.id,
      headquarterFK: _selectedHeadquarter!.id,
      itemFK: _selectedItem!.id,
      quantity: int.parse(_quantityController.text.trim()),
    );

    if (!mounted) return;

    if (success) {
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

  @override
  Widget build(BuildContext context) {
    final provider = context.watch<ItemRequestProvider>();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Nuevo pedido'),
      ),
      body: provider.isLoading
          ? const Center(child: CircularProgressIndicator())
          : SingleChildScrollView(
              padding: const EdgeInsets.all(16),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    // Info card
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: Colors.blue[50],
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: Colors.blue[200]!),
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.info_outline,
                              color: Colors.blue[700], size: 20),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              'Elegí el insumo, la sede desde donde querés recibirlo y la cantidad.',
                              style: TextStyle(
                                  color: Colors.blue[700], fontSize: 13),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 24),

                    // Item dropdown
                    DropdownButtonFormField<Item>(
                      value: _selectedItem,
                      decoration: InputDecoration(
                        labelText: 'Insumo',
                        prefixIcon: const Icon(Icons.medical_services_outlined),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      hint: const Text('Seleccioná un insumo'),
                      items: provider.items
                          .map(
                            (item) => DropdownMenuItem(
                              value: item,
                              child: Text(item.name),
                            ),
                          )
                          .toList(),
                      onChanged: (value) =>
                          setState(() => _selectedItem = value),
                      validator: (value) =>
                          value == null ? 'Seleccioná un insumo' : null,
                    ),
                    const SizedBox(height: 16),

                    // Headquarters dropdown
                    DropdownButtonFormField<Headquarters>(
                      value: _selectedHeadquarter,
                      decoration: InputDecoration(
                        labelText: 'Sede',
                        prefixIcon:
                            const Icon(Icons.home_work_outlined),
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
                      onChanged: (value) =>
                          setState(() => _selectedHeadquarter = value),
                      validator: (value) =>
                          value == null ? 'Seleccioná una sede' : null,
                    ),
                    const SizedBox(height: 16),

                    // Quantity field
                    TextFormField(
                      controller: _quantityController,
                      decoration: InputDecoration(
                        labelText: 'Cantidad',
                        prefixIcon: const Icon(
                            Icons.production_quantity_limits),
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      keyboardType: TextInputType.number,
                      inputFormatters: [
                        FilteringTextInputFormatter.digitsOnly,
                      ],
                      validator: (value) {
                        if (value == null || value.trim().isEmpty) {
                          return 'Ingresá una cantidad';
                        }
                        final n = int.tryParse(value.trim());
                        if (n == null || n <= 0) {
                          return 'La cantidad debe ser mayor a 0';
                        }
                        return null;
                      },
                    ),
                    const SizedBox(height: 32),

                    // Submit button
                    ElevatedButton(
                      onPressed: provider.isSubmitting ? null : _submit,
                      style: ElevatedButton.styleFrom(
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: provider.isSubmitting
                          ? const SizedBox(
                              height: 20,
                              width: 20,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : const Text(
                              'Enviar pedido',
                              style: TextStyle(fontSize: 16),
                            ),
                    ),
                  ],
                ),
              ),
            ),
    );
  }
}
