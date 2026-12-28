export const ORDER_STATUSES = ['NEW', 'IN_PROGRESS', 'DELIVERED', 'COMPLETED', 'CANCELLED'];
export const isFinished = (status: string) => status === 'COMPLETED' || status === 'CANCELLED';
