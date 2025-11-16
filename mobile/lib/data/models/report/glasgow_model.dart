class Glasgow {
  DateTime recordTime;
  int eyeOpening;
  int verbalResponse;
  int motorResponse;
  int totalScore;

  Glasgow({
    required this.recordTime,
    this.eyeOpening = 4,
    this.verbalResponse = 5,
    this.motorResponse = 6,
  }) : totalScore = eyeOpening + verbalResponse + motorResponse;

  factory Glasgow.fromJson(Map<String, dynamic> json) {
    return Glasgow(
      recordTime: DateTime.parse(json['record_time'] as String),
      eyeOpening: (json['eye_opening'] as int?) ?? 4,
      verbalResponse: (json['verbal_response'] as int?) ?? 5,
      motorResponse: (json['motor_response'] as int?) ?? 6,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'record_time': recordTime.toIso8601String(),
      'eye_opening': eyeOpening,
      'verbal_response': verbalResponse,
      'motor_response': motorResponse,
      'total_score': totalScore,
    };
  }
}