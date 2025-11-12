import axios from 'axios';

export const createUser = async (userData: { name: string; email: string; password: string }) => {
    try {
        const response = await axios.post('/api/users', userData);
        return response.data;
    } catch (error: any) {
        if (error.response?.data?.error) {
            throw new Error(error.response.data.error);
        }
        throw new Error('Erro ao criar usuário');
    }
};

export const updateUser = async (id: number, userData: { name: string; email: string; password?: string }) => {
    try {
        const response = await axios.put(`/api/users/${id}`, userData);
        return response.data;
    } catch (error: any) {
        if (error.response?.data?.error) {
            throw new Error(error.response.data.error);
        }
        throw new Error('Erro ao atualizar usuário');
    }
};

export const deleteUser = async (id: number) => {
    try {
        await axios.delete(`/api/users/${id}`);
        return true;
    } catch (error: any) {
        if (error.response?.data?.error) {
            throw new Error(error.response.data.error);
        }
        throw new Error('Erro ao excluir usuário');
    }
};