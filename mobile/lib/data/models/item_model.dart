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

/// Tracking modes drive how stock is measured and how the user enters consumption.
class ItemTrackingMode {
  static const String serializedSingle = 'serialized_single';
  static const String serializedPack = 'serialized_pack';
  static const String serializedVolumetric = 'serialized_volumetric';
  static const String bulk = 'bulk';
}

class Item {
  final int id;
  final String name;
  final String description;
  final bool isTraceable;
  final bool requiresMaintenance;
  final int maintenanceIntervalDays;
  final int itemCategoryFK;
  final String trackingMode;
  final String unitOfMeasure;
  final double? packSize;
  final String? containerUnit;
  final double? lowStockThreshold;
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
    this.trackingMode = ItemTrackingMode.serializedSingle,
    this.unitOfMeasure = 'unit',
    this.packSize,
    this.containerUnit,
    this.lowStockThreshold,
    this.createdAt,
    this.updatedAt,
    this.itemCategory,
  });

  static double? _parseDouble(dynamic v) {
    if (v == null) return null;
    if (v is num) return v.toDouble();
    return double.tryParse(v.toString());
  }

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
      trackingMode: (json['trackingMode'] ?? json['tracking_mode'] ?? ItemTrackingMode.serializedSingle).toString(),
      unitOfMeasure: (json['unitOfMeasure'] ?? json['unit_of_measure'] ?? 'unit').toString(),
      packSize: _parseDouble(json['packSize'] ?? json['pack_size']),
      containerUnit: json['containerUnit']?.toString(),
      lowStockThreshold: _parseDouble(json['lowStockThreshold'] ?? json['low_stock_threshold']),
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
      'trackingMode': trackingMode,
      'unitOfMeasure': unitOfMeasure,
      if (packSize != null) 'packSize': packSize,
      if (containerUnit != null) 'containerUnit': containerUnit,
      if (lowStockThreshold != null) 'lowStockThreshold': lowStockThreshold,
      if (createdAt != null) 'createdAt': createdAt!.toIso8601String(),
      if (updatedAt != null) 'updatedAt': updatedAt!.toIso8601String(),
      if (itemCategory != null) 'itemCategory': itemCategory!.toJson(),
    };
  }
}

