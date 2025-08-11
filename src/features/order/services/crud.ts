import { api } from '@/core/api';

const getOrders = async () => {
    const resp = await api.get<{ orders: Order[] }>('/order');
    return resp.data
}

const getOrderById = async (id: number) => {
    const resp = await api.get<{ order: Order }>(`/order/${id}`);
    return resp.data
}

const upsertOrder = async (body: any) => {
    const resp = await api.post<{ order: Order }>('/order', body);
    return resp.data
}

const deleteOrder = async (id: number) => {
    const resp = await api.delete(`/order/${id}`)
    return resp.data
}

export {
    getOrders,
    upsertOrder,
    getOrderById,
    deleteOrder
}