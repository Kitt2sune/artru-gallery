import { relations, sql } from "drizzle-orm";
import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name"),
  role: text("role", { enum: ["customer", "designer", "artist", "admin"] })
    .notNull()
    .default("customer"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const artistProfiles = sqliteTable("artist_profiles", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  pseudonym: text("pseudonym").notNull(),
  slug: text("slug").notNull().unique(),
  bio: text("bio"),
  photoUrl: text("photo_url"),
  city: text("city"),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const artworks = sqliteTable("artworks", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  year: integer("year").notNull(),
  medium: text("medium").notNull(),
  dimensions: text("dimensions").notNull(),
  price: integer("price").notNull(),
  imageUrl: text("image_url").notNull(),
  category: text("category").notNull(),
  widthCm: integer("width_cm"),
  heightCm: integer("height_cm"),
  color: text("color"),
  subject: text("subject"),
  artworkType: text("artwork_type"),
  inventory: text("inventory").notNull(),
  certificate: text("certificate"),
  description: text("description"),
  artistProfileId: text("artist_profile_id").references(() => artistProfiles.id),
  submissionId: text("submission_id"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const artworkReports = sqliteTable("artwork_reports", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  artworkId: text("artwork_id")
    .notNull()
    .unique()
    .references(() => artworks.id, { onDelete: "cascade" }),
  provenanceJson: text("provenance_json").notNull(),
  conditionJson: text("condition_json").notNull(),
  photosJson: text("photos_json").notNull(),
  canvasJson: text("canvas_json").notNull(),
  inspectorNote: text("inspector_note"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const submissions = sqliteTable("submissions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  artistProfileId: text("artist_profile_id")
    .notNull()
    .references(() => artistProfiles.id, { onDelete: "cascade" }),
  status: text("status", {
    enum: ["draft", "pending", "approved", "rejected"],
  })
    .notNull()
    .default("draft"),
  title: text("title").notNull(),
  year: integer("year").notNull(),
  medium: text("medium").notNull(),
  category: text("category").notNull(),
  color: text("color"),
  subject: text("subject"),
  artworkType: text("artwork_type"),
  price: integer("price").notNull(),
  widthCm: integer("width_cm").notNull(),
  heightCm: integer("height_cm").notNull(),
  depthCm: integer("depth_cm"),
  canvasType: text("canvas_type").notNull(),
  stretcherType: text("stretcher_type"),
  frameIncluded: integer("frame_included", { mode: "boolean" }).default(false),
  description: text("description"),
  mainImageUrl: text("main_image_url").notNull(),
  provenanceJson: text("provenance_json").notNull().default("[]"),
  conditionJson: text("condition_json").notNull().default("{}"),
  photosJson: text("photos_json").notNull().default("[]"),
  reviewNote: text("review_note"),
  artworkId: text("artwork_id").references(() => artworks.id),
  submittedAt: text("submitted_at"),
  reviewedAt: text("reviewed_at"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const cartItems = sqliteTable(
  "cart_items",
  {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    artworkId: text("artwork_id")
      .notNull()
      .references(() => artworks.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [uniqueIndex("cart_user_artwork").on(t.userId, t.artworkId)]
);

export const favorites = sqliteTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    artworkId: text("artwork_id")
      .notNull()
      .references(() => artworks.id, { onDelete: "cascade" }),
    createdAt: text("created_at")
      .notNull()
      .default(sql`(datetime('now'))`),
  },
  (t) => [uniqueIndex("fav_user_artwork").on(t.userId, t.artworkId)]
);

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  status: text("status", {
    enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
  })
    .notNull()
    .default("pending"),
  total: integer("total").notNull(),
  deliveryName: text("delivery_name").notNull(),
  deliveryPhone: text("delivery_phone").notNull(),
  deliveryEmail: text("delivery_email").notNull(),
  deliveryCity: text("delivery_city").notNull(),
  deliveryAddress: text("delivery_address").notNull(),
  deliveryZip: text("delivery_zip"),
  deliveryNotes: text("delivery_notes"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});

export const orderItems = sqliteTable("order_items", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  artworkId: text("artwork_id")
    .notNull()
    .references(() => artworks.id),
  title: text("title").notNull(),
  price: integer("price").notNull(),
  quantity: integer("quantity").notNull().default(1),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  artistProfile: one(artistProfiles, { fields: [users.id], references: [artistProfiles.userId] }),
  cartItems: many(cartItems),
  favorites: many(favorites),
  orders: many(orders),
}));

export const artistProfilesRelations = relations(artistProfiles, ({ one, many }) => ({
  user: one(users, { fields: [artistProfiles.userId], references: [users.id] }),
  submissions: many(submissions),
}));

export const submissionsRelations = relations(submissions, ({ one }) => ({
  artistProfile: one(artistProfiles, {
    fields: [submissions.artistProfileId],
    references: [artistProfiles.id],
  }),
  artwork: one(artworks, { fields: [submissions.artworkId], references: [artworks.id] }),
}));

export const artworksRelations = relations(artworks, ({ one, many }) => ({
  report: one(artworkReports, { fields: [artworks.id], references: [artworkReports.artworkId] }),
  artistProfile: one(artistProfiles, {
    fields: [artworks.artistProfileId],
    references: [artistProfiles.id],
  }),
  cartItems: many(cartItems),
  favorites: many(favorites),
}));

export type User = typeof users.$inferSelect;
export type Artwork = typeof artworks.$inferSelect;
export type ArtistProfile = typeof artistProfiles.$inferSelect;
export type Submission = typeof submissions.$inferSelect;
export type ArtworkReport = typeof artworkReports.$inferSelect;
export type Order = typeof orders.$inferSelect;

export type ProvenanceEntry = { date: string; event: string; place: string };
export type ConditionReport = {
  overall: string;
  surface: string;
  reverse: string;
  frame: string;
  uv: string;
};
export type ReportPhoto = { label: string; url: string; kind: string };
export type CanvasInfo = {
  widthCm: number;
  heightCm: number;
  depthCm?: number | null;
  canvasType: string;
  stretcherType?: string | null;
  frameIncluded?: boolean;
};
