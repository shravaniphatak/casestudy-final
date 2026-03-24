import api from './axios';

export const getPayments = () => api.get('/payments');
export const getPaymentById = (id) => api.get(`/payments/${id}`);
export const createPayment = (data) => api.post('/payments', data);
export const verifyPayment = (data) => api.post('/payments/verify', data);
export const getBillByPaymentId = (id) => api.get(`/payments/${id}/bill`);
export const getBillByReservation = (reservationId) => api.get(`/payments/reservation/${reservationId}/bill`);
export const getPaymentByReservation = (reservationId) => api.get(`/payments/reservation/${reservationId}`);
export const getAllBills = () => api.get('/payments/bills');
