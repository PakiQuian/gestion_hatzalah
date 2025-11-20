class Injury {
  String injuryType;
  String location;
  String description;

  Injury({this.injuryType = '', this.location = '', this.description = ''});

  factory Injury.fromJson(Map<String, dynamic> json) {
    return Injury(
      injuryType: (json['injuryType'] ?? json['injury_type'] as String?) ?? '',
      location: (json['location'] as String?) ?? '',
      description: (json['description'] as String?) ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'injuryType': injuryType,
      'location': location,
      'description': description,
    };
  }
}
