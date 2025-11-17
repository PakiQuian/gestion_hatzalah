// Project imports:
import 'user_model.dart';

class Volunteer {
  final int id;
  final String volunteerNumber;
  final int userFK;
  final DateTime entryDate;
  final DateTime? createdAt;
  final DateTime? updatedAt;
  final User? user;

  Volunteer({
    required this.id,
    required this.volunteerNumber,
    required this.userFK,
    required this.entryDate,
    this.createdAt,
    this.updatedAt,
    this.user,
  });

  factory Volunteer.fromJson(Map<String, dynamic> json) {
    int parseId(dynamic idValue) {
      if (idValue == null) {
        throw FormatException('Volunteer ID cannot be null');
      }
      if (idValue is int) {
        return idValue;
      }
      if (idValue is String) {
        if (idValue.isEmpty || idValue == 'null') {
          throw FormatException('Volunteer ID cannot be null or empty');
        }
        return int.parse(idValue);
      }
      return int.parse(idValue.toString());
    }

    return Volunteer(
      id: parseId(json['id'] ?? json['ID']),
      volunteerNumber: json['volunteerNumber'] ?? json['volunteer_number'] ?? '',
      userFK: parseId(json['userFK'] ?? json['user_fk']),
      entryDate: DateTime.parse(json['entryDate'] ?? json['entry_date']),
      createdAt: json['createdAt'] != null || json['created_at'] != null
          ? DateTime.parse(json['createdAt'] ?? json['created_at'])
          : null,
      updatedAt: json['updatedAt'] != null || json['updated_at'] != null
          ? DateTime.parse(json['updatedAt'] ?? json['updated_at'])
          : null,
      user: json['user'] != null ? User.fromJson(json['user']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'volunteerNumber': volunteerNumber,
      'userFK': userFK,
      'entryDate': entryDate.toIso8601String(),
      if (createdAt != null) 'createdAt': createdAt!.toIso8601String(),
      if (updatedAt != null) 'updatedAt': updatedAt!.toIso8601String(),
      if (user != null) 'user': user!.toJson(),
    };
  }
}

