class VitalSign {
  DateTime recordTime;
  int? pulse;
  int? ventilation;
  String avpuScale;
  double? glucose;
  double? temperature;
  String skinCondition;
  String pupilsCondition;

  VitalSign({
    required this.recordTime,
    this.pulse,
    this.ventilation,
    this.avpuScale = 'A',
    this.glucose,
    this.temperature,
    this.skinCondition = '',
    this.pupilsCondition = '',
  });

  factory VitalSign.fromJson(Map<String, dynamic> json) {
    return VitalSign(
      recordTime: DateTime.parse(json['record_time']),
      pulse: json['pulse'] as int?,
      ventilation: json['ventilation'] as int?,
      avpuScale: (json['avpu_scale'] as String?) ?? 'A',
      glucose: json['glucose'] != null ? (json['glucose'] as num).toDouble() : null,
      temperature: json['temperature'] != null ? (json['temperature'] as num).toDouble() : null,
      skinCondition: (json['skin_condition'] as String?) ?? '',
      pupilsCondition: (json['pupils_condition'] as String?) ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'record_time': recordTime.toIso8601String(),
      if (pulse != null) 'pulse': pulse,
      if (ventilation != null) 'ventilation': ventilation,
      'avpu_scale': avpuScale,
      if (glucose != null) 'glucose': glucose,
      if (temperature != null) 'temperature': temperature,
      'skin_condition': skinCondition,
      'pupils_condition': pupilsCondition,
    };
  }
}