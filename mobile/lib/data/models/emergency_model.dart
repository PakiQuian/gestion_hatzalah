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
  final DateTime? arrivalDateTime;
  final DateTime? endServiceDateTime;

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
    this.arrivalDateTime,
    this.endServiceDateTime,
    this.createdAt,
    this.updatedAt,
  });

  factory Emergency.fromJson(Map<String, dynamic> json) {
    return Emergency(
      id: json['id'] is int ? json['id'] : int.parse(json['id'].toString()),
      address: json['address'] ?? '',
      dateTime: DateTime.parse(json['date_time']),
      reportFK: json['report_fk'] is int
          ? json['report_fk']
          : int.parse(json['report_fk'].toString()),
      patientName: json['patient_name'] ?? '',
      patientLastname: json['patient_lastname'] ?? '',
      patientAge: json['patient_age'] is int
          ? json['patient_age']
          : int.parse(json['patient_age'].toString()),
      patientDNI: json['patient_dni'] ?? '',
      patientSex: json['patient_sex'] ?? '',
      patientPhone: json['patient_phone'] ?? '',
      callReason: json['call_reason'] ?? '',
      arrivalDateTime: json['arrival_date_time'] != null
          ? DateTime.parse(json['arrival_date_time'])
          : null,
      endServiceDateTime: json['end_service_date_time'] != null
          ? DateTime.parse(json['end_service_date_time'])
          : null,
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'])
          : null,
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'])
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

