-- AlterTable
ALTER TABLE "Person" ADD COLUMN     "cityId" TEXT,
ADD COLUMN     "locationReference" TEXT,
ADD COLUMN     "numberComplement" TEXT,
ADD COLUMN     "streetName" TEXT,
ADD COLUMN     "streetTitle" TEXT,
ADD COLUMN     "streetType" TEXT;

-- CreateTable
CREATE TABLE "IbgeState" (
    "id" TEXT NOT NULL,
    "ibgeCode" INTEGER NOT NULL,
    "uf" VARCHAR(2) NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "IbgeState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IbgeCity" (
    "id" TEXT NOT NULL,
    "ibgeCode" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "stateId" TEXT NOT NULL,

    CONSTRAINT "IbgeCity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "IbgeState_ibgeCode_key" ON "IbgeState"("ibgeCode");

-- CreateIndex
CREATE UNIQUE INDEX "IbgeState_uf_key" ON "IbgeState"("uf");

-- CreateIndex
CREATE UNIQUE INDEX "IbgeCity_ibgeCode_key" ON "IbgeCity"("ibgeCode");

-- CreateIndex
CREATE INDEX "IbgeCity_stateId_idx" ON "IbgeCity"("stateId");

-- CreateIndex
CREATE INDEX "IbgeCity_name_idx" ON "IbgeCity"("name");

-- CreateIndex
CREATE INDEX "Person_cityId_idx" ON "Person"("cityId");

-- AddForeignKey
ALTER TABLE "IbgeCity" ADD CONSTRAINT "IbgeCity_stateId_fkey" FOREIGN KEY ("stateId") REFERENCES "IbgeState"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Person" ADD CONSTRAINT "Person_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "IbgeCity"("id") ON DELETE SET NULL ON UPDATE CASCADE;
