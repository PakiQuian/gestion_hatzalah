package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type ItemRequestService struct {
	repo *repository.ItemRequestRepository
}

func NewItemRequestService(repo *repository.ItemRequestRepository) *ItemRequestService {
	return &ItemRequestService{repo: repo}
}

func (s *ItemRequestService) ListItemRequests(ctx context.Context) ([]model.ItemRequest, error) {
	return s.repo.GetAll(ctx)
}

func (s *ItemRequestService) CreateItemRequest(ctx context.Context, request *model.ItemRequest) error {
	return s.repo.Create(ctx, request)
}

func (s *ItemRequestService) GetItemRequestByID(ctx context.Context, id int64) (*model.ItemRequest, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *ItemRequestService) GetItemRequestsByRequesterVolunteerFK(ctx context.Context, volunteerFK int64) ([]model.ItemRequest, error) {
	return s.repo.GetByRequesterVolunteerFK(ctx, volunteerFK)
}

func (s *ItemRequestService) GetItemRequestsBySourceHeadquarterFK(ctx context.Context, headquarterFK int64) ([]model.ItemRequest, error) {
	return s.repo.GetBySourceHeadquarterFK(ctx, headquarterFK)
}

func (s *ItemRequestService) GetItemRequestsByItemFK(ctx context.Context, itemFK int64) ([]model.ItemRequest, error) {
	return s.repo.GetByItemFK(ctx, itemFK)
}

func (s *ItemRequestService) GetPendingItemRequests(ctx context.Context) ([]model.ItemRequest, error) {
	return s.repo.GetPendingRequests(ctx)
}

func (s *ItemRequestService) GetReadyItemRequests(ctx context.Context) ([]model.ItemRequest, error) {
	return s.repo.GetReadyRequests(ctx)
}

func (s *ItemRequestService) UpdateItemRequest(ctx context.Context, request *model.ItemRequest) error {
	return s.repo.Update(ctx, request)
}

func (s *ItemRequestService) DeleteItemRequest(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}

func (s *ItemRequestService) MarkAsReady(ctx context.Context, id int64) error {
	return s.repo.MarkAsReady(ctx, id)
}
