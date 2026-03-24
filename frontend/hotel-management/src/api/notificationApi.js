import api from './axios';

export const sendEmail = (data) => api.post('/notifications/send', data);
export const sendReservationConfirmation = (email, guestName, reservationId) =>
  api.post(`/notifications/reservation-confirmation?email=${email}&guestName=${guestName}&reservationId=${reservationId}`);
export const sendPaymentConfirmation = (email, guestName, amount) =>
  api.post(`/notifications/payment-confirmation?email=${email}&guestName=${guestName}&amount=${amount}`);
