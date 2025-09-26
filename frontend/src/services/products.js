import axios from 'axios';

const FAKESTORE_API_BASE = 'https://fakestoreapi.com';

const fakeStoreAPI = axios.create({
    baseURL: FAKESTORE_API_BASE,
    timeout: 10000,
});

export const productsAPI = {
    getAll: () => fakeStoreAPI.get('/products'),
    getById: (id) => fakeStoreAPI.get(`/products/${id}`),
    getByCategory: (category) => fakeStoreAPI.get(`/products/category/${category}`),
    getCategories: () => fakeStoreAPI.get('/products/categories'),
    getLimited: (limit) => fakeStoreAPI.get(`/products?limit=${limit}`),
    getSorted: (sort = 'asc') => fakeStoreAPI.get(`/products?sort=${sort}`),
};

export default productsAPI;