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
      recordTime: DateTime.parse(
        json['recordTime'] ??
            json['record_time'] as String? ??
            DateTime.now().toIso8601String(),
      ),
      eyeOpening: (json['eyes'] ?? json['eye_opening'] as int?) ?? 4,
      verbalResponse: (json['verbal'] ?? json['verbal_response'] as int?) ?? 5,
      motorResponse: (json['motor'] ?? json['motor_response'] as int?) ?? 6,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'recordTime': recordTime.toUtc().toIso8601String(),
      'eyes': eyeOpening,
      'verbal': verbalResponse,
      'motor': motorResponse,
      'totalScore': totalScore,
    };
  }
}
