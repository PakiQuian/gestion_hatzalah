// Flutter imports:
import 'package:flutter/material.dart';

// Project imports:
import '../data/models/inventory_instance_model.dart';
import '../data/models/volunteer_model.dart';
import '../data/services/inventory_instance_service.dart';
import '../data/services/volunteer_service.dart';

class InventoryProvider with ChangeNotifier {
  final InventoryInstanceService _inventoryInstanceService;
  final VolunteerService _volunteerService;

  List<InventoryInstance> _allInstances = [];
  List<InventoryInstance> _filteredInstances = [];
  bool _isLoading = false;
  String? _error;
  String _searchQuery = '';
  Volunteer? _currentVolunteer;

  InventoryProvider(
    this._inventoryInstanceService,
    this._volunteerService,
  );

  List<InventoryInstance> get instances => _filteredInstances;
  bool get isLoading => _isLoading;
  String? get error => _error;
  String get searchQuery => _searchQuery;
  Volunteer? get currentVolunteer => _currentVolunteer;

  /// Load volunteer for the current user
  Future<void> loadVolunteer(int userFK) async {
    try {
      _currentVolunteer = await _volunteerService.getVolunteerByUserFK(userFK);
      notifyListeners();
    } catch (e) {
      debugPrint('Error loading volunteer: $e');
      _currentVolunteer = null;
    }
  }

  /// Fetch inventory instances assigned to the current volunteer
  Future<void> fetchInstances({String? search, bool forceRefresh = false}) async {
    if (_isLoading && !forceRefresh) return;

    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      // Fetch all instances with search filter
      final instances = await _inventoryInstanceService.getInventoryInstances(
        search: search,
      );

      // Filter by volunteerFK if we have a volunteer
      if (_currentVolunteer != null) {
        _allInstances = instances
            .where((instance) =>
                instance.volunteerFK == _currentVolunteer!.id)
            .toList();
      } else {
        _allInstances = instances;
      }

      // Apply search filter if provided
      if (search != null && search.isNotEmpty) {
        _filteredInstances = _allInstances.where((instance) {
          final query = search.toLowerCase();
          return instance.item?.name.toLowerCase().contains(query) == true ||
              instance.lotNumber.toLowerCase().contains(query) ||
              instance.serialNumber.toLowerCase().contains(query) ||
              instance.item?.itemCategory?.name.toLowerCase().contains(query) ==
                  true;
        }).toList();
      } else {
        _filteredInstances = _allInstances;
      }

      _error = null;
    } catch (e) {
      _error = 'Error al cargar los insumos: ${e.toString()}';
      _allInstances = [];
      _filteredInstances = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Set search query and fetch
  Future<void> search(String query) async {
    _searchQuery = query;
    await fetchInstances(search: query.isEmpty ? null : query);
  }

  /// Refresh inventory instances
  Future<void> refresh() async {
    await fetchInstances(search: _searchQuery.isEmpty ? null : _searchQuery, forceRefresh: true);
  }
}

