class User {
  final int id;
  final String mail;
  final String name;
  final String lastname;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  User({
    required this.id,
    required this.mail,
    required this.name,
    required this.lastname,
    this.createdAt,
    this.updatedAt,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['ID'] is int ? json['ID'] : int.parse(json['ID'].toString()),
      mail: json['Mail'] ?? json['Mail'] ?? '',
      name: json['Name'] ?? '',
      lastname: json['Lastname'] ?? '',
      createdAt: json['CreatedAt'] != null
          ? DateTime.parse(json['CreatedAt'])
          : null,
      updatedAt: json['UpdatedAt'] != null
          ? DateTime.parse(json['UpdatedAt'])
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'mail': mail,
      'name': name,
      'lastname': lastname,
      if (createdAt != null) 'created_at': createdAt!.toIso8601String(),
      if (updatedAt != null) 'updated_at': updatedAt!.toIso8601String(),
    };
  }

  Map<String, dynamic> toCreateJson() {
    return {
      'mail': mail,
      'name': name,
      'lastname': lastname,
    };
  }
}

