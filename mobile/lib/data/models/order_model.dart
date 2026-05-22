import 'headquarters_model.dart';
import 'institution_model.dart';
import 'inventory_instance_model.dart';
import 'item_model.dart';
import 'volunteer_model.dart';

class OrderStatus {
  static const String pending = 'pending';
  static const String approved = 'approved';
  static const String rejected = 'rejected';
  static const String fulfilled = 'fulfilled';
  static const String delivered = 'delivered';
  static const String cancelled = 'cancelled';
}

double? _parseDouble(dynamic v) {
  if (v == null) return null;
  if (v is num) return v.toDouble();
  return double.tryParse(v.toString());
}

int? _parseId(dynamic v) {
  if (v == null) return null;
  if (v is int) return v;
  return int.tryParse(v.toString());
}

DateTime? _parseDate(dynamic v) {
  if (v == null) return null;
  final s = v.toString();
  if (s.isEmpty || s == 'null') return null;
  return DateTime.tryParse(s);
}

class OrderFulfillmentModel {
  final int id;
  final int orderLineFK;
  final int inventoryInstanceFK;
  final double quantityTransferred;
  final DateTime? createdAt;
  final InventoryInstance? inventoryInstance;

  OrderFulfillmentModel({
    required this.id,
    required this.orderLineFK,
    required this.inventoryInstanceFK,
    required this.quantityTransferred,
    this.createdAt,
    this.inventoryInstance,
  });

  factory OrderFulfillmentModel.fromJson(Map<String, dynamic> json) {
    return OrderFulfillmentModel(
      id: _parseId(json['id']) ?? 0,
      orderLineFK: _parseId(json['orderLineFK'] ?? json['order_line_fk']) ?? 0,
      inventoryInstanceFK:
          _parseId(json['inventoryInstanceFK'] ?? json['inventory_instance_fk']) ?? 0,
      quantityTransferred:
          _parseDouble(json['quantityTransferred'] ?? json['quantity_transferred']) ?? 0,
      createdAt: _parseDate(json['createdAt'] ?? json['created_at']),
      inventoryInstance: json['inventoryInstance'] is Map<String, dynamic>
          ? InventoryInstance.fromJson(json['inventoryInstance'])
          : null,
    );
  }
}

class OrderLineModel {
  final int id;
  final int orderFK;
  final int itemFK;
  final double requestedQuantity;
  final String unitOfMeasureSnapshot;
  final Item? item;
  final List<OrderFulfillmentModel> fulfillments;

  OrderLineModel({
    required this.id,
    required this.orderFK,
    required this.itemFK,
    required this.requestedQuantity,
    required this.unitOfMeasureSnapshot,
    this.item,
    this.fulfillments = const [],
  });

  factory OrderLineModel.fromJson(Map<String, dynamic> json) {
    return OrderLineModel(
      id: _parseId(json['id']) ?? 0,
      orderFK: _parseId(json['orderFK'] ?? json['order_fk']) ?? 0,
      itemFK: _parseId(json['itemFK'] ?? json['item_fk']) ?? 0,
      requestedQuantity:
          _parseDouble(json['requestedQuantity'] ?? json['requested_quantity']) ?? 0,
      unitOfMeasureSnapshot: (json['unitOfMeasureSnapshot'] ??
              json['unit_of_measure_snapshot'] ??
              'unit')
          .toString(),
      item: json['item'] is Map<String, dynamic>
          ? Item.fromJson(json['item'])
          : null,
      fulfillments: (json['fulfillments'] is List)
          ? (json['fulfillments'] as List)
              .whereType<Map<String, dynamic>>()
              .map(OrderFulfillmentModel.fromJson)
              .toList()
          : <OrderFulfillmentModel>[],
    );
  }
}

