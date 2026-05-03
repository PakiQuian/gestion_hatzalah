import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../data/models/inventory_instance_model.dart';
import '../data/services/auth_service.dart';
import '../data/services/inventory_instance_service.dart';
import '../data/services/volunteer_service.dart';
import '../providers/reports_provider.dart';
import '../providers/user_provider.dart';

class ReportInsumosCompletionPage extends StatefulWidget {
  const ReportInsumosCompletionPage({super.key, required this.reportId});

  final String reportId;

  @override
  State<ReportInsumosCompletionPage> createState() =>
      _ReportInsumosCompletionPageState();
}

class _ReportInsumosCompletionPageState extends State<ReportInsumosCompletionPage> {
  final _inventoryService = InventoryInstanceService(AuthService());
  final _volunteerService = VolunteerService(AuthService());
  final _institutionSearchController = TextEditingController();
  final Map<int, TextEditingController> _amountControllers = {};
  final Map<int, InventoryInstance> _selectedInstances = {};

  bool _isLoading = true;
  bool _isSubmitting = false;
  int? _volunteerId;
  List<InventoryInstance> _ownInventory = [];
  List<InventoryInstance> _institutionInventory = [];
  String _institutionSearch = '';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _loadData();
    });
  }

  Future<void> _loadData() async {
    setState(() => _isLoading = true);
    try {
      final user = context.read<UserProvider>().user;
      if (user == null) return;
      final volunteer = await _volunteerService.getVolunteerByUserFK(user.id);
      if (volunteer == null) {
        _volunteerId = null;
        _ownInventory = [];
        _institutionInventory = [];
        return;
      }
      final instances = await _inventoryService.getInventoryInstances();
      _volunteerId = volunteer.id;
      _ownInventory = instances
          .where((i) => i.volunteerFK == volunteer.id)
          .toList();
      _institutionInventory = instances
          .where((i) => i.institutionFK != null)
          .toList();
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  void dispose() {
    _institutionSearchController.dispose();
    for (final controller in _amountControllers.values) {
      controller.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final reportId = int.tryParse(widget.reportId);
    if (reportId == null) {
      return const Scaffold(body: Center(child: Text('Reporte inválido')));
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Completar insumos usados')),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                Expanded(
                  child: ListView(
                    padding: const EdgeInsets.all(16),
                    children: [
                      const Text(
                        'Mi mochila',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 8),
                      ..._ownInventory.map(_buildSelectableCard),
                      const SizedBox(height: 24),
                      const Text(
                        'Inventario de instituciones',
                        style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _institutionSearchController,
                        decoration: const InputDecoration(
                          hintText: 'Buscar institución...',
                          prefixIcon: Icon(Icons.search),
                        ),
                        onChanged: (value) {
                          setState(() => _institutionSearch = value.toLowerCase());
                        },
                      ),
                      const SizedBox(height: 8),
                      ..._institutionInventory
                          .where((i) {
                            if (_institutionSearch.isEmpty) return true;
                            final name =
                                (i.institution?.name ?? '').toLowerCase();
                            return name.contains(_institutionSearch);
                          })
                          .map(_buildSelectableCard),
                    ],
                  ),
                ),
                SafeArea(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed:
                            _selectedInstances.isEmpty || _isSubmitting ? null : () => _submit(reportId),
                        child: _isSubmitting
                            ? const SizedBox(
                                width: 20,
                                height: 20,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Text('Marcar insumos completados'),
                      ),
                    ),
                  ),
                ),
              ],
            ),
    );
  }

  Widget _buildSelectableCard(InventoryInstance instance) {
    final selected = _selectedInstances.containsKey(instance.id);
    final amountController =
        _amountControllers.putIfAbsent(instance.id, () => TextEditingController());
    final isMedication = _isMedication(instance);
    final isDivisible = _isDivisible(instance);

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            CheckboxListTile(
              value: selected,
              title: Text(instance.item?.name ?? 'Insumo #${instance.id}'),
              subtitle: Text(
                instance.institution?.name ??
                    (instance.volunteerFK == _volunteerId
                        ? 'Mi inventario'
                        : 'Sin institución'),
              ),
              onChanged: (value) {
                setState(() {
                  if (value == true) {
                    _selectedInstances[instance.id] = instance;
                  } else {
                    _selectedInstances.remove(instance.id);
                  }
                });
              },
            ),
            if (selected)
              TextField(
                controller: amountController,
                keyboardType: const TextInputType.numberWithOptions(decimal: true),
                decoration: InputDecoration(
                  labelText: isMedication
                      ? 'Cantidad (pastillas)'
                      : isDivisible
                          ? 'Cantidad fraccionable'
                          : 'Cantidad',
                  hintText: isMedication ? 'Solo enteros' : 'Ej: 0.5, 1, 2',
                ),
              ),
          ],
        ),
      ),
    );
  }

  bool _isMedication(InventoryInstance instance) {
    final category = instance.item?.itemCategory?.name.toLowerCase() ?? '';
    return category.contains('med');
  }

  bool _isDivisible(InventoryInstance instance) {
    final category = instance.item?.itemCategory?.name.toLowerCase() ?? '';
    return category.contains('sol') ||
        category.contains('liqu') ||
        category.contains('insumo');
  }

  Future<void> _submit(int reportId) async {
    final items = <Map<String, dynamic>>[];
    for (final entry in _selectedInstances.entries) {
      final amountRaw = _amountControllers[entry.key]?.text.trim() ?? '';
      final amount = double.tryParse(amountRaw);
      if (amount == null || amount <= 0) {
        _showError('Ingresá una cantidad válida para todos los insumos seleccionados.');
        return;
      }

      if (_isMedication(entry.value) && amount % 1 != 0) {
        _showError('Los medicamentos deben cargarse en cantidad entera.');
        return;
      }

      items.add({
        'instanceFK': entry.key,
        'quantityConsumed': amount,
        'quantityUnit': _isMedication(entry.value) ? 'pill' : 'unit',
      });
    }

    setState(() => _isSubmitting = true);
    try {
      await context.read<ReportsProvider>().completeReportInsumos(reportId, items);
      if (!mounted) return;
      Navigator.of(context).pop();
    } catch (e) {
      _showError('No se pudo completar el pendiente: $e');
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }
}
