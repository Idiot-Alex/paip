import { useState } from "react";
import { FolderOpen } from "lucide-react";

interface CreateCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, path: string) => void;
  onSelectDirectory: (name: string) => Promise<string | null>;
}

export default function CreateCollectionModal({
  isOpen,
  onClose,
  onSubmit,
  onSelectDirectory,
}: CreateCollectionModalProps) {
  const [name, setName] = useState("");
  const [path, setPath] = useState("");

  const clearForm = () => {
    setName("");
    setPath("");
  };

  const handleClose = () => {
    clearForm();
    onClose();
  };

  const handleSubmit = () => {
    if (name.trim() && path.trim()) {
      onSubmit(name.trim(), path.trim());
      clearForm();
    }
  };

  const handleSelectDirectory = async () => {
    const selectedPath = await onSelectDirectory(name);
    if (selectedPath) {
      setPath(selectedPath);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal modal-open">
      <div className="modal-box">
        <h3 className="font-bold text-lg mb-4">新建 Collection</h3>

        <div className="form-control w-full mb-4">
          <label className="label">
            <span className="label-text">Collection 名称</span>
          </label>
          <input
            type="text"
            placeholder="请输入 Collection 名称"
            className="input input-bordered w-full"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-control w-full mb-6">
          <label className="label">
            <span className="label-text">本地存放目录</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="请选择存放目录"
              className="input input-bordered flex-1"
              value={path}
              onChange={(e) => setPath(e.target.value)}
            />
            <button
              className="btn btn-outline"
              onClick={handleSelectDirectory}
            >
              <FolderOpen className="w-4 h-4" />
              选择
            </button>
          </div>
          <label className="label">
            <span className="label-text-alt text-gray-500">
              将在该目录下创建 JSON 文件存储 API 配置
            </span>
          </label>
        </div>

        <div className="modal-action">
          <button className="btn btn-ghost" onClick={handleClose}>
            取消
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={!name.trim() || !path.trim()}
          >
            创建
          </button>
        </div>
      </div>
      <div className="modal-backdrop" onClick={handleClose}></div>
    </div>
  );
}