import axios from 'axios';
export default axios.create({ baseURL: '/api', timeout: 10000 });
export const rupees = n => `₹${n.toLocaleString('en-IN')}`;
export const tableLabel = n => `Table ${String(n).padStart(2, '0')}`;
export const errorText = e => e.response?.data?.message || 'Cannot reach the cafe server. Please try again.';
