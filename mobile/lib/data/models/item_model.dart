class ItemCategory {
  final int id;
  final String name;
  final String? description;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  ItemCategory({
    required this.id,
    required this.name,
    this.description,
    this.createdAt,
    this.updatedAt,
  });

  factory ItemCategory.fromJson(Map<String, dynamic> json) {
    return ItemCategory(
      id: json['id'] is int ? json['id'] : int.parse(json['id'].toString()),
      name: json['name'] ?? '',
      description: json['description'],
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
      if (description != null) 'description': description,
      if (createdAt != null) 'createdAt': createdAt!.toIso8601String(),
      if (updatedAt != null) 'updatedAt': updatedAt!.toIso8601String(),
    };
  }
}

class Item {
  final int id;
  final String name;
  final String description;
  final bool isTraceable;
  final bool requiresMaintenance;
  final int maintenanceIntervalDays;
  final int itemCategoryFK;
  final DateTime? createdAt;
  final DateTime? updatedAt;
  final ItemCategory? itemCategory;

  Item({
    required this.id,
    required this.name,
    required this.description,
    required this.isTraceable,
    required this.requiresMaintenance,
    required this.maintenanceIntervalDays,
    required this.itemCategoryFK,
    this.createdAt,
    this.updatedAt,
    this.itemCategory,
  });

  factory Item.fromJson(Map<String, dynamic> json) {
    return Item(
      id: json['id'] is int ? json['id'] : int.parse(json['id'].toString()),
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      isTraceable: json['isTraceable'] ?? json['is_traceable'] ?? false,
      requiresMaintenance:
          json['requiresMaintenance'] ?? json['requires_maintenance'] ?? false,
      maintenanceIntervalDays: json['maintenanceIntervalDays'] ??
          json['maintenance_interval_days'] ??
          0,
      itemCategoryFK: (json['itemCategoryFK'] ?? json['item_category_fk']) != null
          ? (json['itemCategoryFK'] is int
              ? json['itemCategoryFK']
              : int.parse((json['itemCategoryFK'] ?? json['item_category_fk']).toString()))
          : 0,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'])
          : null,
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'])
          : null,
      itemCategory: json['item'] != null && json['item']['itemCategory'] != null
          ? ItemCategory.fromJson(json['item']['itemCategory'])
          : json['itemCategory'] != null
              ? ItemCategory.fromJson(json['itemCategory'])
              : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'description': description,
      'isTraceable': isTraceable,
      'requiresMaintenance': requiresMaintenance,
      'maintenanceIntervalDays': maintenanceIntervalDays,
      'itemCategoryFK': itemCategoryFK,
      if (createdAt != null) 'createdAt': createdAt!.toIso8601String(),
      if (updatedAt != null) 'updatedAt': updatedAt!.toIso8601String(),
      if (itemCategory != null) 'itemCategory': itemCategory!.toJson(),
    };
  }
}

