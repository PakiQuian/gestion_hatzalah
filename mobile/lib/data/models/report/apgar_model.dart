class Apgar {
  int? scoreMinute;
  int appearance;
  int pulse;
  int grimace;
  int activity;
  int respiration;
  int totalScore;

  Apgar({
    this.scoreMinute,
    this.appearance = 2,
    this.pulse = 2,
    this.grimace = 2,
    this.activity = 2,
    this.respiration = 2,
  }) : totalScore = appearance + pulse + grimace + activity + respiration;

  factory Apgar.fromJson(Map<String, dynamic> json) {
    return Apgar(
      scoreMinute: json['scoreMinute'] as int?,
      appearance: (json['appearance'] as int?) ?? 2,
      pulse: (json['pulse'] as int?) ?? 2,
      grimace: (json['grimace'] as int?) ?? 2,
      activity: (json['activity'] as int?) ?? 2,
      respiration: (json['respiration'] as int?) ?? 2,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      if (scoreMinute != null) 'scoreMinute': scoreMinute,
      'appearance': appearance,
      'pulse': pulse,
      'grimace': grimace,
      'activity': activity,
      'respiration': respiration,
      'totalScore': totalScore,
    };
  }
}
