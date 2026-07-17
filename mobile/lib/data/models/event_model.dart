// Project imports:
import 'event_attender_model.dart';
import 'headquarters_model.dart';
import 'institution_model.dart';

class Event {
  final int id;
  final String name;
  final DateTime eventDateTime;
  final String? location;
  final int maxParticipants;
  final bool isMandatory;
  final List<EventAttender> eventAttenders;
  final String? eventTypeName;
  final int? institutionLocationFK;
  final int? headquarterLocationFK;
  final Institution? institutionLocation;
  final Headquarters? headquarterLocation;

  Event({
    required this.id,
    required this.name,
    required this.eventDateTime,
    this.location,
    required this.maxParticipants,
    required this.isMandatory,
    required this.eventAttenders,
    this.eventTypeName,
    this.institutionLocationFK,
    this.headquarterLocationFK,
    this.institutionLocation,
    this.headquarterLocation,
  });

  int get attendeeCount => eventAttenders.length;

  bool get isFull => attendeeCount >= maxParticipants;

  bool isUserSubscribed(int userId) =>
      eventAttenders.any((a) => a.userFK == userId);

  factory Event.fromJson(Map<String, dynamic> json) {
    final attendersRaw =
        json['EventAttenders'] ?? json['event_attenders'] ?? [];
    final attenders = (attendersRaw as List)
        .map((a) => EventAttender.fromJson(a as Map<String, dynamic>))
        .toList();

    final eventTypeRaw = json['EventType'] ?? json['event_type'];
    final institutionRaw =
        json['InstitutionLocation'] ?? json['institution_location'];
    final headquarterRaw =
        json['HeadquarterLocation'] ?? json['headquarter_location'];

    return Event(
      id: json['ID'] ?? json['id'] ?? 0,
      name: json['Name'] ?? json['name'] ?? '',
      eventDateTime: DateTime.parse(
        json['EventDateTime'] ??
            json['event_datetime'] ??
            DateTime.now().toIso8601String(),
      ),
      location: json['Location'] ?? json['location'],
      maxParticipants: json['MaxParticipants'] ?? json['max_participants'] ?? 0,
      isMandatory: json['IsMandatory'] ?? json['is_mandatory'] ?? false,
      eventAttenders: attenders,
      eventTypeName: eventTypeRaw is Map<String, dynamic>
          ? (eventTypeRaw['EventTypeName'] ?? eventTypeRaw['event_type_name'])
          : null,
      institutionLocationFK:
          json['InstitutionLocationFK'] ?? json['institution_location_fk'],
      headquarterLocationFK:
          json['HeadquarterLocationFK'] ?? json['headquarter_location_fk'],
      institutionLocation: institutionRaw is Map<String, dynamic>
          ? Institution.fromJson(institutionRaw)
          : null,
      headquarterLocation: headquarterRaw is Map<String, dynamic>
          ? Headquarters.fromJson(headquarterRaw)
          : null,
    );
  }
}
