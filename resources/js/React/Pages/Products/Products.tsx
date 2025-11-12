
import { useEffect, useState } from "react";
import { ProductModel } from "@app/js/app.types";
import productListApi from "@app/js/services/api/productListApi";
import { baseAxios } from "@app/js/services/axiosApi";

export default function Products() {

    const [productList, setProductList] = useState<ProductModel[] | "error">();
    const [showForm, setShowForm] = useState(false);
    const [productName, setProductName] = useState("");
    const [productPrice, setProductPrice] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        listApi();
    }, []);

    const listApi = async () => {
        const resp = await productListApi(10);
        if ("error" in resp) return setProductList("error");
        setProductList(resp.rows);
    };

    const clearMessages = () => {
        setError(null);
        setSuccess(null);
    };

    const handleCreateProduct = () => {
        clearMessages();
        setShowForm(true);
    };

    const handleCancelForm = () => {
        setShowForm(false);
        setProductName("");
        setProductPrice("");
        clearMessages();
    };

    const handleSaveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        
        if (!productName.trim() || !productPrice.trim()) {
            setError("Nome e preço são obrigatórios");
            return;
        }

        const priceNumber = parseFloat(productPrice);
        if (isNaN(priceNumber) || priceNumber <= 0) {
            setError("Preço deve ser um número maior que zero");
            return;
        }

        try {
            setIsLoading(true);
            clearMessages();

            // Converter preço para price_times_thousand (multiplicar por 1000)
            const priceTimesThousand = Math.round(priceNumber * 1000);

            const response = await baseAxios.post("/api/products", {
                name: productName.trim(),
                price_times_thousand: priceTimesThousand
            });

            setSuccess("Produto criado com sucesso!");
            setShowForm(false);
            setProductName("");
            setProductPrice("");
            listApi(); // Recarregar lista
        } catch (error: any) {
            setError(error.response?.data?.error || "Erro ao criar produto");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container-fluid">
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                        <h2 className="mb-0">Gerenciar Produtos</h2>
                        <div className="d-flex gap-2">
                            <button 
                                className="btn btn-primary"
                                onClick={handleCreateProduct}
                                disabled={isLoading}
                            >
                                <i className="fa-solid fa-plus me-2"></i>
                                Novo Produto
                            </button>
                            <button 
                                className="btn btn-info"
                                onClick={() => {
                                    window.location.href = "/users";
                                }}
                                title="Voltar para usuários"
                            >
                                <i className="fa-solid fa-users me-2"></i>
                                Usuários
                            </button>
                            <button 
                                className="btn btn-warning"
                                onClick={() => {
                                    window.location.href = "/";
                                }}
                                title="Voltar para página inicial"
                            >
                                <i className="fa-solid fa-home me-2"></i>
                                Início
                            </button>
                            <button 
                                className="btn btn-outline-secondary"
                                onClick={() => {
                                    window.close();
                                }}
                                title="Fechar aba"
                            >
                                <i className="fa-solid fa-times me-2"></i>
                                Fechar Aba
                            </button>
                            <button 
                                className="btn btn-outline-danger"
                                onClick={() => {
                                    if (confirm("Tem certeza que deseja sair?")) {
                                        localStorage.removeItem("authToken");
                                        window.location.href = "/login";
                                    }
                                }}
                            >
                                <i className="fa-solid fa-sign-out-alt me-2"></i>
                                Sair
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row">
                <div className="col-12">
                    {productList === "error" ? (
                        <div className="alert alert-danger">
                            <i className="fa-solid fa-exclamation-triangle me-2"></i>
                            Erro ao carregar produtos
                        </div>
                    ) : !productList ? (
                        <div className="alert alert-light border d-flex align-items-center gap-2">
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            Carregando produtos...
                        </div>
                    ) : productList.length === 0 ? (
                        <div className="alert alert-warning">
                            <i className="fa-solid fa-box-open me-2"></i>
                            Nenhum produto encontrado
                        </div>
                    ) : (
                        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
                            {productList.map((product) => (
                                <div key={product.id} className="col">
                                    <div className="card h-100 border-0 shadow-sm rounded-4">
                                        <div className="card-body">
                                            <h6 className="card-title">{product.name}</h6>
                                            <p className="card-text text-success fw-bold">
                                                R$ {(product.price_times_thousand / 1000).toFixed(2)}
                                            </p>
                                            <small className="text-muted">ID: #{product.id}</small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
