package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type ItemService struct {
	repo *repository.ItemRepository
}

func NewItemService(repo *repository.ItemRepository) *ItemService {
	return &ItemService{repo: repo}
}

func (s *ItemService) ListItems(ctx context.Context, search string) ([]model.Item, error) {
	return s.repo.GetAll(ctx, search)
}

func (s *ItemService) CreateItem(ctx context.Context, item *model.Item) error {
	return s.repo.Create(ctx, item)
}

func (s *ItemService) GetItemByID(ctx context.Context, id int64) (*model.Item, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *ItemService) GetItemsByItemCategoryFK(ctx context.Context, itemCategoryFK int64) ([]model.Item, error) {
	return s.repo.GetByItemCategoryFK(ctx, itemCategoryFK)
}

func (s *ItemService) GetItemByName(ctx context.Context, name string) (*model.Item, error) {
	return s.repo.GetByName(ctx, name)
}

func (s *ItemService) GetTraceableItems(ctx context.Context) ([]model.Item, error) {
	return s.repo.GetTraceableItems(ctx)
}

func (s *ItemService) GetItemsRequiringMaintenance(ctx context.Context) ([]model.Item, error) {
	return s.repo.GetItemsRequiringMaintenance(ctx)
}

func (s *ItemService) UpdateItem(ctx context.Context, item *model.Item) error {
	return s.repo.Update(ctx, item)
}

func (s *ItemService) DeleteItem(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
