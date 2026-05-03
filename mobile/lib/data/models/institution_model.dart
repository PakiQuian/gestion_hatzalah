class Institution {
  final int id;
  final String name;
  final String address;
  final String phone;

  Institution({
    required this.id,
    required this.name,
    required this.address,
    required this.phone,
  });

  factory Institution.fromJson(Map<String, dynamic> json) {
    return Institution(
      id: json['id'] as int? ?? json['ID'] as int? ?? 0,
      name: json['name'] as String? ?? json['Name'] as String? ?? '',
      address: json['address'] as String? ?? json['Address'] as String? ?? '',
      phone: json['phone'] as String? ?? json['Phone'] as String? ?? '',
    );
  }
}
