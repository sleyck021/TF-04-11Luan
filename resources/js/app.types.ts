export type InsertError = string;

export type LoginApi = {
    token: string;
    expires_in_seconds: string;
}

export type UserModel = {
    id: number;
    name: string;
    email: string;
    photo: string | null;
    password: string;
    created_at: Date;
    updated_at: Date;
};

export type ProductImageModel = {
    id: number;
    relative_path: string;
    display_order: number;
};

export type ProductModel = {
    id: number;
    name: string;
    price_times_thousand: number;
    image_url?: string | null;
    images?: ProductImageModel[];
    created_at: Date;
    updated_at: Date;
};

export type ListApi<T> = {
    rows: T[];
    limit: number;
    next: number | null;
    count: number;
    page: number;
    totalPages: number;
}

export type ErrorApi = {
    error: string;
}