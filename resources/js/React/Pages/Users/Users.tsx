import { useEffect, useState, useRef } from "react";
import axios from "axios";
import { ListApi, UserModel } from "@app/js/app.types";
import UserImageUploader, { UserImageUploaderRef } from "@app/js/React/components/UserImageUploader/UserImageUploader";
import UserForm from "@app/js/React/components/UserForm/UserForm";
import { createUser, updateUser, deleteUser } from "@app/js/services/api/userApi";

export default function Users() {
    const [data, setData] = useState<ListApi<UserModel>>();
    const [selectedUser, setSelectedUser] = useState<UserModel | null>(null);
    const [userPhotos, setUserPhotos] = useState<Map<number, string>>(new Map());
    const [showForm, setShowForm] = useState(false);
    const [editingUser, setEditingUser] = useState<UserModel | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    
    const uploaderRef = useRef<UserImageUploaderRef | null>(null);

    useEffect(() => {
        loadUsers();
    }, []);

    const clearMessages = () => {
        setError(null);
        setSuccess(null);
    };

    const loadUsers = async () => {
        try {
            clearMessages();
            const res = await axios.get<ListApi<UserModel>>("http://localhost:8080/api/users");
            setData(res.data);
        } catch (error) {
            console.error("Erro ao carregar usuários:", error);
            setError("Erro ao carregar usuários");
        }
    };

    const handleSelectUserForUpload = (user: UserModel) => {
        setSelectedUser(user);
        uploaderRef.current?.enabled();
    };

    const handleUploadSuccess = (response: any) => {
        if (selectedUser && response?.image) {
            setUserPhotos(prev => new Map(prev.set(selectedUser.id, response.image)));
        }
        loadUsers();
    };

    const handleCreateUser = () => {
        clearMessages();
        setEditingUser(null);
        setShowForm(true);
    };

    const handleEditUser = (user: UserModel) => {
        clearMessages();
        setEditingUser(user);
        setShowForm(true);
    };

    const handleDeleteUser = async (user: UserModel) => {
        if (!confirm(`Tem certeza que deseja excluir o usuário "${user.name}"?`)) {
            return;
        }

        try {
            setIsLoading(true);
            clearMessages();
            await deleteUser(user.id);
            setSuccess('Usuário excluído com sucesso!');
            loadUsers();
        } catch (error: any) {
            setError(error.message || 'Erro ao excluir usuário');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSaveUser = async (userData: { name: string; email: string; password?: string }) => {
        try {
            setIsLoading(true);
            clearMessages();

            if (editingUser) {
                await updateUser(editingUser.id, userData);
                setSuccess('Usuário atualizado com sucesso!');
            } else {
                await createUser(userData as { name: string; email: string; password: string });
                setSuccess('Usuário criado com sucesso!');
            }

            setShowForm(false);
            setEditingUser(null);
            loadUsers();
        } catch (error: any) {
            setError(error.message || 'Erro ao salvar usuário');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancelForm = () => {
        setShowForm(false);
        setEditingUser(null);
        clearMessages();
    };

    const getUserPhotoUrl = (user: UserModel): string | null => {
        const localPhoto = userPhotos.get(user.id);
        if (localPhoto) {
            return `/storage/images/${localPhoto}`;
        }
        if (user.photo) {
            return `/storage/images/${user.photo}`;
        }
        return null;
    };

    if (!data) {
        return (
            <div className="alert alert-light border d-flex align-items-center gap-2">
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                Carregando usuários...
            </div>
        );
    }

    return (
        <div className="container-fluid">
            <div className="row mb-4">
                <div className="col-12">
                    <div className="d-flex justify-content-between align-items-center">
                        <h2 className="mb-0">Gerenciar Usuários</h2>
                        <div className="d-flex gap-2">
                            <button 
                                className="btn btn-primary"
                                onClick={handleCreateUser}
                                disabled={isLoading}
                            >
                                <i className="fa-solid fa-user-plus me-2"></i>
                                Novo Usuário
                            </button>
                            <button 
                                className="btn btn-success"
                                onClick={() => {
                                    window.location.href = "/products";
                                }}
                                title="Ir para produtos"
                            >
                                <i className="fa-solid fa-box me-2"></i>
                                Produtos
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

            {success && (
                <div className="row mb-3">
                    <div className="col-12">
                        <div className="alert alert-success alert-dismissible" role="alert">
                            <i className="fa-solid fa-check-circle me-2"></i>
                            {success}
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => setSuccess(null)}
                            ></button>
                        </div>
                    </div>
                </div>
            )}

            {error && (
                <div className="row mb-3">
                    <div className="col-12">
                        <div className="alert alert-danger alert-dismissible" role="alert">
                            <i className="fa-solid fa-exclamation-triangle me-2"></i>
                            {error}
                            <button
                                type="button"
                                className="btn-close"
                                onClick={() => setError(null)}
                            ></button>
                        </div>
                    </div>
                </div>
            )}

            {showForm && (
                <div className="row mb-4">
                    <div className="col-12 col-lg-6 mx-auto">
                        <UserForm
                            user={editingUser}
                            onSave={handleSaveUser}
                            onCancel={handleCancelForm}
                            isLoading={isLoading}
                        />
                    </div>
                </div>
            )}

            {data.rows.length === 0 ? (
                <div className="alert alert-warning">Nenhum usuário encontrado.</div>
            ) : (
                <div className="row">
                    <div className={`col-12 ${selectedUser && !showForm ? 'col-lg-8' : ''}`}>
                        <div className="row row-cols-1 row-cols-md-2 g-4">
                            {data.rows.map((user) => (
                                <div key={user.id} className="col">
                                    <div className="card h-100 border-0 shadow-sm rounded-4">
                                        <div className="card-body text-center">
                                            <div className="mb-3">
                                                {(() => {
                                                    const photoUrl = getUserPhotoUrl(user);
                                                    return photoUrl ? (
                                                        <img
                                                            src={photoUrl}
                                                            alt={`Foto de ${user.name}`}
                                                            className="rounded-circle border"
                                                            style={{
                                                                width: '80px',
                                                                height: '80px',
                                                                objectFit: 'cover'
                                                            }}
                                                        />
                                                    ) : (
                                                        <div
                                                            className="rounded-circle border d-flex align-items-center justify-content-center bg-light"
                                                            style={{
                                                                width: '80px',
                                                                height: '80px',
                                                                backgroundColor: '#6c757d',
                                                                margin: '0 auto'
                                                            }}
                                                        >
                                                            <i className="fa-solid fa-user text-white" style={{ fontSize: '2rem' }}></i>
                                                        </div>
                                                    );
                                                })()}
                                            </div>
                                            
                                            <h6 className="card-title mb-2">{user.name}</h6>
                                            <p className="card-text text-muted small mb-3">{user.email}</p>
                                            
                                            <div className="d-flex gap-2 flex-wrap">
                                                <button
                                                    className="btn btn-outline-primary btn-sm"
                                                    onClick={() => handleSelectUserForUpload(user)}
                                                    disabled={isLoading}
                                                >
                                                    <i className="fa-solid fa-camera me-1"></i>
                                                    Foto
                                                </button>
                                                <button
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => handleEditUser(user)}
                                                    disabled={isLoading}
                                                >
                                                    <i className="fa-solid fa-edit me-1"></i>
                                                    Editar
                                                </button>
                                                <button
                                                    className="btn btn-outline-danger btn-sm"
                                                    onClick={() => handleDeleteUser(user)}
                                                    disabled={isLoading}
                                                >
                                                    <i className="fa-solid fa-trash me-1"></i>
                                                    Excluir
                                                </button>
                                            </div>
                                        </div>
                                        
                                        <div className="card-footer bg-white border-0 pt-0">
                                            <small className="text-muted">
                                                <i className="fa-regular fa-clock me-1"></i>
                                                ID: #{user.id}
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {selectedUser && !showForm && (
                        <div className="col-12 col-lg-4">
                            <div className="card border-0 shadow-sm rounded-4 h-100">
                                <div className="card-body">
                                    <h5 className="card-title mb-3">
                                        <i className="fa-solid fa-upload me-2"></i>
                                        Upload de Foto
                                    </h5>
                                    
                                    <div>
                                        <div className="alert alert-info py-2 mb-3">
                                            <small>
                                                <strong>Usuário selecionado:</strong><br />
                                                {selectedUser.name}
                                            </small>
                                        </div>
                                        
                                        <UserImageUploader
                                            ref={uploaderRef}
                                            userModel={selectedUser}
                                            onUploadSuccess={handleUploadSuccess}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
