-- CreateTable
CREATE TABLE "merchants" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "merchants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "legacy_transactions" (
    "id" SERIAL NOT NULL,
    "txn_id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "raw_amount" TEXT NOT NULL,
    "currency" VARCHAR(3) NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "category" TEXT,
    "merchant_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "legacy_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "merchants_name_key" ON "merchants"("name");

-- CreateIndex
CREATE UNIQUE INDEX "legacy_transactions_txn_id_key" ON "legacy_transactions"("txn_id");

-- CreateIndex
CREATE INDEX "legacy_transactions_category_idx" ON "legacy_transactions"("category");

-- CreateIndex
CREATE INDEX "legacy_transactions_merchant_id_idx" ON "legacy_transactions"("merchant_id");

-- CreateIndex
CREATE INDEX "legacy_transactions_date_idx" ON "legacy_transactions"("date");

-- AddForeignKey
ALTER TABLE "legacy_transactions" ADD CONSTRAINT "legacy_transactions_merchant_id_fkey" FOREIGN KEY ("merchant_id") REFERENCES "merchants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
