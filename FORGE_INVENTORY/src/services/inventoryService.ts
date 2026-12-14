/**
 * Firestore inventory access lands in Phase B.
 * Stock receive and usage will update businesses/{businessId}/inventory
 * inside a transaction and write a matching stockMovements record.
 */
export const inventoryServiceReady = false;
