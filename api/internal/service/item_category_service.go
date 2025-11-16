package service

import (
	"context"
	"gestion-hatzalah/internal/model"
	"gestion-hatzalah/internal/repository"
)

type ItemCategoryService struct {
	repo *repository.ItemCategoryRepository
}

func NewItemCategoryService(repo *repository.ItemCategoryRepository) *ItemCategoryService {
	return &ItemCategoryService{repo: repo}
}

func (s *ItemCategoryService) ListItemCategories(ctx context.Context, search string) ([]model.ItemCategory, error) {
	return s.repo.GetAll(ctx, search)
}

func (s *ItemCategoryService) CreateItemCategory(ctx context.Context, itemCategory *model.ItemCategory) error {
	return s.repo.Create(ctx, itemCategory)
}

func (s *ItemCategoryService) GetItemCategoryByID(ctx context.Context, id int64) (*model.ItemCategory, error) {
	return s.repo.GetByID(ctx, id)
}

func (s *ItemCategoryService) GetItemCategoryByName(ctx context.Context, name string) (*model.ItemCategory, error) {
	return s.repo.GetByName(ctx, name)
}

func (s *ItemCategoryService) UpdateItemCategory(ctx context.Context, itemCategory *model.ItemCategory) error {
	return s.repo.Update(ctx, itemCategory)
}

func (s *ItemCategoryService) DeleteItemCategory(ctx context.Context, id int64) error {
	return s.repo.Delete(ctx, id)
}
