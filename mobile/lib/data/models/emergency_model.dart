class Emergency {
  final int id;
  final String address;
  final DateTime dateTime;
  final int reportFK;

  // Patient information
  final String patientName;
  final String patientLastname;
  final int patientAge;
  final String patientDNI;
  final String patientSex;
  final String patientPhone;

  // Emergency service details
  final String callReason;
  final int triageLevel;
  final DateTime? arrivalDateTime;
  final DateTime? endServiceDateTime;
  final bool active;

  final DateTime? createdAt;
  final DateTime? updatedAt;

  Emergency({
    required this.id,
    required this.address,
    required this.dateTime,
    required this.reportFK,
    required this.patientName,
    required this.patientLastname,
    required this.patientAge,
    required this.patientDNI,
    required this.patientSex,
    required this.patientPhone,
    required this.callReason,
    this.triageLevel = 0,
    this.arrivalDateTime,
    this.endServiceDateTime,
    this.active = true,
    this.createdAt,
    this.updatedAt,
  });

  factory Emergency.fromJson(Map<String, dynamic> json) {
    return Emergency(
      id: json['id'] is int ? json['id'] : int.parse(json['id'].toString()),
      address: json['address'] ?? '',
      dateTime: DateTime.parse(json['dateTime'] ?? json['date_time'] ?? DateTime.now().toIso8601String()),
      reportFK: (json['reportFK'] ?? json['report_fk']) != null
          ? (json['reportFK'] ?? json['report_fk']) is int
              ? (json['reportFK'] ?? json['report_fk'])
              : int.parse((json['reportFK'] ?? json['report_fk']).toString())
          : 0,
      patientName: json['patientName'] ?? json['patient_name'] ?? '',
      patientLastname: json['patientLastName'] ?? json['patient_lastname'] ?? '',
      patientAge: (json['patientAge'] ?? json['patient_age']) != null
          ? (json['patientAge'] ?? json['patient_age']) is int
              ? (json['patientAge'] ?? json['patient_age'])
              : int.parse((json['patientAge'] ?? json['patient_age']).toString())
          : 0,
      patientDNI: json['patientDNI'] ?? json['patient_dni'] ?? '',
      patientSex: json['patientSex'] ?? json['patient_sex'] ?? '',
      patientPhone: json['patientPhone'] ?? json['patient_phone'] ?? '',
      callReason: json['callReason'] ?? json['call_reason'] ?? '',
      triageLevel: (json['triageLevel'] ?? json['triage_level']) != null
          ? (json['triageLevel'] ?? json['triage_level']) is int
              ? (json['triageLevel'] ?? json['triage_level'])
              : int.tryParse((json['triageLevel'] ?? json['triage_level']).toString()) ?? 0
          : 0,
      arrivalDateTime: (json['arrivalDateTime'] ?? json['arrival_date_time']) != null
          ? DateTime.parse(json['arrivalDateTime'] ?? json['arrival_date_time'])
          : null,
      endServiceDateTime: (json['endServiceDateTime'] ?? json['end_service_datetime']) != null
          ? DateTime.parse(json['endServiceDateTime'] ?? json['end_service_datetime'])
          : null,
      active: json['active'] ?? true,
      createdAt: (json['createdAt'] ?? json['created_at']) != null
          ? DateTime.parse(json['createdAt'] ?? json['created_at'])
          : null,
      updatedAt: (json['updatedAt'] ?? json['updated_at']) != null
          ? DateTime.parse(json['updatedAt'] ?? json['updated_at'])
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'address': address,
      'date_time': dateTime.toIso8601String(),
      'report_fk': reportFK,
      'patient_name': patientName,
      'patient_lastname': patientLastname,
      'patient_age': patientAge,
      'patient_dni': patientDNI,
      'patient_sex': patientSex,
      'patient_phone': patientPhone,
      'call_reason': callReason,
      if (arrivalDateTime != null)
        'arrival_date_time': arrivalDateTime!.toIso8601String(),
      if (endServiceDateTime != null)
        'end_service_date_time': endServiceDateTime!.toIso8601String(),
      if (createdAt != null) 'created_at': createdAt!.toIso8601String(),
      if (updatedAt != null) 'updated_at': updatedAt!.toIso8601String(),
    };
  }

  Map<String, dynamic> toCreateJson() {
    return {
      'address': address,
      'date_time': dateTime.toIso8601String(),
      'report_fk': reportFK,
      'patient_name': patientName,
      'patient_lastname': patientLastname,
      'patient_age': patientAge,
      'patient_dni': patientDNI,
      'patient_sex': patientSex,
      'patient_phone': patientPhone,
      'call_reason': callReason,
      if (arrivalDateTime != null)
        'arrival_date_time': arrivalDateTime!.toIso8601String(),
      if (endServiceDateTime != null)
        'end_service_date_time': endServiceDateTime!.toIso8601String(),
    };
  }
}

