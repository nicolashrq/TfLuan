import React, {
  useState,
  useRef,
  useImperativeHandle,
  forwardRef,
  ChangeEvent,
} from "react";
import axios from "axios";

export interface ProductModel {
  id: number;
  name: string;
}

export interface ProductImageUploaderRef {
  enabled: () => void;
  disabled: () => void;
}

interface ProductImageUploaderProps {
  productModel: ProductModel;
}

const ProductImageUploader = forwardRef<ProductImageUploaderRef, ProductImageUploaderProps>(
  ({ productModel }, ref) => {
    const [file, setFile] = useState<File | null>(null);
    const [isDisabled, setIsDisabled] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
    const [message, setMessage] = useState<string>("");

    const inputRef = useRef<HTMLInputElement | null>(null);

    useImperativeHandle(ref, () => ({
      enabled() {
        setIsDisabled(false);
      },
      disabled() {
        setIsDisabled(true);
      },
    }));

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        setFile(e.target.files[0]);
        setStatus("idle");
        setMessage("");
      }
    };

    const handleUpload = async () => {
      if (!file) {
        setMessage("Selecione um arquivo antes de enviar.");
        setStatus("error");
        return;
      }

      try {
        setIsLoading(true);
        setIsDisabled(true);
        setStatus("idle");
        setMessage("");

        const formData = new FormData();
        formData.append("image", file);
        const url = `/api/products/${productModel.id}/image`;

        await axios.post(url, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        setStatus("success");
        setMessage("Upload realizado com sucesso!");
      } catch (error: any) {
        setStatus("error");
        setMessage(
          error.response?.data?.message ||
            "Erro ao enviar imagem. Tente novamente."
        );
      } finally {
        setIsLoading(false);
        setIsDisabled(false);
        setFile(null);
        if (inputRef.current) inputRef.current.value = "";
      }
    };

    return (
      <div className="card mt-3">
        <div className="card-body">
          <h5 className="card-title">Upload de Imagem do Produto</h5>

          <div className="mb-3">
            <input
              ref={inputRef}
              type="file"
              className="form-control"
              accept="image/*"
              onChange={handleFileChange}
              disabled={isDisabled || isLoading}
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={handleUpload}
            disabled={isDisabled || isLoading || !file}
          >
            {isLoading ? "Enviando..." : "Enviar Imagem"}
          </button>

          <div className="mt-3">
            {status === "success" && (
              <div className="alert alert-success" role="alert">
                {message}
              </div>
            )}
            {status === "error" && (
              <div className="alert alert-danger" role="alert">
                {message}
              </div>
            )}
          </div>

          {isDisabled && !isLoading && (
            <div className="text-muted mt-2">
              <small>Upload desabilitado.</small>
            </div>
          )}
        </div>
      </div>
    );
  }
);

export default ProductImageUploader;
