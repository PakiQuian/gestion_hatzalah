export type User = {
  id: number;
  email: string;
  password?: string;
  name: string;
  lastName: string;
  createdAt: string;
  updatedAt: string;
};

export type UserWithRoles = User & {
  roles: { id: number; name: string }[];
};
