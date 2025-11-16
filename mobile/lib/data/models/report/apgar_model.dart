class Apgar {
  DateTime recordTime;
  int appearance;
  int pulse;
  int grimace;
  int activity;
  int respiration;
  int totalScore;

  Apgar({
    required this.recordTime,
    this.appearance = 2,
    this.pulse = 2,
    this.grimace = 2,
    this.activity = 2,
    this.respiration = 2,
  }) : totalScore = appearance + pulse + grimace + activity + respiration;

  factory Apgar.fromJson(Map<String, dynamic> json) {
    return Apgar(
      recordTime: DateTime.parse(json['record_time'] as String),
      appearance: (json['appearance'] as int?) ?? 2,
      pulse: (json['pulse'] as int?) ?? 2,
      grimace: (json['grimace'] as int?) ?? 2,
      activity: (json['activity'] as int?) ?? 2,
      respiration: (json['respiration'] as int?) ?? 2,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'record_time': recordTime.toIso8601String(),
      'appearance': appearance,
      'pulse': pulse,
      'grimace': grimace,
      'activity': activity,
      'respiration': respiration,
      'total_score': totalScore,
    };
  }
}