class OrderModel {
  final int id;
  final int requesterVolunteerFK;
  final int sourceHeadquarterFK;
  final int? destinationVolunteerFK;
  final int? destinationInstitutionFK;
  final int? destinationHeadquarterFK;
  final String status;
  final DateTime? requestedAt;
  final DateTime? decidedAt;
  final String? decisionReason;
  final DateTime? fulfilledAt;
  final DateTime? deliveredAt;
  final int? deliveredByUserFK;
  final String? notes;
  final DateTime? deletedAt;
  final Volunteer? requesterVolunteer;
  final Volunteer? destinationVolunteer;
  final Institution? destinationInstitution;
  final Headquarters? destinationHeadquarter;
  final Headquarters? sourceHeadquarter;
  final List<OrderLineModel> lines;

  OrderModel({
    required this.id,
    required this.requesterVolunteerFK,
    required this.sourceHeadquarterFK,
    this.destinationVolunteerFK,
    this.destinationInstitutionFK,
    this.destinationHeadquarterFK,
    required this.status,
    this.requestedAt,
    this.decidedAt,
    this.decisionReason,
    this.fulfilledAt,
    this.deliveredAt,
    this.deliveredByUserFK,
    this.notes,
    this.deletedAt,
    this.requesterVolunteer,
    this.destinationVolunteer,
    this.destinationInstitution,
    this.destinationHeadquarter,
    this.sourceHeadquarter,
    this.lines = const [],
  });

  bool get isRefillOrder =>
      destinationInstitutionFK != null || destinationHeadquarterFK != null;

  factory OrderModel.fromJson(Map<String, dynamic> json) {
    return OrderModel(
      id: _parseId(json['id']) ?? 0,
      requesterVolunteerFK:
          _parseId(json['requesterVolunteerFK'] ?? json['requester_volunteer_fk']) ?? 0,
      sourceHeadquarterFK:
          _parseId(json['sourceHeadquarterFK'] ?? json['source_headquarter_fk']) ?? 0,
      destinationVolunteerFK:
          _parseId(json['destinationVolunteerFK'] ?? json['destination_volunteer_fk']),
      destinationInstitutionFK:
          _parseId(json['destinationInstitutionFK'] ?? json['destination_institution_fk']),
      destinationHeadquarterFK:
          _parseId(json['destinationHeadquarterFK'] ?? json['destination_headquarter_fk']),
      status: (json['status'] ?? OrderStatus.pending).toString(),
      requestedAt: _parseDate(json['requestedAt'] ?? json['requested_at']),
      decidedAt: _parseDate(json['decidedAt'] ?? json['decided_at']),
      decisionReason: json['decisionReason']?.toString() ??
          json['decision_reason']?.toString(),
      fulfilledAt: _parseDate(json['fulfilledAt'] ?? json['fulfilled_at']),
      deliveredAt: _parseDate(json['deliveredAt'] ?? json['delivered_at']),
      deliveredByUserFK:
          _parseId(json['deliveredByUserFK'] ?? json['delivered_by_user_fk']),
      notes: json['notes']?.toString(),
      deletedAt: _parseDate(json['deletedAt'] ?? json['deleted_at']),
      requesterVolunteer: json['requesterVolunteer'] is Map<String, dynamic>
          ? Volunteer.fromJson(json['requesterVolunteer'])
          : null,
      destinationVolunteer: json['destinationVolunteer'] is Map<String, dynamic>
          ? Volunteer.fromJson(json['destinationVolunteer'])
          : null,
      destinationInstitution:
          json['destinationInstitution'] is Map<String, dynamic>
              ? Institution.fromJson(json['destinationInstitution'])
              : null,
      destinationHeadquarter:
          json['destinationHeadquarter'] is Map<String, dynamic>
              ? Headquarters.fromJson(json['destinationHeadquarter'])
              : null,
      sourceHeadquarter: json['sourceHeadquarter'] is Map<String, dynamic>
          ? Headquarters.fromJson(json['sourceHeadquarter'])
          : null,
      lines: (json['lines'] is List)
          ? (json['lines'] as List)
              .whereType<Map<String, dynamic>>()
              .map(OrderLineModel.fromJson)
              .toList()
          : <OrderLineModel>[],
    );
  }
}
