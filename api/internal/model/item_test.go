package model_test

import (
	"testing"

	"gestion-hatzalah/internal/model"
)

func TestIsValidTrackingMode(t *testing.T) {
	t.Parallel()

	valid := []string{
		model.TrackingModeSerializedSingle,
		model.TrackingModeSerializedPack,
		model.TrackingModeSerializedVolumetric,
		model.TrackingModeBulk,
	}
	for _, mode := range valid {
		if !model.IsValidTrackingMode(mode) {
			t.Errorf("expected %q to be valid", mode)
		}
	}
	if model.IsValidTrackingMode("") {
		t.Errorf("empty string should be invalid")
	}
	if model.IsValidTrackingMode("nonsense") {
		t.Errorf("'nonsense' should be invalid")
	}
}

func TestInitialRemainingQuantity(t *testing.T) {
	t.Parallel()

	pack := 30.0

	cases := []struct {
		name     string
		item     model.Item
		expected float64
	}{
		{
			name:     "serialized_single defaults to 1",
			item:     model.Item{TrackingMode: model.TrackingModeSerializedSingle},
			expected: 1.0,
		},
		{
			name:     "bulk defaults to 1",
			item:     model.Item{TrackingMode: model.TrackingModeBulk},
			expected: 1.0,
		},
		{
			name: "serialized_pack uses pack_size",
			item: model.Item{
				TrackingMode: model.TrackingModeSerializedPack,
				PackSize:     &pack,
			},
			expected: 30.0,
		},
		{
			name: "serialized_volumetric uses pack_size",
			item: model.Item{
				TrackingMode: model.TrackingModeSerializedVolumetric,
				PackSize:     &pack,
			},
			expected: 30.0,
		},
		{
			name: "serialized_pack without pack_size falls back to 1",
			item: model.Item{
				TrackingMode: model.TrackingModeSerializedPack,
			},
			expected: 1.0,
		},
	}
	for _, c := range cases {
		c := c
		t.Run(c.name, func(t *testing.T) {
			t.Parallel()
			got := c.item.InitialRemainingQuantity()
			if got != c.expected {
				t.Fatalf("expected %v, got %v", c.expected, got)
			}
		})
	}
}
