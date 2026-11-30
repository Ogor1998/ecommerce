import api from "./axios";



export const placeOrder = async () => {
    const res = await api.post('/orders/checkout')
    window.location.href = res.data.authorizationUrl
}