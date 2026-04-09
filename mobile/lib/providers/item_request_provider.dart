// Flutter imports:
import 'package:flutter/material.dart';

// Project imports:
import '../data/models/headquarters_model.dart';
import '../data/models/item_model.dart';
import '../data/models/item_request_model.dart';
import '../data/services/headquarters_service.dart';
import '../data/services/item_request_service.dart';
import '../data/services/item_service.dart';

class ItemRequestProvider with ChangeNotifier {
  final ItemRequestService _itemRequestService;
  final HeadquartersService _headquartersService;
  final ItemService _itemService;

  List<ItemRequest> _requests = [];
  List<Headquarters> _headquarters = [];
  List<Item> _items = [];
  bool _isLoading = false;
  bool _isSubmitting = false;
  String? _error;

  ItemRequestProvider(
    this._itemRequestService,
    this._headquartersService,
    this._itemService,
  );

  List<ItemRequest> get requests => _requests;
  List<Headquarters> get headquarters => _headquarters;
  List<Item> get items => _items;
  bool get isLoading => _isLoading;
  bool get isSubmitting => _isSubmitting;
  String? get error => _error;

  Future<void> loadRequests(int volunteerFK) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      _requests = await _itemRequestService.getByVolunteer(volunteerFK);
    } catch (e) {
      _error = 'Error al cargar los pedidos: ${e.toString()}';
      _requests = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> loadFormData() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final results = await Future.wait([
        _headquartersService.getHeadquarters(),
        _itemService.getItems(),
      ]);
      _headquarters = results[0] as List<Headquarters>;
      _items = results[1] as List<Item>;
    } catch (e) {
      _error = 'Error al cargar datos: ${e.toString()}';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<bool> createRequest({
    required int volunteerFK,
    required int headquarterFK,
    required int itemFK,
    required int quantity,
  }) async {
    _isSubmitting = true;
    _error = null;
    notifyListeners();

    try {
      await _itemRequestService.create(
        requesterVolunteerFK: volunteerFK,
        sourceHeadquarterFK: headquarterFK,
        itemFK: itemFK,
        quantity: quantity,
      );
      return true;
    } catch (e) {
      _error = 'Error al enviar el pedido: ${e.toString()}';
      return false;
    } finally {
      _isSubmitting = false;
      notifyListeners();
    }
  }
}
