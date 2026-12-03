ALTER TABLE "Product"
ADD COLUMN "garmentType" TEXT NOT NULL DEFAULT 'Suit',
ADD COLUMN "includedGarments" TEXT,
ADD COLUMN "fabricComposition" TEXT,
ADD COLUMN "fit" TEXT,
ADD COLUMN "countryOfManufacture" TEXT,
ADD COLUMN "videoUrl" TEXT,
ADD COLUMN "videoPublicId" TEXT;

ALTER TABLE "ProductImage"
ADD COLUMN "label" TEXT;

UPDATE "Product"
SET "garmentType" = CASE "slug"
    WHEN 'white-mandarin-collar-suit' THEN 'Mandarin-Collar Suit'
    WHEN 'classic-3-piece-white-suit' THEN 'Three-Piece Suit'
    WHEN 'floral-all-white-tuxedo-with-shawl-lapel' THEN 'Tuxedo'
    WHEN 'modern-white-tuxedo' THEN 'Tuxedo'
    WHEN 'double-breasted-suit' THEN 'Two-Piece Suit'
    WHEN 'the-executive-royal-three-piece-suit' THEN 'Three-Piece Suit'
    ELSE "garmentType"
END;

INSERT INTO "Category" ("id", "name", "slug", "description", "image", "createdAt", "updatedAt")
VALUES (
    'two_piece_suits_category',
    'Two-Piece Suits',
    'two-piece-suits',
    'Suits featuring a jacket and trousers.',
    NULL,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO UPDATE SET
    "name" = EXCLUDED."name",
    "description" = EXCLUDED."description",
    "updatedAt" = CURRENT_TIMESTAMP;

UPDATE "Product"
SET
    "categoryId" = (SELECT "id" FROM "Category" WHERE "slug" = 'two-piece-suits'),
    "includedGarments" = 'Jacket and trousers'
WHERE "slug" = 'double-breasted-suit';

INSERT INTO "ProductColor" ("id", "name", "hexCode", "productId")
SELECT
    'double_breasted_grey_pinstripe',
    'Grey pinstripe',
    NULL,
    "Product"."id"
FROM "Product"
WHERE "Product"."slug" = 'double-breasted-suit'
AND NOT EXISTS (
    SELECT 1
    FROM "ProductColor"
    WHERE "ProductColor"."productId" = "Product"."id"
      AND LOWER("ProductColor"."name") = 'grey pinstripe'
);
