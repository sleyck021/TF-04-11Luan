import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  Ref,
} from 'react';

interface UserModel {
  id: number | string;
  // additional fields are allowed but not required for upload
  [key: string]: any;
}

export interface UserImageUploaderRef {
  enabled: () => void;
  disabled: () => void;
}

interface Props {
  userModel: UserModel;
  // optional callback when upload finished successfully
  onUploadSuccess?: (response: any) => void;
}

const UserImageUploader = (
  { userModel, onUploadSuccess }: Props,
  ref: Ref<UserImageUploaderRef>
) => {
  const [isEnabled, setIsEnabled] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);

  // expose imperative methods
  useImperativeHandle(ref, () => ({
    enabled: () => setIsEnabled(true),
    disabled: () => setIsEnabled(false),
  }));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSuccessMessage(null);
    setErrorMessage(null);
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    } else {
      setSelectedFile(null);
    }
  };

  const clearInput = () => {
    setSelectedFile(null);
    if (inputRef.current) {
      try {
        inputRef.current.value = '';
      } catch (err) {
        // ignore
      }
    }
  };

  const handleUpload = async () => {
    setSuccessMessage(null);
    setErrorMessage(null);

    if (!isEnabled) {
      setErrorMessage('Upload está desabilitado.');
      return;
    }

    if (!selectedFile) {
      setErrorMessage('Nenhum arquivo selecionado.');
      return;
    }

    setIsLoading(true);

    try {
      const form = new FormData();
      // Assunção: o campo esperado pelo backend é 'image'
      form.append('image', selectedFile);

      const endpoint = `/api/users/${userModel.id}/image`;

      const response = await fetch(endpoint, {
        method: 'POST',
        body: form,
        // incluir credenciais caso autenticação por cookie seja usada
        credentials: 'same-origin',
        headers: {
          // NOTA: não definir Content-Type quando enviar FormData; o browser define o boundary
          'X-Requested-With': 'XMLHttpRequest',
        },
      });

      if (!response.ok) {
        let text = await response.text();
        // tentar parsear JSON com mensagem de erro
        try {
          const json = JSON.parse(text);
          text = json.message || JSON.stringify(json);
        } catch (e) {
          // manter text
        }
        throw new Error(text || `Erro ${response.status}`);
      }

      const data = await response.json().catch(() => null);

      setSuccessMessage('Foto do usuário enviada com sucesso.');
      clearInput();
      if (onUploadSuccess) onUploadSuccess(data);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Erro ao enviar a foto do usuário.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mb-3">
      <label className="form-label">Foto do usuário</label>

      {!isEnabled && (
        <div className="alert alert-secondary" role="alert">
          Upload desabilitado para este usuário.
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="alert">
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger" role="alert">
          {errorMessage}
        </div>
      )}

      <div className="d-flex gap-2 align-items-center">
        <input
          ref={inputRef}
          type="file"
          className="form-control"
          accept="image/*"
          onChange={handleFileChange}
          disabled={!isEnabled || isLoading}
        />

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleUpload}
          disabled={!isEnabled || isLoading || !selectedFile}
        >
          {isLoading ? (
            <>
              <span
                className="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              ></span>
              Enviando...
            </>
          ) : (
            'Enviar'
          )}
        </button>
      </div>
    </div>
  );
};

export default forwardRef<UserImageUploaderRef, Props>(UserImageUploader);