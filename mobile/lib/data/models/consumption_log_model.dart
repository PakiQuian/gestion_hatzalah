import 'inventory_instance_model.dart';
import 'volunteer_model.dart';

int? _parseId(dynamic v) {
  if (v == null) return null;
  if (v is int) return v;
  return int.tryParse(v.toString());
}

double? _parseDouble(dynamic v) {
  if (v == null) return null;
  if (v is num) return v.toDouble();
  return double.tryParse(v.toString());
}

DateTime? _parseDate(dynamic v) {
  if (v == null) return null;
  final s = v.toString();
  if (s.isEmpty || s == 'null') return null;
  return DateTime.tryParse(s);
}

class ConsumptionLog {
  final int id;
  final int instanceFK;
  final int volunteerFK;
  final int reportFK;
  final DateTime? consumptionDate;
  final double? quantityConsumed;
  final String? quantityUnit;
  final InventoryInstance? instance;
  final Volunteer? volunteer;

  ConsumptionLog({
    required this.id,
    required this.instanceFK,
    required this.volunteerFK,
    required this.reportFK,
    this.consumptionDate,
    this.quantityConsumed,
    this.quantityUnit,
    this.instance,
    this.volunteer,
  });

  factory ConsumptionLog.fromJson(Map<String, dynamic> json) {
    return ConsumptionLog(
      id: _parseId(json['id']) ?? 0,
      instanceFK: _parseId(json['instanceFK'] ?? json['instance_fk']) ?? 0,
      volunteerFK: _parseId(json['volunteerFK'] ?? json['volunteer_fk']) ?? 0,
      reportFK: _parseId(json['reportFK'] ?? json['report_fk']) ?? 0,
      consumptionDate:
          _parseDate(json['consumptionDate'] ?? json['consumption_date']),
      quantityConsumed:
          _parseDouble(json['quantityConsumed'] ?? json['quantity_consumed']),
      quantityUnit: json['quantityUnit']?.toString() ??
          json['quantity_unit']?.toString(),
      instance: json['instance'] is Map<String, dynamic>
          ? InventoryInstance.fromJson(json['instance'])
          : null,
      volunteer: json['volunteer'] is Map<String, dynamic>
          ? Volunteer.fromJson(json['volunteer'])
          : null,
    );
  }
}
