export type ItemCategory = {
  id: number;
  name: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateItemCategoryRequest = {
  name: string;
};

export type UpdateItemCategoryRequest = {
  name: string;
};

