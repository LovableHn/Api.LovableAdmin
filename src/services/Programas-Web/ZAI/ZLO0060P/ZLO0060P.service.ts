import axios from 'axios';

export class ZLO0060PService {
    async searchShopifyProducts(searchQuery: string): Promise<any> {
        try {
            const shopifyStoreUrl = process.env.SHOPIFY_STORE_URL;
            const shopifyAccessToken = process.env.SHOPIFY_ACCESS_TOKEN;

            if (!shopifyStoreUrl || !shopifyAccessToken) {
                return {
                    success: false,
                    error: 'Las credenciales de Shopify no están configuradas en el entorno.',
                };
            }

            // Realizar la búsqueda usando la API REST de Shopify
            const response = await axios.get(`${shopifyStoreUrl}/admin/api/2024-01/products.json`, {
                headers: {
                    'X-Shopify-Access-Token': shopifyAccessToken,
                    'Content-Type': 'application/json',
                },
                params: {
                    title: searchQuery
                }
            });

            return {
                success: true,
                data: response.data,
            };
        } catch (error: any) {
            console.error('Error al consultar Shopify:', error.message);
            return {
                success: false,
                error: error.response?.data || error.message || 'Error desconocido al consultar Shopify',
            };
        }
    }
}
