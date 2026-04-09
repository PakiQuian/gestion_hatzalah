class Headquarters {
  final int id;
  final String name;
  final String address;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  Headquarters({
    required this.id,
    required this.name,
    required this.address,
    this.createdAt,
    this.updatedAt,
  });

  factory Headquarters.fromJson(Map<String, dynamic> json) {
    return Headquarters(
      id: json['id'] is int ? json['id'] : int.parse(json['id'].toString()),
      name: json['name'] ?? '',
      address: json['address'] ?? '',
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'])
          : null,
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'])
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'address': address,
      if (createdAt != null) 'createdAt': createdAt!.toIso8601String(),
      if (updatedAt != null) 'updatedAt': updatedAt!.toIso8601String(),
    };
  }

  @override
  String toString() => name;
}
