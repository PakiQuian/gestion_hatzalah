package repository

import (
	"context"
	"gestion-hatzalah/internal/model"

	"github.com/uptrace/bun"
)

type ItemRequestRepository struct {
	db *bun.DB
}

func NewItemRequestRepository(db *bun.DB) *ItemRequestRepository {
	return &ItemRequestRepository{db: db}
}

func (r *ItemRequestRepository) GetAll(ctx context.Context) ([]model.ItemRequest, error) {
	var requests []model.ItemRequest
	err := r.db.NewSelect().
		Model(&requests).
		Relation("RequesterVolunteer").
		Relation("SourceHeadquarter").
		Relation("Item").
		Scan(ctx)
	return requests, err
}

func (r *ItemRequestRepository) Create(ctx context.Context, request *model.ItemRequest) error {
	_, err := r.db.NewInsert().Model(request).Exec(ctx)
	return err
}

func (r *ItemRequestRepository) GetByID(ctx context.Context, id int64) (*model.ItemRequest, error) {
	var request model.ItemRequest
	err := r.db.NewSelect().
		Model(&request).
		Relation("RequesterVolunteer").
		Relation("SourceHeadquarter").
		Relation("Item").
		Where("ir.id = ?", id).
		Scan(ctx)
	if err != nil {
		return nil, err
	}
	return &request, nil
}

func (r *ItemRequestRepository) GetByRequesterVolunteerFK(ctx context.Context, volunteerFK int64) ([]model.ItemRequest, error) {
	var requests []model.ItemRequest
	err := r.db.NewSelect().
		Model(&requests).
		Relation("RequesterVolunteer").
		Relation("SourceHeadquarter").
		Relation("Item").
		Where("ir.requester_volunteer_fk = ?", volunteerFK).
		Order("ir.request_date DESC").
		Scan(ctx)
	return requests, err
}

func (r *ItemRequestRepository) GetBySourceHeadquarterFK(ctx context.Context, headquarterFK int64) ([]model.ItemRequest, error) {
	var requests []model.ItemRequest
	err := r.db.NewSelect().
		Model(&requests).
		Relation("RequesterVolunteer").
		Relation("SourceHeadquarter").
		Relation("Item").
		Where("ir.source_headquarter_fk = ?", headquarterFK).
		Order("ir.request_date DESC").
		Scan(ctx)
	return requests, err
}

func (r *ItemRequestRepository) GetByItemFK(ctx context.Context, itemFK int64) ([]model.ItemRequest, error) {
	var requests []model.ItemRequest
	err := r.db.NewSelect().
		Model(&requests).
		Relation("RequesterVolunteer").
		Relation("SourceHeadquarter").
		Relation("Item").
		Where("ir.item_fk = ?", itemFK).
		Order("ir.request_date DESC").
		Scan(ctx)
	return requests, err
}

func (r *ItemRequestRepository) GetPendingRequests(ctx context.Context) ([]model.ItemRequest, error) {
	var requests []model.ItemRequest
	err := r.db.NewSelect().
		Model(&requests).
		Relation("RequesterVolunteer").
		Relation("SourceHeadquarter").
		Relation("Item").
		Where("ir.is_ready = ?", false).
		Order("ir.request_date ASC").
		Scan(ctx)
	return requests, err
}

func (r *ItemRequestRepository) GetReadyRequests(ctx context.Context) ([]model.ItemRequest, error) {
	var requests []model.ItemRequest
	err := r.db.NewSelect().
		Model(&requests).
		Relation("RequesterVolunteer").
		Relation("SourceHeadquarter").
		Relation("Item").
		Where("ir.is_ready = ?", true).
		Order("ir.request_date DESC").
		Scan(ctx)
	return requests, err
}

func (r *ItemRequestRepository) Update(ctx context.Context, request *model.ItemRequest) error {
	_, err := r.db.NewUpdate().Model(request).Where("id = ?", request.ID).Exec(ctx)
	return err
}

func (r *ItemRequestRepository) Delete(ctx context.Context, id int64) error {
	_, err := r.db.NewDelete().Model((*model.ItemRequest)(nil)).Where("id = ?", id).Exec(ctx)
	return err
}

func (r *ItemRequestRepository) MarkAsReady(ctx context.Context, id int64) error {
	_, err := r.db.NewUpdate().
		Model((*model.ItemRequest)(nil)).
		Set("is_ready = ?", true).
		Where("id = ?", id).
		Exec(ctx)
	return err
}
