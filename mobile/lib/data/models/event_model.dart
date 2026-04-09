// Project imports:
import 'event_attender_model.dart';

class Event {
  final int id;
  final String name;
  final DateTime eventDateTime;
  final String? location;
  final int maxParticipants;
  final bool isMandatory;
  final List<EventAttender> eventAttenders;

  Event({
    required this.id,
    required this.name,
    required this.eventDateTime,
    this.location,
    required this.maxParticipants,
    required this.isMandatory,
    required this.eventAttenders,
  });

  int get attendeeCount => eventAttenders.length;

  bool get isFull => attendeeCount >= maxParticipants;

  bool isUserSubscribed(int userId) =>
      eventAttenders.any((a) => a.userFK == userId);

  factory Event.fromJson(Map<String, dynamic> json) {
    final attendersRaw = json['EventAttenders'] ?? json['event_attenders'] ?? [];
    final attenders = (attendersRaw as List)
        .map((a) => EventAttender.fromJson(a as Map<String, dynamic>))
        .toList();

    return Event(
      id: json['ID'] ?? json['id'] ?? 0,
      name: json['Name'] ?? json['name'] ?? '',
      eventDateTime: DateTime.parse(
        json['EventDateTime'] ?? json['event_datetime'] ?? DateTime.now().toIso8601String(),
      ),
      location: json['Location'] ?? json['location'],
      maxParticipants: json['MaxParticipants'] ?? json['max_participants'] ?? 0,
      isMandatory: json['IsMandatory'] ?? json['is_mandatory'] ?? false,
      eventAttenders: attenders,
    );
  }
}
