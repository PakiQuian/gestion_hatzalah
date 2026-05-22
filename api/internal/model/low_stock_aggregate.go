package model

// LowStockAggregate is one row of the per-(item, location) low-stock query.
// Lives in the model package so both repository and mailer can reference it
// without creating an import cycle.
type LowStockAggregate struct {
	HeadquarterFK     int64   `bun:"headquarter_fk" json:"headquarterFK"`
	HeadquarterName   string  `bun:"headquarter_name" json:"headquarterName"`
	ItemFK            int64   `bun:"item_fk" json:"itemFK"`
	ItemName          string  `bun:"item_name" json:"itemName"`
	UnitOfMeasure     string  `bun:"unit_of_measure" json:"unitOfMeasure"`
	LowStockThreshold float64 `bun:"low_stock_threshold" json:"lowStockThreshold"`
	TotalRemaining    float64 `bun:"total_remaining" json:"totalRemaining"`
}
