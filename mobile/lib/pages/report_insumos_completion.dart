import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../data/models/inventory_instance_model.dart';
import '../data/models/item_model.dart';
import '../data/services/auth_service.dart';
import '../data/services/inventory_instance_service.dart';
import '../data/services/volunteer_service.dart';
import '../providers/reports_provider.dart';
import '../providers/user_provider.dart';

/// Per-instance consumption state for the form.
class _ConsumptionDraft {
  /// Amount in instance-native units. For volumetric items this is the
  /// absolute remaining quantity * fraction.
  double quantity;

  /// Used by `serialized_volumetric` to render the active chip.
  double? volumetricFraction;

  _ConsumptionDraft({this.quantity = 0, this.volumetricFraction});
}

class ReportInsumosCompletionPage extends StatefulWidget {
  const ReportInsumosCompletionPage({super.key, required this.reportId});

  final String reportId;

  @override
  State<ReportInsumosCompletionPage> createState() =>
      _ReportInsumosCompletionPageState();
}

class _ReportInsumosCompletionPageState
    extends State<ReportInsumosCompletionPage> {
  final _inventoryService = InventoryInstanceService(AuthService());
  final _volunteerService = VolunteerService(AuthService());
  final _institutionSearchController = TextEditingController();
  final Map<int, _ConsumptionDraft> _drafts = {};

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
                        style: TextStyle(
                            fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 8),
                      ..._ownInventory.map(_buildSelectableCard),
                      const SizedBox(height: 24),
                      const Text(
                        'Inventario de instituciones',
                        style: TextStyle(
                            fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _institutionSearchController,
                        decoration: const InputDecoration(
                          hintText: 'Buscar institución...',
                          prefixIcon: Icon(Icons.search),
                        ),
                        onChanged: (value) {
                          setState(
                              () => _institutionSearch = value.toLowerCase());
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
                        onPressed: _hasSelectedAny() && !_isSubmitting
                            ? () => _submit(reportId)
                            : null,
                        child: _isSubmitting
                            ? const SizedBox(
                                width: 20,
                                height: 20,
                                child:
                                    CircularProgressIndicator(strokeWidth: 2),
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

  bool _hasSelectedAny() => _drafts.values.any((d) => d.quantity > 0);

  Widget _buildSelectableCard(InventoryInstance instance) {
    final draft = _drafts[instance.id];
    final selected = draft != null && draft.quantity > 0;
    final mode =
        instance.item?.trackingMode ?? ItemTrackingMode.serializedSingle;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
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
                    _drafts[instance.id] = _initialDraftFor(instance);
                  } else {
                    _drafts.remove(instance.id);
                  }
                });
              },
            ),
            if (selected) _buildEditor(instance, mode),
          ],
        ),
      ),
    );
  }

  _ConsumptionDraft _initialDraftFor(InventoryInstance instance) {
    final mode =
        instance.item?.trackingMode ?? ItemTrackingMode.serializedSingle;
    switch (mode) {
      case ItemTrackingMode.serializedSingle:
        return _ConsumptionDraft(quantity: 1);
      case ItemTrackingMode.serializedPack:
      case ItemTrackingMode.bulk:
        final remaining = instance.remainingQuantity ?? 1;
        return _ConsumptionDraft(quantity: remaining > 0 ? 1 : 0);
      case ItemTrackingMode.serializedVolumetric:
        final remaining = instance.remainingQuantity ?? 0;
        return _ConsumptionDraft(
          quantity: remaining * 0.25,
          volumetricFraction: 0.25,
        );
      default:
        return _ConsumptionDraft(quantity: 1);
    }
  }

  Widget _buildEditor(InventoryInstance instance, String mode) {
    final unit = instance.item?.unitOfMeasure ?? 'unidad';
    final remaining = instance.remainingQuantity;

    switch (mode) {
      case ItemTrackingMode.serializedSingle:
        return Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            children: [
              Icon(Icons.check_circle, color: Colors.green.shade600, size: 18),
              const SizedBox(width: 8),
              Text('Marcado como usado (1 $unit)'),
            ],
          ),
        );

      case ItemTrackingMode.serializedPack:
      case ItemTrackingMode.bulk:
        return _buildIntegerStepper(instance, unit, remaining);

      case ItemTrackingMode.serializedVolumetric:
        return _buildVolumetricChips(instance, unit, remaining);

      default:
        return _buildIntegerStepper(instance, unit, remaining);
    }
  }

  Widget _buildIntegerStepper(
    InventoryInstance instance,
    String unit,
    double? remaining,
  ) {
    final draft = _drafts[instance.id]!;
    final maxQty = remaining ?? double.infinity;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      child: Row(
        children: [
          IconButton(
            icon: const Icon(Icons.remove_circle_outline),
            onPressed: draft.quantity > 1
                ? () {
                    setState(() => draft.quantity -= 1);
                  }
                : null,
          ),
          SizedBox(
            width: 60,
            child: Text(
              draft.quantity.toStringAsFixed(0),
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
            ),
          ),
          IconButton(
            icon: const Icon(Icons.add_circle_outline),
            onPressed: draft.quantity < maxQty
                ? () {
                    setState(() => draft.quantity += 1);
                  }
                : null,
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              remaining != null
                  ? 'de ${_formatQty(remaining)} $unit'
                  : unit,
              style: TextStyle(color: Colors.grey[700]),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildVolumetricChips(
    InventoryInstance instance,
    String unit,
    double? remaining,
  ) {
    final draft = _drafts[instance.id]!;
    final fractions = <(String, double)>[
      ('1/4', 0.25),
      ('1/2', 0.5),
      ('3/4', 0.75),
      ('Todo', 1.0),
    ];
    final r = remaining ?? 0;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Wrap(
            spacing: 8,
            children: fractions.map((entry) {
              final label = entry.$1;
              final fraction = entry.$2;
              final isSelected = draft.volumetricFraction == fraction;
              return ChoiceChip(
                label: Text(label),
                selected: isSelected,
                onSelected: (sel) {
                  if (!sel) return;
                  setState(() {
                    draft.volumetricFraction = fraction;
                    draft.quantity = r * fraction;
                  });
                },
              );
            }).toList(),
          ),
          const SizedBox(height: 6),
          Text(
            '≈ ${_formatQty(draft.quantity)} $unit de ${_formatQty(r)} $unit',
            style: TextStyle(color: Colors.grey[700], fontSize: 12),
          ),
        ],
      ),
    );
  }

  String _formatQty(double v) {
    if (v == v.roundToDouble()) return v.toStringAsFixed(0);
    return v
        .toStringAsFixed(2)
        .replaceAll(RegExp(r'0+$'), '')
        .replaceAll(RegExp(r'\.$'), '');
  }

  String _quantityUnitFor(InventoryInstance instance) {
    final unit = instance.item?.unitOfMeasure;
    if (unit != null && unit.isNotEmpty) return unit;
    return 'unit';
  }

  Future<void> _submit(int reportId) async {
    final items = <Map<String, dynamic>>[];
    for (final entry in _drafts.entries) {
      final draft = entry.value;
      if (draft.quantity <= 0) continue;
      items.add({
        'instanceFK': entry.key,
        'quantityConsumed': draft.quantity,
        'quantityUnit': _quantityUnitFor(_lookupInstance(entry.key)!),
      });
    }
    if (items.isEmpty) return;

    setState(() => _isSubmitting = true);
    try {
      await context
          .read<ReportsProvider>()
          .completeReportInsumos(reportId, items);
      if (!mounted) return;
      Navigator.of(context).pop();
    } catch (e) {
      _showError('No se pudo completar el pendiente: $e');
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  InventoryInstance? _lookupInstance(int id) {
    for (final inst in _ownInventory) {
      if (inst.id == id) return inst;
    }
    for (final inst in _institutionInventory) {
      if (inst.id == id) return inst;
    }
    return null;
  }

  void _showError(String message) {
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }
}
