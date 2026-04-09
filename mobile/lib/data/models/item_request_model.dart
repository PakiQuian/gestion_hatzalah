// Project imports:
import 'headquarters_model.dart';
import 'item_model.dart';
import 'volunteer_model.dart';

class ItemRequest {
  final int id;
  final int requesterVolunteerFK;
  final int sourceHeadquarterFK;
  final int itemFK;
  final int quantity;
  final DateTime requestDate;
  final bool isReady;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  final Volunteer? requesterVolunteer;
  final Headquarters? sourceHeadquarter;
  final Item? item;

  ItemRequest({
    required this.id,
    required this.requesterVolunteerFK,
    required this.sourceHeadquarterFK,
    required this.itemFK,
    required this.quantity,
    required this.requestDate,
    required this.isReady,
    this.createdAt,
    this.updatedAt,
    this.requesterVolunteer,
    this.sourceHeadquarter,
    this.item,
  });

  factory ItemRequest.fromJson(Map<String, dynamic> json) {
    int parseId(dynamic v) {
      if (v == null) return 0;
      if (v is int) return v;
      return int.parse(v.toString());
    }

    return ItemRequest(
      id: parseId(json['id']),
      requesterVolunteerFK:
          parseId(json['requesterVolunteerFK'] ?? json['requester_volunteer_fk']),
      sourceHeadquarterFK:
          parseId(json['sourceHeadquarterFK'] ?? json['source_headquarter_fk']),
      itemFK: parseId(json['itemFK'] ?? json['item_fk']),
      quantity: parseId(json['quantity']),
      requestDate: DateTime.parse(
          json['requestDate'] ?? json['request_date'] ?? DateTime.now().toIso8601String()),
      isReady: json['isReady'] ?? json['is_ready'] ?? false,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'])
          : null,
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'])
          : null,
      requesterVolunteer: json['requesterVolunteer'] != null
          ? Volunteer.fromJson(json['requesterVolunteer'])
          : null,
      sourceHeadquarter: json['sourceHeadquarter'] != null
          ? Headquarters.fromJson(json['sourceHeadquarter'])
          : null,
      item: json['item'] != null ? Item.fromJson(json['item']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'requesterVolunteerFK': requesterVolunteerFK,
      'sourceHeadquarterFK': sourceHeadquarterFK,
      'itemFK': itemFK,
      'quantity': quantity,
    };
  }
}
