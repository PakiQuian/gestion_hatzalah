class Treatment {
  String treatmentType;
  String details;

  Treatment({this.treatmentType = '', this.details = ''});

  factory Treatment.fromJson(Map<String, dynamic> json) {
    return Treatment(
      treatmentType:
          (json['treatmentType'] ?? json['treatment_type'] as String?) ?? '',
      details: (json['details'] as String?) ?? '',
    );
  }

  Map<String, dynamic> toJson() {
    return {'treatmentType': treatmentType, 'details': details};
  }
}
