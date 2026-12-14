const statuses = {
  PENDING: 'Pendiente',
  CONFIRMED: 'Confirmado',
  PREPARING: 'En preparacion',
  DELIVERED: 'Entregado',
  CANCELLED: 'Cancelado',
}

export function orderStatusLabel(status) {
  return statuses[status] || status
}