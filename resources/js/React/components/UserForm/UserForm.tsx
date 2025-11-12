import React, { useState, useEffect } from 'react';
import { UserModel } from '@app/js/app.types';

interface UserFormProps {
    user?: UserModel | null;
    onSave: (userData: { name: string; email: string; password?: string }) => void;
    onCancel: () => void;
    isLoading?: boolean;
}

export default function UserForm({ user, onSave, onCancel, isLoading = false }: UserFormProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<{ [key: string]: string }>({});

    const isEditing = !!user;

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setEmail(user.email || '');
        } else {
            setName('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
        }
        setErrors({});
    }, [user]);

    const validateForm = () => {
        const newErrors: { [key: string]: string } = {};

        if (!name.trim()) {
            newErrors.name = 'Nome é obrigatório';
        }

        if (!email.trim()) {
            newErrors.email = 'Email é obrigatório';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Email inválido';
        }

        if (!isEditing) {
            if (!password) {
                newErrors.password = 'Senha é obrigatória';
            } else if (password.length < 6) {
                newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
            }

            if (password !== confirmPassword) {
                newErrors.confirmPassword = 'Senhas não coincidem';
            }
        } else if (password && password !== confirmPassword) {
            newErrors.confirmPassword = 'Senhas não coincidem';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateForm()) return;

        const userData: { name: string; email: string; password?: string } = {
            name: name.trim(),
            email: email.trim(),
        };

        if (!isEditing || password) {
            userData.password = password;
        }

        onSave(userData);
    };

    return (
        <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="card-title mb-0">
                        <i className={`fa-solid ${isEditing ? 'fa-edit' : 'fa-user-plus'} me-2`}></i>
                        {isEditing ? 'Editar Usuário' : 'Novo Usuário'}
                    </h5>
                    <button
                        type="button"
                        className="btn-close"
                        onClick={onCancel}
                        disabled={isLoading}
                    ></button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="row g-3">
                        <div className="col-12">
                            <label htmlFor="userName" className="form-label">
                                Nome <span className="text-danger">*</span>
                            </label>
                            <input
                                id="userName"
                                type="text"
                                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Digite o nome completo"
                                disabled={isLoading}
                            />
                            {errors.name && (
                                <div className="invalid-feedback">{errors.name}</div>
                            )}
                        </div>

                        <div className="col-12">
                            <label htmlFor="userEmail" className="form-label">
                                Email <span className="text-danger">*</span>
                            </label>
                            <input
                                id="userEmail"
                                type="email"
                                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="exemplo@email.com"
                                disabled={isLoading}
                            />
                            {errors.email && (
                                <div className="invalid-feedback">{errors.email}</div>
                            )}
                        </div>

                        <div className="col-12">
                            <label htmlFor="userPassword" className="form-label">
                                {isEditing ? 'Nova Senha (deixe em branco para manter)' : 'Senha'} 
                                {!isEditing && <span className="text-danger"> *</span>}
                            </label>
                            <input
                                id="userPassword"
                                type="password"
                                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={isEditing ? 'Nova senha (opcional)' : 'Digite a senha'}
                                disabled={isLoading}
                            />
                            {errors.password && (
                                <div className="invalid-feedback">{errors.password}</div>
                            )}
                        </div>

                        <div className="col-12">
                            <label htmlFor="confirmPassword" className="form-label">
                                Confirmar Senha
                                {!isEditing && <span className="text-danger"> *</span>}
                            </label>
                            <input
                                id="confirmPassword"
                                type="password"
                                className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirme a senha"
                                disabled={isLoading}
                            />
                            {errors.confirmPassword && (
                                <div className="invalid-feedback">{errors.confirmPassword}</div>
                            )}
                        </div>
                    </div>

                    <div className="d-flex gap-2 mt-4">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                                    {isEditing ? 'Salvando...' : 'Criando...'}
                                </>
                            ) : (
                                <>
                                    <i className={`fa-solid ${isEditing ? 'fa-save' : 'fa-plus'} me-2`}></i>
                                    {isEditing ? 'Salvar' : 'Criar Usuário'}
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={onCancel}
                            disabled={isLoading}
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}