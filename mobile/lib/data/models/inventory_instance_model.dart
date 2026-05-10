// Project imports:
import 'item_model.dart';
import 'institution_model.dart';
import 'volunteer_model.dart';

class InstanceStatus {
  static const String available = 'available';
  static const String inTransit = 'in_transit';
  static const String depleted = 'depleted';
  static const String expired = 'expired';
  static const String maintenance = 'maintenance';
}

class InventoryInstance {
  final int id;
  final int itemFK;
  final String lotNumber;
  final String serialNumber;
  final DateTime? expirationDate;
  final DateTime? lastMaintenance;
  final DateTime? nextMaintenance;
  final int? headquarterFK;
  final int? institutionFK;
  final int? volunteerFK;
  final String status;
  final double? remainingQuantity;
  final DateTime createdAt;
  final DateTime updatedAt;
  final Item? item;
  final Volunteer? volunteer;
  final Institution? institution;

  InventoryInstance({
    required this.id,
    required this.itemFK,
    required this.lotNumber,
    required this.serialNumber,
    this.expirationDate,
    this.lastMaintenance,
    this.nextMaintenance,
    this.headquarterFK,
    this.institutionFK,
    this.volunteerFK,
    required this.status,
    this.remainingQuantity,
    required this.createdAt,
    required this.updatedAt,
    this.item,
    this.volunteer,
    this.institution,
  });

  /// True when the parent item declares a `lowStockThreshold` and this instance
  /// has dropped at or below it.
  bool get isLowStock {
    final threshold = item?.lowStockThreshold;
    final remaining = remainingQuantity;
    if (threshold == null || remaining == null) return false;
    return remaining <= threshold;
  }

  factory InventoryInstance.fromJson(Map<String, dynamic> json) {
    int parseId(dynamic idValue) {
      if (idValue == null) return 0;
      if (idValue is int) return idValue;
      if (idValue is String) {
        if (idValue.isEmpty || idValue == 'null') return 0;
        return int.parse(idValue);
      }
      return int.parse(idValue.toString());
    }

    int? parseNullableId(dynamic idValue) {
      if (idValue == null) return null;
      if (idValue is int) return idValue;
      if (idValue is String) {
        if (idValue.isEmpty || idValue == 'null') return null;
        return int.parse(idValue);
      }
      return int.parse(idValue.toString());
    }

    DateTime? parseNullableDateTime(dynamic value) {
      if (value == null) return null;
      if (value is String) {
        if (value.isEmpty || value == 'null') return null;
        return DateTime.parse(value);
      }
      return null;
    }

    double? parseNullableDouble(dynamic value) {
      if (value == null) return null;
      if (value is num) return value.toDouble();
      return double.tryParse(value.toString());
    }

    return InventoryInstance(
      id: parseId(json['id']),
      itemFK: parseId(json['itemFK'] ?? json['item_fk']),
      lotNumber: json['lotNumber'] ?? json['lot_number'] ?? '',
      serialNumber: json['serialNumber'] ?? json['serial_number'] ?? '',
      expirationDate: parseNullableDateTime(
          json['expirationDate'] ?? json['expiration_date']),
      lastMaintenance: parseNullableDateTime(
          json['lastMaintenance'] ?? json['last_maintenance']),
      nextMaintenance: parseNullableDateTime(
          json['nextMaintenance'] ?? json['next_maintenance']),
      headquarterFK: parseNullableId(
          json['headquarterFK'] ?? json['headquarter_fk']),
      institutionFK:
          parseNullableId(json['institutionFK'] ?? json['institution_fk']),
      volunteerFK: parseNullableId(json['volunteerFK'] ?? json['volunteer_fk']),
      status: json['status'] ?? 'available',
      remainingQuantity: parseNullableDouble(
          json['remainingQuantity'] ?? json['remaining_quantity']),
      createdAt: DateTime.parse(
          json['createdAt'] ?? json['created_at'] ?? DateTime.now().toIso8601String()),
      updatedAt: DateTime.parse(
          json['updatedAt'] ?? json['updated_at'] ?? DateTime.now().toIso8601String()),
      item: json['item'] != null
          ? Item.fromJson(json['item'] is Map
              ? json['item']
              : {'id': json['itemFK'] ?? json['item_fk']})
          : null,
      volunteer: json['volunteer'] != null
          ? Volunteer.fromJson(json['volunteer'])
          : null,
      institution: json['institution'] != null
          ? Institution.fromJson(json['institution'])
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'itemFK': itemFK,
      'lotNumber': lotNumber,
      'serialNumber': serialNumber,
      if (expirationDate != null)
        'expirationDate': expirationDate!.toIso8601String(),
      if (lastMaintenance != null)
        'lastMaintenance': lastMaintenance!.toIso8601String(),
      if (nextMaintenance != null)
        'nextMaintenance': nextMaintenance!.toIso8601String(),
      if (headquarterFK != null) 'headquarterFK': headquarterFK,
      if (institutionFK != null) 'institutionFK': institutionFK,
      if (volunteerFK != null) 'volunteerFK': volunteerFK,
      'status': status,
      if (remainingQuantity != null) 'remainingQuantity': remainingQuantity,
      'createdAt': createdAt.toIso8601String(),
      'updatedAt': updatedAt.toIso8601String(),
      if (item != null) 'item': item!.toJson(),
      if (volunteer != null) 'volunteer': volunteer!.toJson(),
      if (institution != null) 'institution': institution!.id,
    };
  }
}

