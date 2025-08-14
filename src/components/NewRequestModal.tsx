import { useState } from "react";
import { RequestType } from "../types";

interface NewRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    name: string;
    type: RequestType;
    method: string;
    url: string;
    curl: string;
  }) => void;
}

export default function NewRequestModal({
  isOpen,
  onClose,
  onSubmit,
}: NewRequestModalProps) {
  const [requestType, setRequestType] = useState<RequestType>("http");
  const [name, setName] = useState("");
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("");
  const [curl, setCurl] = useState("");

  const clearForm = () => {
    setName("");
    setMethod("GET");
    setUrl("");
    setCurl("");
    setRequestType("http");
  };

  const handleClose = () => {
    clearForm();
    onClose();
  };

  const handleSubmit = () => {
    onSubmit({
      name,
      type: requestType,
      method,
      url,
      curl,
    });
    clearForm();
  };

  if (!isOpen) return null;

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-2xl">
        <h3 className="font-bold text-lg mb-6">创建新请求</h3>

        {/* 请求名称 */}
        <div className="form-control w-full mb-4">
          <label className="label">
            <span className="label-text">请求名称</span>
          </label>
          <input
            type="text"
            placeholder="请输入请求名称"
            className="input input-bordered w-full"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* 请求类型选择 */}
        <div className="form-control w-full mb-4">
          <label className="label">
            <span className="label-text">请求类型</span>
          </label>
          <div className="tabs tabs-bordered">
            <button
              className={`tab ${requestType === "http" ? "tab-active" : ""}`}
              onClick={() => setRequestType("http")}
            >
              HTTP
            </button>
            <button
              className={`tab ${requestType === "curl" ? "tab-active" : ""}`}
              onClick={() => setRequestType("curl")}
            >
              cURL
            </button>
          </div>
        </div>

        {/* HTTP 模式 */}
        {requestType === "http" && (
          <div className="space-y-4">
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text">请求方法</span>
              </label>
              <select
                className="select select-bordered w-full"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
                <option value="PATCH">PATCH</option>
                <option value="HEAD">HEAD</option>
                <option value="OPTIONS">OPTIONS</option>
              </select>
            </div>
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text">请求URL</span>
              </label>
              <input
                type="text"
                placeholder="https://api.example.com/endpoint"
                className="input input-bordered w-full"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* cURL 模式 */}
        {requestType === "curl" && (
          <div className="form-control w-full">
            <label className="label">
              <span className="label-text">cURL 命令</span>
            </label>
            <textarea
              className="textarea textarea-bordered h-32"
              placeholder="curl -X GET https://api.example.com/endpoint"
              value={curl}
              onChange={(e) => setCurl(e.target.value)}
            />
            <label className="label">
              <span className="label-text-alt text-gray-500">
                支持 -X, --request, -d, --data 等常用参数
              </span>
            </label>
          </div>
        )}

        <div className="modal-action">
          <button className="btn btn-ghost" onClick={handleClose}>
            取消
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={
              !name.trim() ||
              (requestType === "http" && !url.trim()) ||
              (requestType === "curl" && !curl.trim())
            }
          >
            创建请求
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={handleClose}></div>
    </div>
  );
}