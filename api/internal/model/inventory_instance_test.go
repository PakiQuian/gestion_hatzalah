package model_test

import (
	"testing"

	"gestion-hatzalah/internal/model"
)

func ptrFloat(v float64) *float64 { return &v }

func TestComputeStatusFromRemaining_PreservesTerminalStatuses(t *testing.T) {
	t.Parallel()

	item := &model.Item{TrackingMode: model.TrackingModeSerializedSingle}
	got := model.ComputeStatusFromRemaining(item, 1.0, model.InstanceStatusExpired)
	if got != model.InstanceStatusExpired {
		t.Fatalf("expected expired to be preserved, got %q", got)
	}
	got = model.ComputeStatusFromRemaining(item, 1.0, model.InstanceStatusDiscarded)
	if got != model.InstanceStatusDiscarded {
		t.Fatalf("expected discarded to be preserved, got %q", got)
	}
}

func TestComputeStatusFromRemaining_ZeroForSerializedSingle(t *testing.T) {
	t.Parallel()

	item := &model.Item{TrackingMode: model.TrackingModeSerializedSingle}
	got := model.ComputeStatusFromRemaining(item, 0, model.InstanceStatusAvailable)
	if got != model.InstanceStatusConsumed {
		t.Fatalf("expected consumed for empty serialized_single, got %q", got)
	}
}

func TestComputeStatusFromRemaining_ZeroForOtherModes(t *testing.T) {
	t.Parallel()

	cases := []string{
		model.TrackingModeSerializedPack,
		model.TrackingModeSerializedVolumetric,
		model.TrackingModeBulk,
	}
	for _, mode := range cases {
		mode := mode
		t.Run(mode, func(t *testing.T) {
			t.Parallel()
			item := &model.Item{TrackingMode: mode}
			got := model.ComputeStatusFromRemaining(item, 0, model.InstanceStatusAvailable)
			if got != model.InstanceStatusEmpty {
				t.Fatalf("expected empty for %s at 0, got %q", mode, got)
			}
		})
	}
}

func TestComputeStatusFromRemaining_LowStockThresholdMarksPartial(t *testing.T) {
	t.Parallel()

	item := &model.Item{
		TrackingMode:      model.TrackingModeSerializedPack,
		PackSize:          ptrFloat(20),
		LowStockThreshold: ptrFloat(5),
	}
	got := model.ComputeStatusFromRemaining(item, 5, model.InstanceStatusAvailable)
	if got != model.InstanceStatusPartiallyUsed {
		t.Fatalf("expected partially_used when remaining<=threshold, got %q", got)
	}
}

func TestComputeStatusFromRemaining_BelowPackSizeMarksPartial(t *testing.T) {
	t.Parallel()

	item := &model.Item{
		TrackingMode: model.TrackingModeSerializedVolumetric,
		PackSize:     ptrFloat(500),
	}
	got := model.ComputeStatusFromRemaining(item, 250, model.InstanceStatusAvailable)
	if got != model.InstanceStatusPartiallyUsed {
		t.Fatalf("expected partially_used when remaining<pack_size, got %q", got)
	}
}

func TestComputeStatusFromRemaining_AvailableWhenFullPack(t *testing.T) {
	t.Parallel()

	item := &model.Item{
		TrackingMode: model.TrackingModeSerializedPack,
		PackSize:     ptrFloat(20),
	}
	got := model.ComputeStatusFromRemaining(item, 20, model.InstanceStatusAvailable)
	if got != model.InstanceStatusAvailable {
		t.Fatalf("expected available when remaining==pack_size, got %q", got)
	}
}

func TestComputeStatusFromRemaining_AvailableWithoutPack(t *testing.T) {
	t.Parallel()

	item := &model.Item{TrackingMode: model.TrackingModeSerializedSingle}
	got := model.ComputeStatusFromRemaining(item, 1, model.InstanceStatusAvailable)
	if got != model.InstanceStatusAvailable {
		t.Fatalf("expected available, got %q", got)
	}
}
