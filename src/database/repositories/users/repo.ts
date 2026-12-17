import { db } from "@/database/drizzle";
import { users } from "@/database/schema";
import { eq, ilike, or } from "drizzle-orm";

/** Get a user by ID. */
export const getUserById = async (userId: string) => {
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      bio: users.bio,
      age: users.age,
      gender: users.gender,
      image: users.image,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return user;
};

// For fetching a user
export type User = typeof users.$inferSelect;

// For updating a user (partial)
export type UpdateUserInput = Partial<
  Pick<User, "name" | "bio" | "age" | "gender" | "image">
>;

/** Partial update; only provided fields are written. */
export const updateUser = async (userId: string, data: UpdateUserInput) => {
  const [user] = await db
    .update(users)
    .set({
      ...(data.name !== undefined && { name: data.name }),
      ...(data.bio !== undefined && { bio: data.bio }),
      ...(data.age !== undefined && { age: data.age }),
      ...(data.gender !== undefined && { gender: data.gender }),
      ...(data.image !== undefined && { image: data.image }),
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning();

  return user;
};

/** Search users by name or email (for assignee / member picker). */
export const searchUsers = async (params: {
  search: string;
  limit: number;
}) => {
  const { search, limit } = params;

  return await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      image: users.image,
    })
    .from(users)
    .where(
      or(ilike(users.name, `%${search}%`), ilike(users.email, `%${search}%`)),
    )
    .limit(limit);
};


/** Get a user by email (exact match, case-insensitive). */
export const getUserByEmail = async (email: string) => {
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      image: users.image,
    })
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()))
    .limit(1);

  return user;
};