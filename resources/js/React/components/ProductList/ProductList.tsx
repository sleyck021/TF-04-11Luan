import { useCallback, useEffect, useRef, useState } from "react";
import { ListApi, ProductModel } from "@app/js/app.types";
import { formatDate, formatPrice } from "@app/js/services/helpers";
import productDeleteApi from "@app/js/services/api/productDeleteApi";
import { ProductListProps } from "./ProductList.types";
import Button from "../Button/Button";
import { ButtonRef } from "../Button/Button.types";
import ProductImageUploader from "../ProductImageUploader/ProductImageUploader";

// Componente para listar produtos com upload de imagem

export default function ProductList({ products, onDelete }: ProductListProps) {

    const [data, setData] = useState<ListApi<ProductModel> | "error" | undefined>(products);

    const deleteButtonsRef = useRef<Map<number, ButtonRef>>(new Map);
    const imageUploadRefs = useRef<Map<number, any>>(new Map);

    const setButtonRef = useCallback((id: number) => (el: ButtonRef | null) => {
        if (el) {
            deleteButtonsRef.current.set(id, el);
            return;
        }

        deleteButtonsRef.current.delete(id);
    }, []);

    const setImageUploadRef = useCallback((id: number) => (el: any) => {
        if (el) {
            imageUploadRefs.current.set(id, el);
            return;
        }

        imageUploadRefs.current.delete(id);
    }, []);

    useEffect(() => {
        setData(products);
    }, [products]);


    const deleteProductHandler = (id: number) => {

        return async () => {

            deleteButtonsRef.current.get(id)?.disable();
            const data = await productDeleteApi(id);

            if (data !== null) {
                deleteButtonsRef.current.get(id)?.enable();
                return;
            }

            onDelete?.();
        }

    }

    const handleImageUpload = (productId: number) => {
        return () => {
            // Recarregar a lista após upload de imagem
            onDelete?.(); // Reutiliza a função de reload
        };
    };

    if (!data) {
        return (
            <div className="alert alert-light border d-flex align-items-center gap-2">
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                Carregando produtos...
            </div>
        );
    }

    if (data === "error") {
        return <div className="alert alert-warning">Erro na API.</div>;
    }


    return (
        <div>
            {data.rows.length === 0 ? (
                <div className="alert alert-warning">Nenhum produto encontrado.</div>
            ) : (
                <div className="row row-cols-1 row-cols-md-2 g-4">
                    {data.rows.map((product) => {
                        const id = product.id;
                        const firstImage = product.images && product.images.length > 0 ? product.images[0] : null;
                        const imageUrl = firstImage ? `/storage/images/products/${firstImage.relative_path}` : null;
                        
                        return (
                            <div key={id} className="col">
                                <div className="card h-100 border-0 shadow-sm rounded-4">
                                    {/* Imagem do produto */}
                                    {imageUrl && (
                                        <div className="card-img-top" style={{ height: '200px', overflow: 'hidden' }}>
                                            <img
                                                src={imageUrl}
                                                alt={`Imagem de ${product.name}`}
                                                className="w-100 h-100"
                                                style={{ objectFit: 'cover' }}
                                                onError={(e) => {
                                                    const target = e.target as HTMLImageElement;
                                                    target.style.display = 'none';
                                                }}
                                            />
                                        </div>
                                    )}
                                    
                                    <div className="card-body d-flex flex-column">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <h6 className="card-title mb-0 fw-semibold">{product.name}</h6>
                                            <span className="badge text-bg-light border">
                                                {formatPrice(product.price_times_thousand)}
                                            </span>
                                        </div>

                                        {!imageUrl && (
                                            <div className="text-center mb-3">
                                                <div 
                                                    className="bg-light rounded d-flex align-items-center justify-content-center"
                                                    style={{ height: '120px' }}
                                                >
                                                    <i className="fa-solid fa-image text-muted" style={{ fontSize: '2rem' }}></i>
                                                </div>
                                                <small className="text-muted">Sem imagem</small>
                                            </div>
                                        )}

                                        <p className="card-text text-muted small mt-auto mb-0">
                                            <i className="fa-regular fa-clock me-1" aria-hidden="true"></i>
                                            Cadastrado em {formatDate(product.created_at)}
                                        </p>
                                    </div>

                                    <div className="card-footer bg-white border-0 pt-0">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <span className="badge rounded-pill text-bg-primary">#{product.id}</span>
                                            <Button
                                                key={id}
                                                ref={setButtonRef(id)}
                                                onClick={deleteProductHandler(id)}
                                                classList="btn-danger"
                                            >
                                                <i className="fa-solid fa-trash"></i>
                                            </Button>
                                        </div>
                                        
                                        {/* Upload de Imagem */}
                                        <div className="mt-2">
                                            <ProductImageUploader
                                                ref={setImageUploadRef(id)}
                                                productModel={product}
                                                onUploadSuccess={handleImageUpload(id)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    );
}
