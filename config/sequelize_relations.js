
import ProductModel from '../app/Models/ProductModel.js';
import ProductImageModel from '../app/Models/ProductImageModel.js';

export default () => {
    // Produto tem muitas imagens
    ProductModel.hasMany(ProductImageModel, {
        foreignKey: 'product_id',
        as: 'images'
    });
    
    // Imagem pertence a um produto
    ProductImageModel.belongsTo(ProductModel, {
        foreignKey: 'product_id',
        as: 'product'
    });
}