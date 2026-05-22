// Flutter imports:
import 'package:flutter/material.dart';

// Project imports:
import '../data/models/headquarters_model.dart';
import '../data/models/item_model.dart';
import '../data/models/order_model.dart';
import '../data/services/headquarters_service.dart';
import '../data/services/item_service.dart';
import '../data/services/order_service.dart';

/// Single line in the in-progress order draft.
class OrderDraftLine {
  final Item item;
  double quantity;

  OrderDraftLine({required this.item, required this.quantity});
}

class OrdersProvider with ChangeNotifier {
  final OrderService _orderService;
  final HeadquartersService _headquartersService;
  final ItemService _itemService;

  List<OrderModel> _myOrders = [];
  List<Headquarters> _headquarters = [];
  List<Item> _items = [];
  Headquarters? _selectedHeadquarter;
  final List<OrderDraftLine> _cart = [];
  String _notes = '';

  bool _isLoading = false;
  bool _isLoadingMyOrders = false;
  bool _isSubmitting = false;
  String? _error;

  OrdersProvider(
    this._orderService,
    this._headquartersService,
    this._itemService,
  );

  List<OrderModel> get myOrders => _myOrders;
  List<Headquarters> get headquarters => _headquarters;
  List<Item> get items => _items;
  Headquarters? get selectedHeadquarter => _selectedHeadquarter;
  List<OrderDraftLine> get cart => List.unmodifiable(_cart);
  String get notes => _notes;
  bool get isLoading => _isLoading;
  bool get isLoadingMyOrders => _isLoadingMyOrders;
  bool get isSubmitting => _isSubmitting;
  String? get error => _error;

  bool get canSubmit =>
      _selectedHeadquarter != null && _cart.isNotEmpty && !_isSubmitting;

  Future<void> loadMyOrders() async {
    _isLoadingMyOrders = true;
    _error = null;
    notifyListeners();
    try {
      _myOrders = await _orderService.getMyOrders();
    } catch (e) {
      _error = 'Error al cargar tus pedidos: $e';
      _myOrders = [];
    } finally {
      _isLoadingMyOrders = false;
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
      _error = 'Error al cargar datos: $e';
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  void setHeadquarter(Headquarters? hq) {
    _selectedHeadquarter = hq;
    notifyListeners();
  }

  void setNotes(String value) {
    _notes = value;
  }

  void addToCart(Item item, double qty) {
    final effectiveQty =
        item.trackingMode == ItemTrackingMode.serializedSingle ? 1.0 : qty;
    final idx = _cart.indexWhere((l) => l.item.id == item.id);
    if (idx >= 0) {
      if (item.trackingMode != ItemTrackingMode.serializedSingle) {
        _cart[idx].quantity += effectiveQty;
      }
    } else {
      _cart.add(OrderDraftLine(item: item, quantity: effectiveQty));
    }
    notifyListeners();
  }

  void updateCartLine(int itemFK, double qty) {
    final idx = _cart.indexWhere((l) => l.item.id == itemFK);
    if (idx < 0) return;
    if (qty <= 0) {
      _cart.removeAt(idx);
    } else {
      final item = _cart[idx].item;
      _cart[idx].quantity =
          item.trackingMode == ItemTrackingMode.serializedSingle ? 1.0 : qty;
    }
    notifyListeners();
  }

  void removeFromCart(int itemFK) {
    _cart.removeWhere((l) => l.item.id == itemFK);
    notifyListeners();
  }

  void resetDraft() {
    _cart.clear();
    _notes = '';
    _selectedHeadquarter = null;
    notifyListeners();
  }

  Future<bool> submitDraft() async {
    if (!canSubmit) return false;
    _isSubmitting = true;
    _error = null;
    notifyListeners();
    try {
      final lines = _cart
          .map(
            (l) {
              final isSerialized = l.item.trackingMode != ItemTrackingMode.bulk;
              final snapshot = isSerialized
                  ? (l.item.containerUnit?.isNotEmpty == true ? l.item.containerUnit! : 'unidades')
                  : (l.item.unitOfMeasure.isNotEmpty ? l.item.unitOfMeasure : 'unit');
              return OrderLineInput(
                itemFK: l.item.id,
                requestedQuantity: l.quantity,
                unitOfMeasureSnapshot: snapshot,
              );
            },
          )
          .toList();
      await _orderService.create(
        sourceHeadquarterFK: _selectedHeadquarter!.id,
        lines: lines,
        notes: _notes.isNotEmpty ? _notes : null,
      );
      resetDraft();
      await loadMyOrders();
      return true;
    } catch (e) {
      _error = 'Error al enviar el pedido: $e';
      return false;
    } finally {
      _isSubmitting = false;
      notifyListeners();
    }
  }
}
