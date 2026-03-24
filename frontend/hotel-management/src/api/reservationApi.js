import api from './axios';

export const getReservations = () => api.get('/reservations');
export const getReservationById = (id) => api.get(`/reservations/${id}`);
export const createReservation = (data) => api.post('/reservations', data);
export const cancelReservation = (id) => api.put(`/reservations/${id}/cancel`);
export const getReservationsByGuest = (guestId) => api.get(`/reservations/guest/${guestId}`);
