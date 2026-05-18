import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../data/models/institution_model.dart';
import '../data/models/inventory_instance_model.dart';
import '../data/models/item_model.dart';
import '../data/services/auth_service.dart';
import '../data/services/institution_service.dart';
import '../data/services/inventory_instance_service.dart';
import '../providers/reports_provider.dart';

class _ConsumptionDraft {
  double quantity;
  double? volumetricFraction;

  _ConsumptionDraft({this.quantity = 0, this.volumetricFraction});
}

class _InstitutionSection {
  final Institution institution;
  bool isExpanded = false;
  bool isLoading = false;
  String? error;
  List<InventoryInstance> items = [];

  _InstitutionSection(this.institution);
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
  final _institutionService = InstitutionService(AuthService());

  bool _isLoadingOwn = true;
  bool _isSubmitting = false;
  bool _ownExpanded = false;
  List<InventoryInstance> _ownInventory = [];
  final List<_InstitutionSection> _sections = [];
  final Map<int, _ConsumptionDraft> _drafts = {};

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _loadOwnInventory());
  }

  Future<void> _loadOwnInventory() async {
    setState(() => _isLoadingOwn = true);
    try {
      final instances = await _inventoryService.getMyInventoryInstances();
      if (mounted) {
        setState(() {
          _ownInventory = instances
              .where((i) =>
                  i.status == 'available' || i.status == 'partially_used')
              .toList();
        });
      }
    } catch (e) {
      _showError('Error cargando inventario personal: $e');
    } finally {
      if (mounted) setState(() => _isLoadingOwn = false);
    }
  }

  Future<void> _loadSectionInventory(int institutionId) async {
    final idx = _sections.indexWhere((s) => s.institution.id == institutionId);
    if (idx == -1) return;
    setState(() => _sections[idx].isLoading = true);
    try {
      final instances = await _inventoryService.getInventoryInstances(
        institutionFK: institutionId,
      );
      if (mounted) {
        setState(() {
          _sections[idx].items = instances
              .where((i) =>
                  i.status == 'available' || i.status == 'partially_used')
              .toList();
          _sections[idx].isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _sections[idx].error = e.toString();
          _sections[idx].isLoading = false;
        });
      }
    }
  }

  void _addInstitution(Institution institution) {
    if (_sections.any((s) => s.institution.id == institution.id)) return;
    setState(() => _sections.add(_InstitutionSection(institution)));
    _loadSectionInventory(institution.id);
  }

  void _removeInstitution(int institutionId) {
    final section =
        _sections.firstWhere((s) => s.institution.id == institutionId);
    for (final item in section.items) {
      _drafts.remove(item.id);
    }
    setState(() =>
        _sections.removeWhere((s) => s.institution.id == institutionId));
  }

  void _openInstitutionPicker() {
    final alreadyAdded = _sections.map((s) => s.institution.id).toSet();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (_) => DraggableScrollableSheet(
        initialChildSize: 0.6,
        minChildSize: 0.4,
        maxChildSize: 0.9,
        expand: false,
        builder: (_, scrollController) => _InstitutionPickerSheet(
          alreadyAdded: alreadyAdded,
          institutionService: _institutionService,
          scrollController: scrollController,
          onPicked: (inst) {
            Navigator.of(context).pop();
            _addInstitution(inst);
          },
        ),
      ),
    );
  }

  bool _hasSelectedAny() => _drafts.values.any((d) => d.quantity > 0);

  Future<void> _submit(int reportId) async {
    final items = <Map<String, dynamic>>[];
    for (final entry in _drafts.entries) {
      if (entry.value.quantity <= 0) continue;
      final inst = _lookupInstance(entry.key);
      if (inst == null) continue;
      items.add({
        'instanceFK': entry.key,
        'quantityConsumed': entry.value.quantity,
        'quantityUnit': _quantityUnitFor(inst),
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
    for (final section in _sections) {
      for (final inst in section.items) {
        if (inst.id == id) return inst;
      }
    }
    return null;
  }

  String _quantityUnitFor(InventoryInstance instance) {
    final unit = instance.item?.unitOfMeasure;
    if (unit != null && unit.isNotEmpty) return unit;
    return 'unit';
  }

  void _showError(String message) {
    if (!mounted) return;
    ScaffoldMessenger.of(context)
        .showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    final reportId = int.tryParse(widget.reportId);
    if (reportId == null) {
      return const Scaffold(body: Center(child: Text('Reporte inválido')));
    }

    return Scaffold(
      appBar: AppBar(title: const Text('Completar insumos usados')),
      body: Column(
        children: [
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                _buildOwnSection(),
                const SizedBox(height: 12),
                ..._sections.map(
                    (s) => Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: _buildInstitutionSection(s),
                        )),
                OutlinedButton.icon(
                  icon: const Icon(Icons.add),
                  label: const Text('Agregar institución'),
                  onPressed: _openInstitutionPicker,
                ),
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

  Widget _buildOwnSection() {
    final selectedCount =
        _ownInventory.where((i) => (_drafts[i.id]?.quantity ?? 0) > 0).length;

    return Card(
      child: Column(
        children: [
          ListTile(
            leading: const Icon(Icons.backpack),
            title: const Text('Mi mochila'),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (selectedCount > 0) ...[
                  Chip(
                    label: Text('$selectedCount seleccionado${selectedCount == 1 ? '' : 's'}'),
                    visualDensity: VisualDensity.compact,
                  ),
                  const SizedBox(width: 4),
                ],
                if (_isLoadingOwn)
                  const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                else
                  Icon(_ownExpanded ? Icons.expand_less : Icons.expand_more),
              ],
            ),
            onTap: _isLoadingOwn
                ? null
                : () => setState(() => _ownExpanded = !_ownExpanded),
          ),
          if (_ownExpanded)
            _ownInventory.isEmpty
                ? const Padding(
                    padding: EdgeInsets.fromLTRB(16, 0, 16, 16),
                    child: Text('No hay insumos disponibles en tu mochila'),
                  )
                : Column(
                    children: _ownInventory.map(_buildSelectableCard).toList(),
                  ),
        ],
      ),
    );
  }

  Widget _buildInstitutionSection(_InstitutionSection section) {
    final selectedCount =
        section.items.where((i) => (_drafts[i.id]?.quantity ?? 0) > 0).length;
    final idx = _sections.indexOf(section);

    return Card(
      child: Column(
        children: [
          ListTile(
            leading: const Icon(Icons.apartment),
            title: Text(section.institution.name),
            trailing: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                if (selectedCount > 0) ...[
                  Chip(
                    label: Text('$selectedCount'),
                    visualDensity: VisualDensity.compact,
                  ),
                  const SizedBox(width: 4),
                ],
                if (section.isLoading)
                  const SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  )
                else
                  Icon(section.isExpanded
                      ? Icons.expand_less
                      : Icons.expand_more),
                IconButton(
                  icon: const Icon(Icons.close),
                  visualDensity: VisualDensity.compact,
                  onPressed: () =>
                      _removeInstitution(section.institution.id),
                ),
              ],
            ),
            onTap: section.isLoading
                ? null
                : () => setState(() => _sections[idx].isExpanded =
                    !_sections[idx].isExpanded),
          ),
          if (section.isExpanded)
            section.isLoading
                ? const Padding(
                    padding: EdgeInsets.all(16),
                    child: CircularProgressIndicator(),
                  )
                : section.error != null
                    ? Padding(
                        padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                        child: Text('Error: ${section.error}'),
                      )
                    : section.items.isEmpty
                        ? const Padding(
                            padding: EdgeInsets.fromLTRB(16, 0, 16, 16),
                            child: Text('No hay insumos disponibles'),
                          )
                        : Column(
                            children: section.items
                                .map(_buildSelectableCard)
                                .toList(),
                          ),
        ],
      ),
    );
  }

  Widget _buildSelectableCard(InventoryInstance instance) {
    final draft = _drafts[instance.id];
    final selected = draft != null && draft.quantity > 0;
    final mode =
        instance.item?.trackingMode ?? ItemTrackingMode.serializedSingle;

    return Card(
      margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      elevation: 0,
      color: Theme.of(context).colorScheme.surfaceContainerHighest,
      child: Padding(
        padding: const EdgeInsets.all(8),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            CheckboxListTile(
              value: selected,
              title: Text(instance.item?.name ?? 'Insumo #${instance.id}'),
              subtitle: instance.remainingQuantity != null
                  ? Text(
                      'Disponible: ${_formatQty(instance.remainingQuantity!)} ${instance.item?.unitOfMeasure ?? ''}')
                  : null,
              dense: true,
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
                ? () => setState(() => draft.quantity -= 1)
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
                ? () => setState(() => draft.quantity += 1)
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
}

class _InstitutionPickerSheet extends StatefulWidget {
  const _InstitutionPickerSheet({
    required this.alreadyAdded,
    required this.institutionService,
    required this.scrollController,
    required this.onPicked,
  });

  final Set<int> alreadyAdded;
  final InstitutionService institutionService;
  final ScrollController scrollController;
  final void Function(Institution) onPicked;

  @override
  State<_InstitutionPickerSheet> createState() =>
      _InstitutionPickerSheetState();
}

class _InstitutionPickerSheetState extends State<_InstitutionPickerSheet> {
  bool _isLoading = true;
  String? _error;
  List<Institution> _institutions = [];
  String _search = '';
  final _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final list = await widget.institutionService.getPublicInstitutions();
      if (mounted) setState(() => _institutions = list);
    } catch (e) {
      if (mounted) setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final filtered = _institutions.where((i) {
      if (_search.isEmpty) return true;
      return i.name.toLowerCase().contains(_search.toLowerCase());
    }).toList();

    return Column(
      children: [
        const SizedBox(height: 8),
        Container(
          width: 40,
          height: 4,
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.outlineVariant,
            borderRadius: BorderRadius.circular(2),
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
          child: TextField(
            controller: _searchController,
            autofocus: true,
            decoration: const InputDecoration(
              hintText: 'Buscar institución...',
              prefixIcon: Icon(Icons.search),
              border: OutlineInputBorder(),
              isDense: true,
            ),
            onChanged: (v) => setState(() => _search = v),
          ),
        ),
        Expanded(
          child: _isLoading
              ? const Center(child: CircularProgressIndicator())
              : _error != null
                  ? Center(child: Text('Error: $_error'))
                  : filtered.isEmpty
                      ? const Center(child: Text('Sin resultados'))
                      : ListView.builder(
                          controller: widget.scrollController,
                          itemCount: filtered.length,
                          itemBuilder: (_, index) {
                            final inst = filtered[index];
                            final added =
                                widget.alreadyAdded.contains(inst.id);
                            return ListTile(
                              title: Text(inst.name),
                              trailing: added
                                  ? const Icon(Icons.check,
                                      color: Colors.green)
                                  : null,
                              enabled: !added,
                              onTap: added ? null : () => widget.onPicked(inst),
                            );
                          },
                        ),
        ),
      ],
    );
  }
}
