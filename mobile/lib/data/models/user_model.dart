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
    // Handle ID - can be int, int64, or string, and might be null
    int parseId(dynamic idValue) {
      if (idValue == null) {
        throw FormatException('User ID cannot be null');
      }
      if (idValue is int) {
        return idValue;
      }
      if (idValue is String) {
        if (idValue.isEmpty || idValue == 'null') {
          throw FormatException('User ID cannot be null or empty');
        }
        return int.parse(idValue);
      }
      return int.parse(idValue.toString());
    }

    // Try different field name variations
    final idValue =
        json['id'] ?? json['ID'] ?? json['user_id'] ?? json['userId'];
    final emailValue =
        json['email'] ?? json['Email'] ?? json['Mail'] ?? json['mail'];
    final nameValue =
        json['name'] ?? json['Name'] ?? json['firstName'] ?? json['first_name'];
    final lastnameValue =
        json['lastName'] ??
        json['Lastname'] ??
        json['lastname'] ??
        json['last_name'];

    return User(
      id: parseId(idValue),
      mail: emailValue ?? '',
      name: nameValue ?? '',
      lastname: lastnameValue ?? '',
      createdAt: json['createdAt'] != null || json['CreatedAt'] != null
          ? DateTime.parse(json['createdAt'] ?? json['CreatedAt'])
          : null,
      updatedAt: json['updatedAt'] != null || json['UpdatedAt'] != null
          ? DateTime.parse(json['updatedAt'] ?? json['UpdatedAt'])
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
    return {'mail': mail, 'name': name, 'lastname': lastname};
  }
}
