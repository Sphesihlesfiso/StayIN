-- CreateTable
CREATE TABLE "SearchPreference" (
    "id" SERIAL NOT NULL,
    "province" TEXT,
    "town" TEXT,
    "minPrice" DECIMAL(10,2),
    "maxPrice" DECIMAL(10,2),
    "nsfasAccredited" BOOLEAN,
    "parking" BOOLEAN,
    "propertyTypes" "PropertyType"[],
    "genderPreferences" "GenderRestriction",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "SearchPreference_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SearchPreference_userId_key" ON "SearchPreference"("userId");

-- CreateIndex
CREATE INDEX "SearchPreference_province_town_idx" ON "SearchPreference"("province", "town");

-- AddForeignKey
ALTER TABLE "SearchPreference" ADD CONSTRAINT "SearchPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
