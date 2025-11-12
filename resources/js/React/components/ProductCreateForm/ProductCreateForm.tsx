import { useState, useRef } from "react";
import { ProductCreateFormProps } from "./ProductsCreateForm.types";
import productCreateApi from "@app/js/services/api/productCreateApi";
import ProductImageUploader, { ProductImageUploaderRef } from "@app/js/React/components/ProductImageUploader/ProductImageUploader";
import { ProductModel } from "@app/js/app.types";

export default function ProductCreateForm({ onCreate }: ProductCreateFormProps) {

    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [createdProduct, setCreatedProduct] = useState<ProductModel | null>(null);
    const [showUploader, setShowUploader] = useState(false);

    const uploaderRef = useRef<ProductImageUploaderRef | null>(null);

    const changePriceHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
        setPrice(event.target.value)
    }

    const changeNameHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
        setName(event.target.value);
    }

    const onCreateHandler = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = await productCreateApi(name, price);

        if ("error" in data) {
            setErrorMsg(data.error);
            return;
        }

        setName("");
        setPrice("");
        setErrorMsg(null);
        setCreatedProduct(data);
        setShowUploader(true);

        onCreate?.();
    };

    const handleUploadSuccess = () => {
        // Produto criado e imagem enviada com sucesso
        setCreatedProduct(null);
        setShowUploader(false);
        // Recarregar lista de produtos
        onCreate?.();
    };

    const handleSkipUpload = () => {
        setCreatedProduct(null);
        setShowUploader(false);
    };


    return (
        <div className="col-12 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body">
                    {!showUploader ? (
                        <div>
                            <h5 className="card-title mb-3">Cadastrar produto</h5>

                            {errorMsg && (
                                <div className="alert alert-danger py-2">{errorMsg}</div>
                            )}

                            <form onSubmit={onCreateHandler} className="vstack gap-3">
                                <div>
                                    <label htmlFor="prodName" className="form-label">Nome</label>
                                    <input
                                        id="prodName"
                                        className="form-control w-100"
                                        placeholder="Ex.: Teclado Mecânico"
                                        value={name}
                                        onChange={changeNameHandler}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="prodPrice" className="form-label">Preço</label>
                                    <div className="input-group">
                                        <span className="input-group-text">R$</span>
                                        <input
                                            id="prodPrice"
                                            className="form-control"
                                            placeholder="Ex.: 199,90"
                                            value={price}
                                            onChange={changePriceHandler}
                                        />
                                    </div>
                                </div>

                                <button type="submit" className="btn btn-primary">
                                    <i className="fa-solid fa-plus me-2" aria-hidden="true"></i>
                                    Cadastrar
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div>
                            <h5 className="card-title mb-3">
                                <i className="fa-solid fa-image me-2"></i>
                                Adicionar Imagem
                            </h5>
                            
                            {createdProduct && (
                                <div className="alert alert-success py-2 mb-3">
                                    <small>
                                        <strong>Produto criado:</strong><br />
                                        {createdProduct.name}
                                    </small>
                                </div>
                            )}

                            {createdProduct && (
                                <ProductImageUploader
                                    ref={uploaderRef}
                                    productModel={createdProduct}
                                    onUploadSuccess={handleUploadSuccess}
                                />
                            )}

                            <div className="d-flex gap-2 mt-3">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary btn-sm"
                                    onClick={handleSkipUpload}
                                >
                                    Pular
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
