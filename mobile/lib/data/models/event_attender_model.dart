class EventAttender {
  final int userFK;
  final int eventFK;

  EventAttender({required this.userFK, required this.eventFK});

  factory EventAttender.fromJson(Map<String, dynamic> json) {
    return EventAttender(
      userFK: json['UserFK'] ?? json['user_fk'] ?? json['userFK'] ?? 0,
      eventFK: json['EventFK'] ?? json['event_fk'] ?? json['eventFK'] ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'user_fk': userFK,
      'event_fk': eventFK,
    };
  }
}
